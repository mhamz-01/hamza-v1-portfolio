#!/usr/bin/env node
/**
 * Dashboard setup: npm run dashboard:setup
 *
 * Asks for a password (hidden as you type) and prints the environment variables the
 * dashboard login needs. Nothing is written to disk and nothing leaves your machine:
 * copy the printed lines into .env.local and into your host (Vercel → Settings →
 * Environment Variables), then redeploy.
 *
 *   DASHBOARD_PASSWORD_HASH   scrypt hash (the password itself is never stored anywhere)
 *   DASHBOARD_SESSION_SECRET  random 64-character secret that signs the login cookie
 *   DASHBOARD_TOTP_SECRET     optional: for an authenticator app (Google Authenticator, 1Password, ...)
 */
import { randomBytes, scrypt } from "node:crypto";
import readline from "node:readline";

const LOG_N = 15, R = 8, P = 1, KEYLEN = 32; // scrypt cost: ~32 MB, ~100 ms per check

function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      rl._writeToOutput = (s) => { if (s.includes(question)) rl.output.write(s); else rl.output.write(s.replace(/[^\r\n]/g, "")); };
    }
    rl.question(question, (answer) => { rl.close(); if (hidden) process.stdout.write("\n"); resolve(answer); });
  });
}

const b64url = (b) => Buffer.from(b).toString("base64url");

function base32(buf) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, value = 0, out = "";
  for (const byte of buf) {
    value = (value << 8) | byte; bits += 8;
    while (bits >= 5) { out += alphabet[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += alphabet[(value << (5 - bits)) & 31];
  return out;
}

const derive = (password, salt) =>
  new Promise((resolve, reject) => {
    const N = 2 ** LOG_N;
    scrypt(password, salt, KEYLEN, { N, r: R, p: P, maxmem: 256 * N * R }, (e, k) => (e ? reject(e) : resolve(k)));
  });

console.log("\nDashboard setup: choose a strong password (12+ characters; a passphrase is ideal).\n");
const pw = await ask("Password: ", true);
if (pw.length < 12) { console.error("\nToo short: use at least 12 characters.\n"); process.exit(1); }
const again = await ask("Repeat password: ", true);
if (pw !== again) { console.error("\nThe passwords didn't match.\n"); process.exit(1); }
const wantCode = /^y/i.test(await ask("Also require an authenticator-app code? (recommended) [y/N]: "));

const salt = randomBytes(16);
const hash = `scrypt:${LOG_N}:${R}:${P}:${b64url(salt)}:${b64url(await derive(pw, salt))}`;
const secret = randomBytes(48).toString("base64url");
const totp = wantCode ? base32(randomBytes(20)) : "";

console.log("\nAdd these to .env.local AND to your host's environment variables (server-only, never commit them):\n");
console.log(`DASHBOARD_PASSWORD_HASH=${hash}`);
console.log(`DASHBOARD_SESSION_SECRET=${secret}`);
if (totp) {
  console.log(`DASHBOARD_TOTP_SECRET=${totp}`);
  const label = encodeURIComponent("Hamza site:dashboard");
  console.log("\nIn your authenticator app, add an account with this setup key:");
  console.log(`  ${totp.match(/.{1,4}/g).join(" ")}`);
  console.log("or open this link on the phone that has the app:");
  console.log(`  otpauth://totp/${label}?secret=${totp}&issuer=${encodeURIComponent("Hamza site")}&digits=6&period=30`);
}
console.log("\nAlso add UMAMI_API_KEY (made in Umami while signed in as your view-only user) so the dashboard can read your numbers.");
console.log("Changing the password later (run this again) signs out every open session.\n");
