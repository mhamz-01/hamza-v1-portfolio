/**
 * Dashboard login: password check, optional authenticator code, signed session cookie,
 * and attempt limiting. SERVER ONLY: never import this from a "use client" file.
 *
 * Settings (server-only environment variables, generate them with `npm run dashboard:setup`):
 *   DASHBOARD_PASSWORD_HASH   scrypt hash of the password (the password itself is never stored)
 *   DASHBOARD_SESSION_SECRET  random secret that signs the session cookie (48+ chars)
 *   DASHBOARD_TOTP_SECRET     optional: authenticator-app secret; when set, a 6-digit code is required
 *
 * Fails closed: if the settings are missing or malformed, nobody can log in.
 */
import { createHmac, scrypt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

if (typeof window !== "undefined") throw new Error("lib/dashboard/auth is server-only");

const PROD = process.env.NODE_ENV === "production";
// __Host- prefix: the browser only accepts it over HTTPS, for this exact host, on path "/"
const COOKIE = PROD ? "__Host-dash_session" : "dash_session";
const SESSION_HOURS = 8;

function settings() {
  const hash = process.env.DASHBOARD_PASSWORD_HASH ?? "";
  const secret = process.env.DASHBOARD_SESSION_SECRET ?? "";
  const totp = (process.env.DASHBOARD_TOTP_SECRET ?? "").replace(/\s|=/g, "").toUpperCase();
  const ok = /^scrypt:\d{1,2}:\d{1,2}:\d{1,2}:[\w-]+:[\w-]+$/.test(hash) && secret.length >= 32;
  return { hash, secret, totp, ok };
}

export const isConfigured = () => settings().ok;
export const codeRequired = () => settings().totp.length > 0;

/* ---------- small helpers ---------- */

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const hmac = (secret: string, data: string) => createHmac("sha256", secret).update(data).digest();

/** Constant-time comparison of two equal-purpose values (different lengths simply fail). */
function same(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

function scryptAsync(password: string, salt: Buffer, keylen: number, N: number, r: number, p: number) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, keylen, { N, r, p, maxmem: 256 * N * r }, (err, key) => (err ? reject(err) : resolve(key))),
  );
}

/* ---------- password ---------- */

/** Checks a password against DASHBOARD_PASSWORD_HASH ("scrypt:logN:r:p:salt:hash", base64url). */
export async function verifyPassword(password: string) {
  const { hash, ok } = settings();
  if (!ok || !password) return false;
  const [, logN, r, p, salt, expected] = hash.split(":");
  const want = Buffer.from(expected, "base64url");
  try {
    const got = await scryptAsync(password, Buffer.from(salt, "base64url"), want.length, 2 ** Number(logN), Number(r), Number(p));
    return same(got, want);
  } catch {
    return false;
  }
}

/* ---------- authenticator code (TOTP, RFC 6238: 6 digits, 30 s) ---------- */

function base32(s: string) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, value = 0;
  const out: number[] = [];
  for (const ch of s) {
    const i = alphabet.indexOf(ch);
    if (i < 0) continue;
    value = (value << 5) | i;
    bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(out);
}

function totpAt(key: Buffer, counter: number) {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = h[h.length - 1] & 15;
  const n = ((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(n % 1_000_000).padStart(6, "0");
}

let lastUsedStep = 0; // a code can't be reused (per server instance)

/**
 * Accepts the current code or the one either side of it (clock drift).
 * Returns the matching time step (> 0), or 0. Call markCodeUsed(step) only once the login succeeds.
 */
export function verifyCode(code: string) {
  const { totp } = settings();
  if (!totp || !/^\d{6}$/.test(code)) return 0;
  const key = base32(totp);
  const step = Math.floor(Date.now() / 30_000);
  let match = 0;
  for (const s of [step - 1, step, step + 1]) {
    if (same(Buffer.from(totpAt(key, s)), Buffer.from(code)) && s > lastUsedStep) match = s;
  }
  return match;
}

export function markCodeUsed(step: number) {
  if (step > lastUsedStep) lastUsedStep = step;
}

/* ---------- attempt limiting ---------- */
// Best effort: counts live in this server instance's memory. Together with the slow
// password hash, the delay after a failure and the optional code, guessing is impractical.

const WINDOW_MS = 15 * 60_000;
const MAX_PER_IP = 5;
const MAX_TOTAL = 25;
const failures = new Map<string, { n: number; since: number }>();
let total = { n: 0, since: Date.now() };

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

/** null when allowed, otherwise the minutes to wait. */
export function blockedFor(ip: string) {
  const now = Date.now();
  if (now - total.since > WINDOW_MS) total = { n: 0, since: now };
  const f = failures.get(ip);
  if (f && now - f.since > WINDOW_MS) failures.delete(ip);
  const cur = failures.get(ip);
  if (cur && cur.n >= MAX_PER_IP) return Math.ceil((WINDOW_MS - (now - cur.since)) / 60_000);
  if (total.n >= MAX_TOTAL) return Math.ceil((WINDOW_MS - (now - total.since)) / 60_000);
  return null;
}

export function noteFailure(ip: string) {
  const now = Date.now();
  const cur = failures.get(ip);
  failures.set(ip, cur ? { n: cur.n + 1, since: cur.since } : { n: 1, since: now });
  total.n++;
  if (failures.size > 5000) failures.clear(); // memory guard
}

export const clearFailures = (ip: string) => failures.delete(ip);

/* ---------- session cookie ---------- */
// Payload is signed (HMAC-SHA256), not encrypted: it holds nothing secret, only times
// and a fingerprint of the password hash, so changing the password logs every session out.

type Session = { sub: "admin"; iat: number; exp: number; pv: string };

const fingerprint = (s: ReturnType<typeof settings>) => b64url(hmac(s.secret, `pw:${s.hash}`)).slice(0, 22);

export async function createSession() {
  const s = settings();
  const now = Math.floor(Date.now() / 1000);
  const payload: Session = { sub: "admin", iat: now, exp: now + SESSION_HOURS * 3600, pv: fingerprint(s) };
  const body = b64url(JSON.stringify(payload));
  const token = `${body}.${b64url(hmac(s.secret, body))}`;
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, // not readable by page scripts
    secure: PROD, // HTTPS only on the live site
    sameSite: "strict", // never sent on requests started by other sites
    path: "/",
    maxAge: SESSION_HOURS * 3600,
    priority: "high",
  });
}

export async function destroySession() {
  (await cookies()).set(COOKIE, "", { httpOnly: true, secure: PROD, sameSite: "strict", path: "/", maxAge: 0 });
}

/** The current session, or null. Checks the signature, the expiry and the password fingerprint. */
export async function getSession(): Promise<Session | null> {
  const s = settings();
  if (!s.ok) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || token.length > 2048) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !same(Buffer.from(sig, "base64url"), hmac(s.secret, body))) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString()) as Session;
    if (p.sub !== "admin" || typeof p.exp !== "number" || p.exp < Date.now() / 1000) return null;
    if (p.pv !== fingerprint(s)) return null;
    return p;
  } catch {
    return null;
  }
}
