/**
 * Reads your numbers from the Umami API. SERVER ONLY: these credentials must never reach a browser.
 *
 * Self-hosted Umami (this site's setup). Server-only env vars, no NEXT_PUBLIC_ prefix:
 *   UMAMI_API_KEY    RECOMMENDED. An API key (starts with "umami_") created while signed in to Umami
 *                    as the VIEW-ONLY dashboard user: a key has exactly that user's access, so never
 *                    create it as admin. Sent as "Authorization: Bearer umami_...".
 *   UMAMI_USERNAME   Alternative to a key: the view-only user's name and password. The dashboard
 *   UMAMI_PASSWORD   signs in, keeps the token in server memory, and signs in again if it expires.
 *   UMAMI_API_URL    Optional. Defaults to the Umami the tracker uses (lib/analytics.ts).
 *
 * Umami Cloud (paid API): set UMAMI_API_URL=https://api.umami.is/v1 and UMAMI_API_KEY.
 *
 * Umami's response shapes have changed between versions, so every reader below accepts
 * both the older and newer forms, and each widget fails on its own without breaking the page.
 */
import { umami } from "@/lib/analytics";

if (typeof window !== "undefined") throw new Error("lib/dashboard/umami-api is server-only");

const KEY = process.env.UMAMI_API_KEY || "";
const USER = process.env.UMAMI_USERNAME || "";
const PASS = process.env.UMAMI_PASSWORD || "";
const cloud = /(^|\/\/)api\.umami\.is/.test(process.env.UMAMI_API_URL || "");
// self-hosted: https://<your-umami>/api   ·   Umami Cloud: https://api.umami.is/v1
const API = cloud
  ? process.env.UMAMI_API_URL!.replace(/\/$/, "")
  : `${(process.env.UMAMI_API_URL || umami.host).replace(/\/$/, "").replace(/\/api$/, "")}/api`;
/** Signing in with a username + password (only when there's no API key, self-hosted). */
const passwordAuth = !KEY && !cloud;

export const apiConfigured = () => umami.websiteId.length > 0 && (KEY.length > 0 || (passwordAuth && USER.length > 0 && PASS.length > 0));

/** Password sign-in: one token, shared by all requests, renewed when Umami rejects it. */
let token: string | null = null;
let signingIn: Promise<string> | null = null;

async function signIn(): Promise<string> {
  signingIn ??= (async () => {
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ username: USER, password: PASS }),
        cache: "no-store", // never cache a sign-in
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Umami sign-in failed (${res.status}): check UMAMI_USERNAME / UMAMI_PASSWORD`);
      const t = ((await res.json()) as { token?: string }).token;
      if (!t) throw new Error("Umami sign-in returned no token");
      return (token = t);
    } finally {
      signingIn = null;
    }
  })();
  return signingIn;
}

async function authHeaders(): Promise<Record<string, string>> {
  if (cloud) return { "x-umami-api-key": KEY };
  if (KEY) return { Authorization: `Bearer ${KEY}` };
  return { Authorization: `Bearer ${token ?? (await signIn())}` };
}
export const RANGES = {
  "24h": { label: "24 hours", ms: 24 * 3600e3, unit: "hour" },
  "7d": { label: "7 days", ms: 7 * 86400e3, unit: "day" },
  "30d": { label: "30 days", ms: 30 * 86400e3, unit: "day" },
  "90d": { label: "90 days", ms: 90 * 86400e3, unit: "day" },
} as const;
export type RangeKey = keyof typeof RANGES;
export const toRange = (v: unknown): RangeKey => (typeof v === "string" && v in RANGES ? (v as RangeKey) : "7d");

async function get<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const url = new URL(`${API}/websites/${encodeURIComponent(umami.websiteId)}${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));
  const call = async () => fetch(url, {
    headers: { ...(await authHeaders()), Accept: "application/json" },
    next: { revalidate: 60 }, // at most one call per widget per minute
    signal: AbortSignal.timeout(8000),
  });
  let res = await call();
  if (res.status === 401 && passwordAuth) {
    token = null; // expired or revoked: sign in again once
    await signIn();
    res = await call();
  }
  if (!res.ok) throw new Error(`Umami ${res.status} for ${path}`);
  return (await res.json()) as T;
}

/** Number from either `5` or `{ value: 5 }`. */
const num = (v: unknown): number =>
  typeof v === "number" ? v : v && typeof v === "object" && "value" in v ? Number((v as { value: unknown }).value) || 0 : Number(v) || 0;

export type Stats = { visitors: number; pageviews: number; visits: number; bounces: number; totaltime: number };

export async function getStats(startAt: number, endAt: number): Promise<Stats> {
  const s = await get<Record<string, unknown>>("/stats", { startAt, endAt });
  return { visitors: num(s.visitors), pageviews: num(s.pageviews), visits: num(s.visits), bounces: num(s.bounces), totaltime: num(s.totaltime) };
}

export async function getActive(): Promise<number> {
  const a = await get<unknown>("/active");
  if (typeof a === "number") return a;
  const o = (a ?? {}) as Record<string, unknown>;
  return num(o.visitors ?? o.x ?? 0);
}

export type Point = { t: number; y: number };

/** Parses "2026-12-01 00:00:00" (UTC) or an ISO date. */
const parseTime = (x: string) => Date.parse(x.includes("T") ? x : `${x.replace(" ", "T")}Z`);

/** Visitors and page views per hour/day, with empty buckets filled in as 0. */
export async function getSeries(startAt: number, endAt: number, unit: "hour" | "day") {
  const r = await get<{ pageviews?: { x: string; y: number }[]; sessions?: { x: string; y: number }[] }>("/pageviews", { startAt, endAt, unit, timezone: "UTC" });
  const step = unit === "hour" ? 3600e3 : 86400e3;
  const floor = (t: number) => Math.floor(t / step) * step;
  const buckets: number[] = [];
  for (let t = floor(startAt); t <= endAt; t += step) buckets.push(t);
  const fill = (pts?: { x: string; y: number }[]) => {
    const m = new Map<number, number>();
    (pts ?? []).forEach((p) => m.set(floor(parseTime(p.x)), (m.get(floor(parseTime(p.x))) ?? 0) + Number(p.y || 0)));
    return buckets.map((t) => ({ t, y: m.get(t) ?? 0 }));
  };
  return { pageviews: fill(r.pageviews), visitors: fill(r.sessions) };
}

export type Row = { label: string; value: number };

/** A ranked list: pages, referrers, countries, devices, browsers, events. */
export async function getMetric(type: "path" | "referrer" | "country" | "device" | "browser" | "event", startAt: number, endAt: number, limit = 8): Promise<Row[]> {
  const read = async (t: string) => (await get<{ x: string | null; y: number }[]>("/metrics", { startAt, endAt, type: t, limit })) ?? [];
  let rows: { x: string | null; y: number }[];
  try {
    rows = await read(type);
  } catch (e) {
    if (type !== "path") throw e;
    rows = await read("url"); // older Umami versions call pages "url"
  }
  return rows.slice(0, limit).map((r) => ({ label: r.x ?? "", value: Number(r.y) || 0 }));
}

/** Values of one property of one event, e.g. where "book-call-open" came from. */
export async function getEventValues(event: string, property: string, startAt: number, endAt: number): Promise<Row[]> {
  const rows = await get<{ value?: string; total?: number; x?: string; y?: number }[]>("/event-data/values", { startAt, endAt, event, eventName: event, propertyName: property });
  return (rows ?? []).map((r) => ({ label: String(r.value ?? r.x ?? ""), value: Number(r.total ?? r.y ?? 0) })).filter((r) => r.label);
}
