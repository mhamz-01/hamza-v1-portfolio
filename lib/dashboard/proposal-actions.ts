"use server";

/**
 * Proposal actions for /dashboard/proposals. Like the writing actions, every one checks the
 * dashboard session first, then validates its input (anyone can call a server action's URL).
 */
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dashboard/auth";
import {
  createProposal, deleteProposal, getProposalById, rotateToken, updateProposal, type ProposalContent,
} from "@/lib/proposals";

export type SaveResult = { ok: true; updatedAt: number } | { ok: false; error: string };

async function requireSession() {
  if (!(await getSession())) throw new Error("Not signed in");
}

const t = (v: unknown, max: number) => String(v ?? "").replace(/\r\n?/g, "\n").trim().slice(0, max);
const list = <T,>(v: unknown, max: number, f: (x: Record<string, unknown>) => T | null): T[] =>
  (Array.isArray(v) ? v : []).slice(0, max).map((x) => f((x ?? {}) as Record<string, unknown>)).filter((x): x is T => x !== null);

const strings = (v: unknown, max: number) => (Array.isArray(v) ? v : []).slice(0, max).map((s) => t(s, 300)).filter(Boolean);

/** Trims, caps lengths and drops empty rows, so a half-filled editor never produces a broken page. */
function clean(c: ProposalContent): ProposalContent {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(c.validUntil)) ? String(c.validUntil) : "";
  return {
    greeting: t(c.greeting, 400),
    summary: t(c.summary, 800),
    problem: t(c.problem, 3000),
    scope: list(c.scope, 12, (x) => { const title = t(x.title, 120), body = t(x.body, 1200); return title || body ? { title, body } : null; }),
    timeline: list(c.timeline, 12, (x) => { const when = t(x.when, 60), what = t(x.what, 300); return when || what ? { when, what } : null; }),
    price: {
      amount: t(c.price?.amount, 60),
      note: t(c.price?.note, 800),
      terms: strings(c.price?.terms, 10),
    },
    assumptions: strings(c.assumptions, 10),
    validUntil: d,
    buttons: { accept: !!c.buttons?.accept, call: !!c.buttons?.call, question: !!c.buttons?.question },
  };
}

export async function newProposal() {
  await requireSession();
  redirect(`/dashboard/proposals/${await createProposal()}`);
}

export async function saveProposal(
  id: string,
  v: { client: string; project: string; active: boolean; content: ProposalContent },
): Promise<SaveResult> {
  await requireSession();
  if (!(await getProposalById(id))) return { ok: false, error: "This proposal no longer exists." };
  const content = clean(v.content);
  try {
    const updatedAt = await updateProposal(id, { client: t(v.client, 120), project: t(v.project, 160), active: !!v.active, content });
    return { ok: true, updatedAt };
  } catch {
    return { ok: false, error: "Couldn’t save. Check your connection and try again." };
  }
}

/** New link; the old one stops working. Returns the new token. */
export async function newLink(id: string): Promise<{ token: string } | { error: string }> {
  await requireSession();
  if (!(await getProposalById(id))) return { error: "This proposal no longer exists." };
  return { token: await rotateToken(id) };
}

export async function removeProposal(id: string) {
  await requireSession();
  await deleteProposal(id);
  redirect("/dashboard/proposals");
}
