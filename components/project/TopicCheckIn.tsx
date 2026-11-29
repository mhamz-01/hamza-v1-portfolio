"use client";

import { useState } from "react";

/**
 * GuidedPathway's self check-in, playable. The manager schedules a class with a secret topic; a volunteer
 * proves they were there by typing it back while marking is open. Mirrors the real rules:
 * the topic is compared on the server after trimming, lower-casing and collapsing spaces, marking opens when
 * the class starts and closes at midnight (Pakistan time), and a wrong answer saves nothing.
 */
const TOPIC = "Umar (RA) accepting Islam";
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

type When = "before" | "open" | "closed";
const WHEN: { id: When; label: string; clock: string }[] = [
  { id: "before", label: "Before class", clock: "Fri 7:30 PM" },
  { id: "open", label: "During class", clock: "Fri 8:40 PM" },
  { id: "closed", label: "After midnight", clock: "Sat 12:10 AM" },
];

// Earlier weeks of the grid stay fixed; the last column is this class
const ROWS = [
  { name: "Ahmed Raza", past: [1, 1, 0] },
  { name: "Bilal Khan", past: [0, 1, 1] },
  { name: "You", past: [1, 0, 1], me: true },
];

export default function TopicCheckIn() {
  const [when, setWhen] = useState<When>("open");
  const [value, setValue] = useState("");
  const [peek, setPeek] = useState(false);
  const [present, setPresent] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [tries, setTries] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (when !== "open" || present) return;
    if (!value.trim()) return;
    setTries((n) => n + 1);
    if (norm(value) === norm(TOPIC)) {
      setPresent(true);
      setMsg({ ok: true, t: "You are marked present. JazakAllahu khayran." });
    } else {
      setMsg({ ok: false, t: "That doesn’t match this class’s topic. Try again." });
    }
  };

  const reset = () => { setValue(""); setPresent(false); setMsg(null); setTries(0); setWhen("open"); setPeek(false); };

  return (
    <div className="tc">
      <div className="tc-when" role="radiogroup" aria-label="Time of the check-in">
        {WHEN.map((w) => (
          <button key={w.id} type="button" role="radio" aria-checked={when === w.id} className={when === w.id ? "on" : ""} onClick={() => { setWhen(w.id); setMsg(null); }}>
            <span className="label">{w.clock}</span>{w.label}
          </button>
        ))}
      </div>

      <div className="tc-panes">
        {/* MANAGER: schedules the class; the topic never leaves the server for volunteers */}
        <section className="tc-pane tc-manager" aria-label="Manager portal">
          <p className="label tc-who"><span className="tc-badge">Manager</span>Seerah · Fri 27 Nov, 8:00 PM</p>
          <div className="tc-topic">
            <span className="label">Topic · hidden from volunteers</span>
            <strong className={peek ? "" : "is-hidden"} aria-live="polite">{peek ? TOPIC : "••••• ••••• ••••• •••••"}</strong>
            <button type="button" className="tc-peek" onClick={() => setPeek((p) => !p)} aria-pressed={peek}>{peek ? "Hide" : "Peek"}</button>
          </div>
          <table className="tc-grid">
            <caption className="label">Attendance · November</caption>
            <thead><tr><th scope="col">Volunteer</th><th scope="col">6</th><th scope="col">13</th><th scope="col">20</th><th scope="col">27</th></tr></thead>
            <tbody>
              {ROWS.map((r) => {
                const now = r.me ? (present ? 1 : when === "closed" ? 0 : -1) : when === "before" ? -1 : 1;
                return (
                  <tr key={r.name} className={r.me ? "is-me" : ""}>
                    <th scope="row">{r.name}</th>
                    {r.past.map((v, k) => <td key={k}><span className={`tc-cell ${v ? "y" : "n"}`}>{v ? "✓" : "✕"}</span></td>)}
                    <td><span className={`tc-cell ${now === 1 ? "y" : now === 0 ? "n" : "o"}${r.me ? " is-live" : ""}`}>{now === 1 ? "✓" : now === 0 ? "✕" : "·"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <span className="tc-wire" data-state={present ? "ok" : msg && !msg.ok ? "no" : "idle"} aria-hidden="true">
          <i /><b>{present ? "saved" : msg && !msg.ok ? "nothing saved" : "server checks"}</b>
        </span>

        {/* VOLUNTEER: types the topic back */}
        <section className="tc-pane tc-vol" aria-label="Volunteer portal">
          <p className="label tc-who"><span className="tc-badge is-vol">Volunteer</span>Attendance · Seerah halaqah</p>
          {when === "before" ? (
            <div className="tc-state"><strong>Marking opens at 8:00 PM</strong><span>Come back when class starts.</span></div>
          ) : present ? (
            <div className="tc-state is-ok"><span className="tc-tick" aria-hidden="true">✓</span><strong>You are marked for Nov 27</strong><span>Streak: 2 weeks</span></div>
          ) : when === "closed" ? (
            <div className="tc-state is-no"><strong>Marking closed at midnight</strong><span>This class now counts as missed.</span></div>
          ) : (
            <form className="tc-form" onSubmit={submit}>
              <label htmlFor="tc-in">What was today’s topic?</label>
              <input id="tc-in" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Type what the class was about" autoComplete="off" />
              <button type="submit" className="btn btn-signal">Mark me present</button>
              <p className="tc-hint">Hint: it’s about the second caliph. Spacing and capitals don’t matter. {tries > 1 && <button type="button" className="tc-link" onClick={() => setValue(TOPIC)}>Fill it in</button>}</p>
            </form>
          )}
          <p className={`tc-msg${msg ? (msg.ok ? " is-ok" : " is-no") : ""}`} role="status">{msg?.t ?? ""}</p>
        </section>
      </div>

      <p className="tc-foot label">
        <span>The answer is checked on the server and never sent to volunteer accounts.</span>
        <button type="button" className="tc-reset" onClick={reset}>Reset</button>
      </p>
    </div>
  );
}
