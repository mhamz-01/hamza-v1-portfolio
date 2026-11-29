"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The real streak rule, as a toy week (demo data):
 * a week counts when every class that was actually held is attended or caught up on.
 * Cancelled classes leave the target; a missed class is saved by watching its recording in time.
 */
const START_CATCH_UP = 42;
const STREAK = 12;

export default function StreakDemo() {
  const [watched, setWatched] = useState(START_CATCH_UP); // Monday's recording, % watched
  const [wed, setWed] = useState(false);
  const [thu, setThu] = useState(false);
  const [fri, setFri] = useState<"open" | "attended" | "cancelled">("cancelled");
  const timer = useRef(0);

  useEffect(() => () => window.clearInterval(timer.current), []);

  const watch = () => {
    window.clearInterval(timer.current);
    timer.current = window.setInterval(() => {
      setWatched((w) => {
        if (w >= 100) { window.clearInterval(timer.current); return 100; }
        return Math.min(100, w + 4);
      });
    }, 40);
  };
  const reset = () => { window.clearInterval(timer.current); setWatched(START_CATCH_UP); setWed(false); setThu(false); setFri("cancelled"); };

  const caughtUp = watched >= 100;
  const days = [
    { d: "Mon", c: "Arabic Grammar", state: caughtUp ? "caught" : "catching" },
    { d: "Tue", c: "Tajweed", state: "present" },
    { d: "Wed", c: "Fiqh of Worship", state: wed ? "present" : "today" },
    { d: "Thu", c: "Seerah", state: thu ? "present" : "upcoming" },
    { d: "Fri", c: "Tafseer", state: fri === "cancelled" ? "cancelled" : fri === "attended" ? "present" : "upcoming" },
  ] as const;
  const held = days.filter((x) => x.state !== "cancelled");
  const done = held.filter((x) => x.state === "present" || x.state === "caught").length;
  const complete = done === held.length;
  const streak = STREAK + (complete ? 1 : 0);

  const status = complete
    ? { k: "is-done", t: `Week complete · streak ${streak} weeks`, s: "Every held class attended or caught up. The streak grows by one." }
    : !caughtUp
      ? { k: "is-risk", t: "Streak at risk", s: "Monday was missed. Watch its recording by 30 Nov and the week still counts." }
      : { k: "is-ok", t: "On track", s: `${done} of ${held.length} held classes done. Keep going to finish the week.` };

  return (
    <div className="sd" role="group" aria-label="Streak demo with made-up data">
      <div className="sd-head">
        <span className="sd-flame" aria-hidden="true">🔥</span>
        <div>
          <p className="sd-big" aria-live="polite">{streak} weeks streak</p>
          <p className="sd-sub">This week: {done} of {held.length} classes done{fri === "cancelled" ? " · Friday cancelled, not counted" : ""}</p>
        </div>
        <span className={`sd-pill ${status.k}`}>{status.t}</span>
      </div>

      <ol className="sd-week">
        {days.map((x) => (
          <li key={x.d} className={`sd-day is-${x.state}`}>
            <span className="sd-dot" style={x.d === "Mon" && !caughtUp ? ({ "--p": watched } as React.CSSProperties) : undefined}>
              {x.state === "present" || x.state === "caught" ? "✓" : x.d === "Mon" ? `${watched}%` : x.state === "cancelled" ? "–" : x.d[0]}
            </span>
            <strong>{x.state === "today" ? "Today" : x.d}</strong>
            <span>{x.c}</span>
            <em>{{ catching: "Catching up", caught: "Caught up", present: "Attended", today: "5:30 PM", upcoming: "Upcoming", cancelled: "Cancelled" }[x.state]}</em>
          </li>
        ))}
      </ol>

      <p className="sd-note" aria-live="polite"><b>{status.t}.</b> {status.s}</p>

      <div className="sd-actions">
        <div className="sd-group">
          <span className="label">As the student</span>
          <button type="button" className="btn" onClick={watch} disabled={caughtUp || watched > START_CATCH_UP}>{caughtUp ? "Monday caught up ✓" : "Watch Monday’s recording"}</button>
          <button type="button" className="btn btn-signal" onClick={() => setWed(true)} disabled={wed}>{wed ? "Present today ✓" : "Mark me present"}</button>
          <button type="button" className="btn" onClick={() => setThu(true)} disabled={thu}>{thu ? "Thursday attended ✓" : "Attend Thursday"}</button>
          {fri === "open" && <button type="button" className="btn" onClick={() => setFri("attended")}>Attend Friday</button>}
        </div>
        <div className="sd-group sd-admin">
          <span className="label">As the admin</span>
          <button type="button" className="btn" onClick={() => setFri((f) => (f === "cancelled" ? "open" : "cancelled"))}>
            {fri === "cancelled" ? "Restore Friday’s class" : "Cancel Friday’s class"}
          </button>
          <button type="button" className="sd-reset" onClick={reset}>Reset week</button>
        </div>
      </div>
    </div>
  );
}
