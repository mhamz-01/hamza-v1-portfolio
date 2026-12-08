/**
 * Private proposals: stored in Neon (same DATABASE_URL as posts), made in /dashboard/proposals,
 * shown to one person at /proposal/<token>/. SERVER ONLY.
 *
 * Two tables, created on first use:
 *   proposals        one row per proposal (who it is for, the content as JSON, on/off)
 *   proposal_events  what the reader did: opened, scrolled to a section, clicked a button, time spent
 * Tracking is first-party (our own database), separate for every proposal, and does not depend on Umami.
 */
import { neon } from "@neondatabase/serverless";
import { randomBytes } from "node:crypto";

if (typeof window !== "undefined") throw new Error("lib/proposals is server-only");

/* ---------- types (shared with the editor and the public page) ---------- */

export type ProposalContent = {
  /** A short, personal opening line. Optional. */
  greeting: string;
  /** What will be built and what it changes. */
  summary: string;
  /** Section "The situation". Hidden when empty. */
  problem: string;
  scope: { title: string; body: string }[];
  timeline: { when: string; what: string }[];
  price: { amount: string; note: string; terms: string[] };
  assumptions: string[];
  /** yyyy-mm-dd, or "" for no expiry. */
  validUntil: string;
  /** Which buttons the reader sees at the end. */
  buttons: { accept: boolean; call: boolean; question: boolean };
};

export const emptyContent = (): ProposalContent => ({
  greeting: "",
  summary: "",
  problem: "",
  scope: [{ title: "", body: "" }],
  timeline: [],
  price: { amount: "", note: "", terms: [] },
  assumptions: [],
  validUntil: "",
  buttons: { accept: true, call: true, question: true },
});

export type Proposal = {
  id: string;
  token: string;
  client: string;
  project: string;
  active: boolean;
  content: ProposalContent;
  createdAt: number;
  updatedAt: number;
};

export type EventType = "view" | "section" | "accept" | "call" | "question" | "leave";
export const SECTIONS = ["situation", "scope", "timeline", "investment", "assumptions", "next"] as const;

export type Stats = {
  visits: number;
  lastSeen: number | null;
  firstSeen: number | null;
  acceptedAt: number | null;
  clicks: { accept: number; call: number; question: number };
  /** section → how many visits reached it */
  sections: Record<string, number>;
  /** the longest single visit, in seconds */
  longest: number;
  recent: { visit: string; at: number; seconds: number; sections: number; clicked: string[] }[];
};

/* ---------- database ---------- */

const URL = process.env.DATABASE_URL || "";
export const proposalsConfigured = () => URL.length > 0;
const sql = URL ? neon(URL) : null;
const need = () => { if (!sql) throw new Error("DATABASE_URL is not set"); return sql; };

let ready: Promise<void> | null = null;
function ensure() {
  ready ??= (async () => {
    const db = need();
    await db`create table if not exists proposals (
      id uuid primary key default gen_random_uuid(),
      token text not null unique,
      client text not null default '',
      project text not null default '',
      active boolean not null default true,
      content jsonb not null default '{}'::jsonb,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )`;
    await db`create table if not exists proposal_events (
      id bigserial primary key,
      proposal_id uuid not null references proposals(id) on delete cascade,
      visit text not null,
      type text not null,
      section text,
      seconds int,
      created_at timestamptz not null default now()
    )`;
    await db`create index if not exists proposal_events_p on proposal_events (proposal_id, created_at)`;
  })().catch((e) => { ready = null; throw e; });
  return ready;
}

type Row = { id: string; token: string; client: string; project: string; active: boolean; content: Partial<ProposalContent>; created_ms: string; updated_ms: string };
const COLS = `id, token, client, project, active, content, (extract(epoch from created_at)*1000)::bigint as created_ms, (extract(epoch from updated_at)*1000)::bigint as updated_ms`;

/** Fills anything missing, so older rows keep working when the shape grows. */
const withDefaults = (c: Partial<ProposalContent>): ProposalContent => {
  const d = emptyContent();
  return {
    ...d, ...c,
    price: { ...d.price, ...(c.price ?? {}) },
    buttons: { ...d.buttons, ...(c.buttons ?? {}) },
    scope: c.scope ?? d.scope, timeline: c.timeline ?? d.timeline, assumptions: c.assumptions ?? d.assumptions,
  };
};
const toProposal = (r: Row): Proposal => ({
  id: r.id, token: r.token, client: r.client, project: r.project, active: r.active,
  content: withDefaults(r.content), createdAt: Number(r.created_ms), updatedAt: Number(r.updated_ms),
});

const UUID = /^[0-9a-f-]{36}$/i;

export async function getProposalById(id: string): Promise<Proposal | null> {
  if (!UUID.test(id)) return null;
  const db = need(); await ensure();
  const rows = (await db.query(`select ${COLS} from proposals where id = $1`, [id])) as Row[];
  return rows[0] ? toProposal(rows[0]) : null;
}

/** For the public page and the tracker: the token IS the secret, so it is checked in full. */
export async function getProposalByToken(token: string): Promise<Proposal | null> {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token) || !sql) return null;
  await ensure();
  const rows = (await sql.query(`select ${COLS} from proposals where token = $1`, [token])) as Row[];
  return rows[0] ? toProposal(rows[0]) : null;
}

export type ListItem = Proposal & { visits: number; lastSeen: number | null; acceptedAt: number | null; clicks: number };

