"use server";

/**
 * Dashboard login / logout, as server actions. Next.js only runs a server action when the
 * request's Origin matches the site, which blocks forged form posts from other websites.
 */
import { redirect } from "next/navigation";
import {
  blockedFor, clearFailures, clientIp, codeRequired, createSession, destroySession,
  isConfigured, noteFailure, markCodeUsed, verifyCode, verifyPassword,
} from "./auth";

export type LoginState = { error?: string };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!isConfigured()) return { error: "The dashboard isn’t set up yet. See README → Dashboard." };

  const ip = await clientIp();
  const wait = blockedFor(ip);
  if (wait !== null) return { error: `Too many attempts. Try again in ${wait} min.` };

  const password = String(form.get("password") ?? "");
  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (password.length > 256 || code.length > 12) return { error: "That didn’t match." };

  // check both, always, so the response time doesn't reveal which one was wrong
  const needCode = codeRequired();
  const step = needCode ? verifyCode(code) : 0;
  const passOk = await verifyPassword(password);
  if (!passOk || (needCode && !step)) {
    noteFailure(ip);
    await sleep(500 + Math.random() * 500); // slows guessing
    return { error: needCode ? "That didn’t match. Check the password and the code." : "That didn’t match." };
  }

  if (needCode) markCodeUsed(step); // the same code can't be used twice
  clearFailures(ip);
  await createSession();
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/dashboard/login");
}
