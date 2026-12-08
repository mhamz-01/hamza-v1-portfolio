"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { newLink, removeProposal, saveProposal } from "@/lib/dashboard/proposal-actions";
import { ago } from "@/lib/time-ago";
import type { Proposal, ProposalContent, Stats } from "@/lib/proposals";

/**
 * Make a proposal: fill in what you need, leave the rest empty (empty sections are hidden from the
 * reader). Save, copy the private link, send it. The right-hand panel shows what the reader did.
 */

const SECTION_LABEL: Record<string, string> = {
  situation: "The situation", scope: "What I will build", timeline: "Timeline",
  investment: "Investment", assumptions: "Assumptions", next: "Next step",
};

const mins = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)} min ${s % 60}s`);

/** Rows you can add and remove: used for scope, timeline, terms and assumptions. */
function Rows<T>({ items, set, blank, render, addLabel }: {
  items: T[]; set: (v: T[]) => void; blank: T; addLabel: string;
  render: (item: T, change: (v: T) => void) => React.ReactNode;
}) {
  return (
    <div className="pr-rows">
      {items.map((it, i) => (
        <div className="pr-row" key={i}>
          <div className="pr-row-fields">{render(it, (v) => set(items.map((x, j) => (j === i ? v : x))))}</div>
          <button type="button" className="pr-x" aria-label="Remove" onClick={() => set(items.filter((_, j) => j !== i))}>×</button>
        </div>
      ))}
      <button type="button" className="btn pe-btn pr-add" onClick={() => set([...items, blank])}>+ {addLabel}</button>
    </div>
  );
}

function Block({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="pe-settings pr-block">
      <div><h2 className="panel-title">{title}</h2>{hint && <p className="pr-hint">{hint}</p>}</div>
      {children}
    </section>
  );
}

export default function ProposalEditor({ proposal, stats, siteUrl, hasCalendly }: {
  proposal: Proposal; stats: Stats; siteUrl: string; hasCalendly: boolean;
}) {
  const [client, setClient] = useState(proposal.client);
  const [project, setProject] = useState(proposal.project);
  const [active, setActive] = useState(proposal.active);
  const [c, setC] = useState<ProposalContent>(proposal.content);
  const [token, setToken] = useState(proposal.token);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [savedAt, setSavedAt] = useState(proposal.updatedAt);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [copied, setCopied] = useState(false);
  const busyRef = useRef(false);

  const link = `${siteUrl}/proposal/${token}/`;
  const edit = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); setMsg(null); };
  const patch = (p: Partial<ProposalContent>) => edit(setC)({ ...c, ...p });
  const patchPrice = (p: Partial<ProposalContent["price"]>) => patch({ price: { ...c.price, ...p } });

  async function save() {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true);
    const r = await saveProposal(proposal.id, { client, project, active, content: c });
    busyRef.current = false; setBusy(false);
    if (r.ok) { setDirty(false); setSavedAt(r.updatedAt); setMsg({ ok: true, text: "Saved." }); }
    else setMsg({ ok: false, text: r.error });
  }

  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setMsg({ ok: false, text: "Copy failed. Select the link and copy it by hand." }); }
  }

  async function rotate() {
    if (!window.confirm("Make a new link? The current one stops working right away.")) return;
    const r = await newLink(proposal.id);
    if ("token" in r) { setToken(r.token); setMsg({ ok: true, text: "New link ready. The old one no longer works." }); }
    else setMsg({ ok: false, text: r.error });
  }

  const shown = ["situation", "scope", "timeline", "investment", "assumptions", "next"].filter((k) =>
    k === "situation" ? c.problem : k === "scope" ? c.scope.length : k === "timeline" ? c.timeline.length
    : k === "investment" ? c.price.amount || c.price.note || c.price.terms.length : k === "assumptions" ? c.assumptions.length
    : c.buttons.accept || c.buttons.call || c.buttons.question);

  return (
    <div className="pe">
      <div className="pe-bar">
        <Link href="/dashboard/proposals" className="pe-back">← Proposals</Link>
        <div className="pe-state">
          <span className={`pe-saved${dirty ? " is-dirty" : ""}`}>{dirty ? "Unsaved changes" : `Saved ${ago(savedAt)}`}</span>
        </div>
        <div className="pe-actions">
          <button type="button" className="btn pe-btn" onClick={copy}>{copied ? "Copied ✓" : "Copy link"}</button>
          <a className="btn pe-btn" href={link} target="_blank" rel="noopener noreferrer">Preview ↗</a>
          <button type="button" className="btn btn-signal pe-btn" onClick={save} disabled={busy || !dirty}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </div>
      {msg && <p className={`pe-msg${msg.ok ? "" : " is-error"}`} role="status">{msg.text}</p>}

      <div className="pr-grid">
        {/* ---------- the form ---------- */}
        <div className="pr-form">
          <Block title="Who and what" hint="Only the project name is needed. Everything below is optional: a section with nothing in it is hidden from the reader, so a proposal can be as short as a summary and a price.">
            <div className="pr-two">
              <label className="pe-field"><span className="label">Client name</span>
                <input value={client} maxLength={120} placeholder="e.g. Sara Khan" onChange={(e) => edit(setClient)(e.target.value)} /></label>
              <label className="pe-field"><span className="label">Project name</span>
                <input value={project} maxLength={160} placeholder="e.g. Online booking system" onChange={(e) => edit(setProject)(e.target.value)} /></label>
              <label className="pe-field"><span className="label">Offer valid until (optional)</span>
                <input type="date" value={c.validUntil} onChange={(e) => patch({ validUntil: e.target.value })} /></label>
              <label className="pr-check"><input type="checkbox" checked={active} onChange={(e) => edit(setActive)(e.target.checked)} />
                <span><b>Link is on</b><small>Switch off to hide the proposal. The link then shows a “not found” page.</small></span></label>
            </div>
          </Block>

          <Block title="Opening" hint="A personal line, then what it comes down to.">
            <label className="pe-field"><span className="label">Personal note (optional)</span>
              <textarea rows={2} maxLength={400} value={c.greeting} placeholder="Hi Sara, thanks for the call yesterday. Here is how I would approach it." onChange={(e) => patch({ greeting: e.target.value })} /></label>
            <label className="pe-field"><span className="label">Summary: what will be built, and what it changes</span>
              <textarea rows={3} maxLength={800} value={c.summary} placeholder="A booking system that lets your customers book online, so you stop taking orders by phone." onChange={(e) => patch({ summary: e.target.value })} /></label>
          </Block>

          <Block title="The situation" hint="What they have now and why it hurts. Optional.">
            <textarea rows={4} maxLength={3000} value={c.problem} placeholder="Bookings come in by phone and WhatsApp, and some get lost…" onChange={(e) => patch({ problem: e.target.value })} />
          </Block>

          <Block title="What I will build" hint="One card per part. Keep each to a sentence or two.">
            <Rows items={c.scope} set={(v) => patch({ scope: v })} blank={{ title: "", body: "" }} addLabel="Add a part"
              render={(it, ch) => (<>
                <input value={it.title} maxLength={120} placeholder="Title, e.g. Customer booking page" onChange={(e) => ch({ ...it, title: e.target.value })} />
                <textarea rows={2} maxLength={1200} value={it.body} placeholder="What it does, in plain words" onChange={(e) => ch({ ...it, body: e.target.value })} />
              </>)} />
          </Block>

          <Block title="Timeline" hint="Optional. Phases or weeks.">
            <Rows items={c.timeline} set={(v) => patch({ timeline: v })} blank={{ when: "", what: "" }} addLabel="Add a step"
              render={(it, ch) => (<div className="pr-pair">
                <input value={it.when} maxLength={60} placeholder="Week 1" onChange={(e) => ch({ ...it, when: e.target.value })} />
                <input value={it.what} maxLength={300} placeholder="Design agreed" onChange={(e) => ch({ ...it, what: e.target.value })} />
              </div>)} />
          </Block>

          <Block title="Investment" hint="Optional. Write the amount exactly as you want it shown, with currency.">
            <label className="pe-field"><span className="label">Amount</span>
              <input value={c.price.amount} maxLength={60} placeholder="e.g. PKR 150,000 or $1,200" onChange={(e) => patchPrice({ amount: e.target.value })} /></label>
            <label className="pe-field"><span className="label">What it covers</span>
              <textarea rows={2} maxLength={800} value={c.price.note} placeholder="Fixed price. Includes design, build, testing and launch." onChange={(e) => patchPrice({ note: e.target.value })} /></label>
            <span className="label pr-sub">Payment terms</span>
            <Rows items={c.price.terms} set={(v) => patchPrice({ terms: v })} blank="" addLabel="Add a term"
              render={(it, ch) => <input value={it} maxLength={300} placeholder="50% to start, 50% on launch" onChange={(e) => ch(e.target.value)} />} />
          </Block>

          <Block title="Assumptions" hint="Optional. What you are assuming, or need from them.">
            <Rows items={c.assumptions} set={(v) => patch({ assumptions: v })} blank="" addLabel="Add an assumption"
              render={(it, ch) => <input value={it} maxLength={300} placeholder="You provide the logo and text by week 2" onChange={(e) => ch(e.target.value)} />} />
          </Block>

          <Block title="Buttons at the end" hint="Each click is tracked. Pick what the reader can do.">
            <label className="pr-check"><input type="checkbox" checked={c.buttons.accept} onChange={(e) => patch({ buttons: { ...c.buttons, accept: e.target.checked } })} />
              <span><b>“Yes, let’s go ahead”</b><small>Tells you they want to start. Nothing is signed or charged.</small></span></label>
            <label className="pr-check"><input type="checkbox" checked={c.buttons.call} disabled={!hasCalendly} onChange={(e) => patch({ buttons: { ...c.buttons, call: e.target.checked } })} />
              <span><b>“Talk it through”</b><small>{hasCalendly ? "Opens your Calendly." : "Needs your Calendly link in content/site.ts."}</small></span></label>
            <label className="pr-check"><input type="checkbox" checked={c.buttons.question} onChange={(e) => patch({ buttons: { ...c.buttons, question: e.target.checked } })} />
              <span><b>“I have a question”</b><small>Opens an email to you.</small></span></label>
          </Block>

          <section className="pe-settings pr-block">
            <h2 className="panel-title">Link and safety</h2>
            <p className="pr-hint">The link is the only way in: it is long and random, hidden from search engines, and your own previews are never counted.</p>
            <div className="pe-danger">
              <button type="button" className="btn pe-btn" onClick={rotate}>Make a new link</button>
              {!confirm ? (
                <button type="button" className="btn pe-btn pe-del" onClick={() => setConfirm(true)}>Delete proposal</button>
              ) : (
                <span className="pe-confirm">Delete it and its tracking for good?
                  <button type="button" className="btn pe-btn pe-del-yes" onClick={() => removeProposal(proposal.id)}>Yes, delete</button>
                  <button type="button" className="btn pe-btn" onClick={() => setConfirm(false)}>Keep</button></span>
              )}
            </div>
          </section>
        </div>

        {/* ---------- what the reader did ---------- */}
        <aside className="pr-activity" aria-label="Activity">
          <section className="panel">
            <h2 className="panel-title">Activity</h2>
            {stats.visits === 0 ? (
              <p className="pr-quiet">{active ? "Not opened yet. Copy the link and send it; this fills in as soon as they open it." : "The link is switched off."}</p>
            ) : (
              <>
                <p className="pr-big">{stats.acceptedAt ? "Accepted ✓" : "Opened"}</p>
                <dl className="pr-facts">
                  <div><dt>Visits</dt><dd>{stats.visits}</dd></div>
                  <div><dt>Last seen</dt><dd>{stats.lastSeen ? ago(stats.lastSeen) : "—"}</dd></div>
                  <div><dt>First opened</dt><dd>{stats.firstSeen ? ago(stats.firstSeen) : "—"}</dd></div>
                  <div><dt>Longest read</dt><dd>{stats.longest ? mins(stats.longest) : "—"}</dd></div>
                </dl>
              </>
            )}
          </section>

          <section className="panel">
            <h2 className="panel-title">How far they read</h2>
            {shown.length === 0 ? <p className="pr-quiet">Add some content to see this.</p> : (
              <ul className="pr-bars">
                {shown.map((k) => {
                  const n = stats.sections[k] ?? 0;
                  const pct = stats.visits ? Math.round((n / stats.visits) * 100) : 0;
                  return (
                    <li key={k}>
                      <span>{SECTION_LABEL[k]}</span>
                      <span className="pr-track"><span style={{ width: `${pct}%` }} /></span>
                      <span className="pr-n">{n}/{stats.visits}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel">
            <h2 className="panel-title">Button clicks</h2>
            <dl className="pr-facts">
              <div><dt>Go ahead</dt><dd>{stats.clicks.accept}</dd></div>
              <div><dt>Talk it through</dt><dd>{stats.clicks.call}</dd></div>
              <div><dt>Question</dt><dd>{stats.clicks.question}</dd></div>
            </dl>
          </section>

          {stats.recent.length > 0 && (
            <section className="panel">
              <h2 className="panel-title">Recent visits</h2>
              <ul className="pr-visits">
                {stats.recent.map((v) => (
                  <li key={v.visit}>
                    <b>{ago(v.at)}</b>
                    <span>{v.seconds ? mins(v.seconds) : "short"} · {v.sections} {v.sections === 1 ? "section" : "sections"}{v.clicked.length ? ` · clicked ${v.clicked.join(", ")}` : ""}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="pr-quiet pr-fine">Counts exclude you (signed in), bots and link previews. A reader with scripts blocked can’t be tracked.</p>
        </aside>
      </div>
    </div>
  );
}
