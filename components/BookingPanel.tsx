"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/analytics";

type Props = { name: string; email: string | null; calendly: string; active: boolean; onClose: () => void };

const pad = (n: number) => String(n).padStart(2, "0");
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const timeLabel = (ms: number) => new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const dayLong = (ms: number) => new Date(ms).toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
const dayShort = (ms: number) => new Date(ms).toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" });

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
const ICON = {
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  video: "M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 16.5v-9ZM15 10l6-3v10l-6-3",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9Z",
  cal: "M5.5 5h13A2.5 2.5 0 0 1 21 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5ZM3 10h18M8 3v4M16 3v4",
};

/**
 * The booking screen: pick a day, pick a time, add your details, then confirm on Calendly. Times are shown in the
 * visitor's own time zone. Free times come from /api/booking/slots (read live from Calendly) and
 * the booking itself is made on Calendly's page, opened with everything filled in. Layout: a side panel saying what the call is, and the steps on the right.
 */
export default function BookingPanel({ name, email, calendly, active, onClose }: Props) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [slots, setSlots] = useState<number[]>([]);
  const [minutes, setMinutes] = useState(30);
  const [day, setDay] = useState<string | null>(null);
  const [month, setMonth] = useState<Date>(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [slot, setSlot] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false); // Calendly was opened for the visitor to confirm
  const mainRef = useRef<HTMLDivElement>(null);
  const timesRef = useRef<HTMLDivElement>(null);

  const tz = useMemo(() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "your time zone"; } catch { return "your time zone"; } }, []);
  const tzShort = tz.replace(/_/g, " ");

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/booking/slots", { cache: "no-store" });
      if (!r.ok) throw new Error();
      const j = (await r.json()) as { slots: number[]; minutes: number };
      setSlots(j.slots); setMinutes(j.minutes); setState("ready");
      if (j.slots.length) {
        const first = new Date(j.slots[0]);
        setMonth(new Date(first.getFullYear(), first.getMonth(), 1));
      }
    } catch { setState("error"); }
  }, []);

  // load when the panel first opens
  useEffect(() => { if (active && state === "loading") load(); }, [active, state, load]);

  // each new step starts at the top
  useEffect(() => { mainRef.current?.scrollTo({ top: 0 }); }, [slot, sent, state]);

  // slots grouped by the visitor's local date
  const byDay = useMemo(() => {
    const m = new Map<string, number[]>();
    for (const s of slots) { const k = key(new Date(s)); (m.get(k) ?? m.set(k, []).get(k)!).push(s); }
    return m;
  }, [slots]);

  const next = slots[0];
  const todayKey = key(new Date());

  // month grid, Monday first
  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const lead = (first.getDay() + 6) % 7;
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  }, [month]);
  const hasPrev = month > new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const lastSlot = slots.length ? new Date(slots[slots.length - 1]) : null;
  const hasNext = !!lastSlot && new Date(month.getFullYear(), month.getMonth() + 1, 1) <= lastSlot;

  const pickDay = (k: string) => {
    setDay(k); track("booking-day-picked");
    // on phones the times sit under the calendar: bring them into view
    window.setTimeout(() => { if (window.innerWidth <= 900) timesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
  };
  const pickSlot = (t: number) => { setSlot(t); track("booking-slot-picked"); };

  // the same Calendly event, opened on the chosen time with name and email already filled in
  const calendlyUrl = (ms: number | null) => {
    if (!calendly) return "";
    if (ms === null) return calendly;
    const base = calendly.replace(/\/$/, "");
    const iso = new Date(ms).toISOString().replace(/\.\d+Z$/, "Z");
    const q = new URLSearchParams({ name: form.name, email: form.email, month: key(new Date(ms)).slice(0, 7), date: key(new Date(ms)) });
    if (form.message) q.set("a1", form.message);
    return `${base}/${iso}?${q}`;
  };
  const mailto = email ? `mailto:${email}?subject=${encodeURIComponent(`Call with ${name}`)}` : undefined;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (slot === null) return;
    window.open(calendlyUrl(slot), "_blank", "noopener,noreferrer");
    setSent(true); track("booking-handoff");
  }

  const step = sent ? 3 : slot !== null ? 2 : 1;

  /* ---------- the right-hand content ---------- */
  let content: React.ReactNode;

  if (sent && slot !== null) {
    content = (
      <div className="bk-center bk-done" role="status">
        <h3 className="bk-h">One last step on Calendly.</h3>
        <p className="bk-p">Your time and details are filled in on the Calendly tab. <b>You’re booked once you confirm there.</b></p>
        <div className="bk-actions">
          <a className="btn btn-signal" href={calendlyUrl(slot)} target="_blank" rel="noopener noreferrer">Open Calendly again ↗</a>
          <button type="button" className="btn" onClick={() => setSent(false)}>← Back</button>
          <button type="button" className="btn" onClick={onClose}>Close</button>
        </div>
      </div>
    );
  } else if (state === "loading") {
    content = (
      <div className="bk-pick" aria-busy="true" aria-label="Loading open times">
        <div className="bk-skel bk-skel-cal" /><div className="bk-skel bk-skel-times" />
      </div>
    );
  } else if (state === "error" || slots.length === 0) {
    content = (
      <div className="bk-center">
        <h3 className="bk-h">{state === "error" ? "Booking isn’t available right now." : "No open times at the moment."}</h3>
        <p className="bk-p">You can use my Calendly page{mailto ? <>, or <a href={mailto}>send an email</a></> : ""}.</p>
        {calendly && <a className="btn btn-signal" href={calendlyUrl(null)} target="_blank" rel="noopener noreferrer">Open the Calendly page ↗</a>}
      </div>
    );
  } else if (slot !== null) {
    content = (
      <form className="bk-form" onSubmit={submit}>
        <button type="button" className="bk-back" onClick={() => setSlot(null)}>← Change time</button>
        <h3 className="bk-h">Almost done</h3>
        <label className="bk-field"><span>Your name</span>
          <input required minLength={2} maxLength={120} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label className="bk-field"><span>Email</span>
          <input required type="email" maxLength={200} autoComplete="email" inputMode="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="bk-field"><span>What would you like to talk about? <i>(optional)</i></span>
          <textarea rows={4} maxLength={1500} placeholder="A line or two about your project helps me prepare." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
        <div className="bk-submit-bar">
          <button type="submit" className="btn btn-signal bk-wide">Continue to Calendly ↗</button>
          <p className="bk-fine">Your details are used only to arrange this call.</p>
        </div>
      </form>
    );
  } else {
    const times = day ? byDay.get(day) ?? [] : [];
    const groups: [string, number[]][] = [
      ["Morning", times.filter((t) => new Date(t).getHours() < 12)],
      ["Afternoon", times.filter((t) => { const h = new Date(t).getHours(); return h >= 12 && h < 17; })],
      ["Evening", times.filter((t) => new Date(t).getHours() >= 17)],
    ];
    content = (
      <div className="bk-pick">
        <button type="button" className="bk-quick" onClick={() => { setDay(key(new Date(next))); pickSlot(next); }}>
          <span className="label">Next available</span>
          <b>{dayShort(next)} · {timeLabel(next)}</b>
          <span aria-hidden="true">→</span>
        </button>

        <div className="bk-cal">
          <div className="bk-cal-head">
            <button type="button" aria-label="Previous month" disabled={!hasPrev} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>‹</button>
            <b>{MONTHS[month.getMonth()]} {month.getFullYear()}</b>
            <button type="button" aria-label="Next month" disabled={!hasNext} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>›</button>
          </div>
          <div className="bk-grid" role="grid" aria-label="Choose a day">
            {DOW.map((d) => <span key={d} className="bk-dow">{d}</span>)}
            {cells.map((d, i) => {
              if (!d) return <span key={`e${i}`} />;
              const k = key(d), free = byDay.has(k);
              return (
                <button key={k} type="button" disabled={!free}
                  className={`bk-day${free ? " is-free" : ""}${day === k ? " is-on" : ""}${k === todayKey ? " is-today" : ""}`}
                  aria-pressed={day === k}
                  aria-label={d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" }) + (free ? "" : ", no times")}
                  onClick={() => pickDay(k)}>{d.getDate()}</button>
              );
            })}
          </div>
        </div>

        <div className="bk-times" ref={timesRef}>
          {!day ? (
            <div className="bk-hint"><Icon d={ICON.cal} /><p>Pick a highlighted day to see the open times.</p></div>
          ) : (
            <>
              <p className="bk-times-title">{dayLong(times[0])}</p>
              {groups.filter(([, t]) => t.length).map(([label, t]) => (
                <div key={label} className="bk-group">
                  <p className="label">{label}</p>
                  <ul>{t.map((x) => <li key={x}><button type="button" onClick={() => pickSlot(x)}>{timeLabel(x)}</button></li>)}</ul>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    );
  }

  const stepNames = ["Date & time", "Your details", "Confirm"];

  return (
    <div className="bk">
      <aside className="bk-side">
        <div className="bk-host">
          <span className="bk-avatar" aria-hidden="true">{name.slice(0, 1)}</span>
          <div>
            <p className="bk-host-name">{name}</p>
            <p className="label">Full-stack engineer</p>
          </div>
        </div>
        <h2 id="book-title" className="bk-title">Book a call</h2>
        <ul className="bk-meta">
          <li><Icon d={ICON.clock} />{minutes} minutes</li>
          <li><Icon d={ICON.video} />Video call</li>
          <li className="bk-tz"><Icon d={ICON.globe} />{tzShort}</li>
        </ul>
        <p className="bk-about">A short intro call. Tell me what you want to build and we will work out the next step.</p>
        {slot !== null && (
          <div className="bk-chosen" aria-live="polite">
            <span className="label">Your time</span>
            <b>{dayShort(slot)}</b>
            <span>{timeLabel(slot)} – {timeLabel(slot + minutes * 60_000)}</span>
          </div>
        )}
        <ol className="bk-steps" aria-label="Progress">
          {stepNames.map((s, i) => (
            <li key={s} className={i + 1 === step ? "is-now" : i + 1 < step ? "is-past" : ""} aria-current={i + 1 === step ? "step" : undefined}><span>{i + 1 < step ? "✓" : i + 1}</span>{s}</li>
          ))}
        </ol>
      </aside>

      <div className="bk-main" ref={mainRef}>{content}</div>
    </div>
  );
}
