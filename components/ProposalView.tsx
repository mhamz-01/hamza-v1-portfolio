"use client";

import { useEffect, useRef, useState } from "react";
import type { ProposalContent } from "@/lib/proposals";

type Props = {
  token: string; client: string; project: string; content: ProposalContent;
  from: string; email: string; calendly: string;
  /** false for your own previews: nothing is sent. */
  track: boolean; preview: boolean;
};

const fmt = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/**
 * The private proposal page. Only sections that have content are shown, so a proposal can be
 * as short as a summary and a price. What the reader does is sent to /api/proposal-track:
 * opened, each section seen, each button, and how long they stayed.
 */
export default function ProposalView({ token, client, project, content: c, from, email, calendly, track, preview }: Props) {
  const [accepted, setAccepted] = useState(false);
  const visit = useRef("");
  const started = useRef(0);
  const seen = useRef(new Set<string>());

  const send = (type: string, extra?: { section?: string; seconds?: number }) => {
    if (!track || !visit.current) return;
    try {
      fetch("/api/proposal-track", {
        method: "POST", keepalive: true, credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, visit: visit.current, type, ...extra }),
      }).catch(() => {});
    } catch { /* ignore */ }
  };

  useEffect(() => {
    visit.current = Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 16);
    started.current = Date.now();
    send("view");

    // sections actually on screen
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const k = (e.target as HTMLElement).dataset.pp!;
        if (e.isIntersecting && !seen.current.has(k)) { seen.current.add(k); send("section", { section: k }); }
      }
    }, { threshold: 0.4 });
    document.querySelectorAll<HTMLElement>("[data-pp]").forEach((el) => io.observe(el));

    // time on the page: counts only while the tab is visible, reported when it is hidden or closed
    let visibleSince = document.visibilityState === "visible" ? Date.now() : 0;
    let total = 0;
    const flush = () => {
      if (visibleSince) { total += Date.now() - visibleSince; visibleSince = 0; }
      if (total > 1000) send("leave", { seconds: Math.round(total / 1000) });
    };
    const onVis = () => { if (document.visibilityState === "hidden") flush(); else visibleSince = Date.now(); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flush);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", onVis); window.removeEventListener("pagehide", flush); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasPrice = !!(c.price.amount || c.price.note || c.price.terms.length);
  const showAccept = c.buttons.accept;
  const showCall = c.buttons.call && !!calendly;
  const showQuestion = c.buttons.question;
  const anyButton = showAccept || showCall || showQuestion;
  const subject = encodeURIComponent(`Proposal: ${project || "your project"}`);
  let n = 0;
  const num = () => String(++n).padStart(2, "0");

  return (
    <main id="main" className="pp">
      {preview && <p className="pp-banner label">Preview: switched off, only you can see this</p>}
      <header className="pp-top wrap">
        <p className="label">Proposal{client ? ` · for ${client}` : ""}</p>
        <h1>{project || "Your project"}</h1>
        <p className="pp-meta label">
          From {from}
          {c.validUntil && <> · valid until {fmt(c.validUntil)}</>}
        </p>
        {c.greeting && <p className="pp-greet">{c.greeting}</p>}
        {c.summary && <p className="pp-lede">{c.summary}</p>}
      </header>

      {c.problem && (
        <section className="wrap pp-sec" data-pp="situation">
          <p className="label c-signal">{num()} · The situation</p>
          <p className="pp-body">{c.problem}</p>
        </section>
      )}

      {c.scope.length > 0 && (
        <section className="wrap pp-sec" data-pp="scope">
          <p className="label c-signal">{num()} · What I will build</p>
          <ol className="pp-scope">
            {c.scope.map((s, i) => (
              <li key={i}>
                <span className="pp-n label">{String(i + 1).padStart(2, "0")}</span>
                <div>{s.title && <h2>{s.title}</h2>}{s.body && <p>{s.body}</p>}</div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {c.timeline.length > 0 && (
        <section className="wrap pp-sec" data-pp="timeline">
          <p className="label c-signal">{num()} · Timeline</p>
          <ul className="pp-time">
            {c.timeline.map((t, i) => <li key={i}><span className="label">{t.when}</span><span>{t.what}</span></li>)}
          </ul>
        </section>
      )}

      {hasPrice && (
        <section className="wrap pp-sec" data-pp="investment">
          <p className="label c-signal">{num()} · Investment</p>
          {c.price.amount && <p className="pp-amount">{c.price.amount}</p>}
          {c.price.note && <p className="pp-body">{c.price.note}</p>}
          {c.price.terms.length > 0 && <ul className="pp-list">{c.price.terms.map((t, i) => <li key={i}>{t}</li>)}</ul>}
        </section>
      )}

      {c.assumptions.length > 0 && (
        <section className="wrap pp-sec" data-pp="assumptions">
          <p className="label c-signal">{num()} · Assumptions</p>
          <ul className="pp-list">{c.assumptions.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </section>
      )}

      {anyButton && (
        <section className="wrap pp-sec pp-next" data-pp="next">
          <p className="label c-signal">Next step</p>
          {accepted ? (
            <div role="status">
              <h2>Thank you. I have been told.</h2>
              <p className="pp-body">I will reply within a day to confirm the start date.</p>
            </div>
          ) : (
            <>
              <h2>{showAccept ? "Happy with this?" : "Want to talk about it?"}</h2>
              {showAccept && <p className="pp-body">One click tells me you want to go ahead. Nothing is charged and nothing is signed yet.</p>}
            </>
          )}
          <div className="pp-actions">
            {showAccept && !accepted && (
              <button type="button" className="btn btn-signal" onClick={() => { setAccepted(true); send("accept"); }}>Yes, let’s go ahead</button>
            )}
            {showCall && (
              <a className="btn" href={calendly} target="_blank" rel="noopener noreferrer" onClick={() => send("call")}>Talk it through (30 min)</a>
            )}
            {showQuestion && (
              <a className="btn" href={`mailto:${email}?subject=${subject}`} onClick={() => send("question")}>I have a question</a>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