export async function listProposals(): Promise<ListItem[]> {
  const db = need(); await ensure();
  const rows = (await db.query(`
    select ${COLS},
      (select count(distinct visit) from proposal_events e where e.proposal_id = proposals.id and e.type = 'view') as visits,
      (select (extract(epoch from max(created_at))*1000)::bigint from proposal_events e where e.proposal_id = proposals.id) as last_ms,
      (select (extract(epoch from min(created_at))*1000)::bigint from proposal_events e where e.proposal_id = proposals.id and e.type = 'accept') as accepted_ms,
      (select count(*) from proposal_events e where e.proposal_id = proposals.id and e.type in ('accept','call','question')) as clicks
    from proposals order by created_at desc`)) as (Row & { visits: string; last_ms: string | null; accepted_ms: string | null; clicks: string })[];
  return rows.map((r) => ({
    ...toProposal(r), visits: Number(r.visits), clicks: Number(r.clicks),
    lastSeen: r.last_ms ? Number(r.last_ms) : null, acceptedAt: r.accepted_ms ? Number(r.accepted_ms) : null,
  }));
}

export async function createProposal(): Promise<string> {
  const db = need(); await ensure();
  const token = randomBytes(12).toString("base64url"); // 96 bits: can't be guessed
  const [{ id }] = (await db.query(`insert into proposals (token, content) values ($1, $2::jsonb) returning id`, [token, JSON.stringify(emptyContent())])) as { id: string }[];
  return id;
}

export async function updateProposal(id: string, v: { client: string; project: string; active: boolean; content: ProposalContent }) {
  const db = need(); await ensure();
  const rows = (await db.query(
    `update proposals set client = $2, project = $3, active = $4, content = $5::jsonb, updated_at = now()
     where id = $1 returning (extract(epoch from updated_at)*1000)::bigint as updated_ms`,
    [id, v.client, v.project, v.active, JSON.stringify(v.content)],
  )) as { updated_ms: string }[];
  if (!rows[0]) throw new Error("Proposal not found");
  return Number(rows[0].updated_ms);
}

export async function deleteProposal(id: string) {
  const db = need(); await ensure();
  await db.query(`delete from proposals where id = $1`, [id]);
}

/** A new link: the old one stops working at once (use it if a link was shared with the wrong person). */
export async function rotateToken(id: string) {
  const db = need(); await ensure();
  const token = randomBytes(12).toString("base64url");
  await db.query(`update proposals set token = $2, updated_at = now() where id = $1`, [id, token]);
  return token;
}

/* ---------- tracking ---------- */

const EVENT_TYPES = new Set<EventType>(["view", "section", "accept", "call", "question", "leave"]);

export async function recordEvent(
  proposalId: string,
  e: { visit: string; type: string; section?: string; seconds?: number },
) {
  if (!EVENT_TYPES.has(e.type as EventType)) return false;
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(e.visit)) return false;
  const section = e.type === "section" && (SECTIONS as readonly string[]).includes(e.section ?? "") ? e.section! : null;
  if (e.type === "section" && !section) return false;
  const seconds = e.type === "leave" ? Math.min(Math.max(0, Math.round(Number(e.seconds) || 0)), 6 * 3600) : null;
  const db = need(); await ensure();
  // a runaway page can't fill the database: at most 400 events per proposal per hour
  const [{ n }] = (await db.query(
    `select count(*) as n from proposal_events where proposal_id = $1 and created_at > now() - interval '1 hour'`, [proposalId],
  )) as { n: string }[];
  if (Number(n) > 400) return false;
  await db.query(
    `insert into proposal_events (proposal_id, visit, type, section, seconds) values ($1, $2, $3, $4, $5)`,
    [proposalId, e.visit, e.type, section, seconds],
  );
  return true;
}

export async function getStats(id: string): Promise<Stats> {
  const db = need(); await ensure();
  const ev = (await db.query(
    `select visit, type, section, seconds, (extract(epoch from created_at)*1000)::bigint as ms
     from proposal_events where proposal_id = $1 order by created_at`, [id],
  )) as { visit: string; type: EventType; section: string | null; seconds: number | null; ms: string }[];

  const s: Stats = { visits: 0, lastSeen: null, firstSeen: null, acceptedAt: null, clicks: { accept: 0, call: 0, question: 0 }, sections: {}, longest: 0, recent: [] };
  const visits = new Map<string, { at: number; seconds: number; sections: Set<string>; clicked: Set<string> }>();
  for (const e of ev) {
    const at = Number(e.ms);
    s.lastSeen = at;
    s.firstSeen ??= at;
    let v = visits.get(e.visit);
    if (!v) { v = { at, seconds: 0, sections: new Set(), clicked: new Set() }; visits.set(e.visit, v); }
    if (e.type === "section" && e.section) v.sections.add(e.section);
    if (e.type === "leave") v.seconds = Math.max(v.seconds, e.seconds ?? 0);
    if (e.type === "accept" || e.type === "call" || e.type === "question") {
      s.clicks[e.type]++;
      v.clicked.add(e.type);
      if (e.type === "accept") s.acceptedAt ??= at;
    }
  }
  for (const v of visits.values()) {
    for (const sec of v.sections) s.sections[sec] = (s.sections[sec] ?? 0) + 1;
    s.longest = Math.max(s.longest, v.seconds);
  }
  s.visits = visits.size;
  s.recent = [...visits.entries()]
    .map(([visit, v]) => ({ visit, at: v.at, seconds: v.seconds, sections: v.sections.size, clicked: [...v.clicked] }))
    .sort((a, b) => b.at - a.at).slice(0, 10);
  return s;
}
