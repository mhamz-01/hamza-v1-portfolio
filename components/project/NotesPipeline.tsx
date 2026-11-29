"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Al-Mahdrah's lecture-notes pipeline, playable. A 60-minute lecture is split into 20-minute clips; the admin's
 * browser sends one request per clip, and progress is saved after each one. Mirrors the real behaviour:
 * - bad output (cut off, looping, too long) is never saved and is retried, up to 3 attempts, waiting 15/45/90 s;
 * - a busy 503 is retried the same way;
 * - closing the tab loses only the clip in flight, and Resume continues from the next unfinished clip;
 * - a daily quota error stops at once instead of burning retries.
 * Once every clip is saved, the notes are written from the transcript into a draft, and students see them only once they're published.
 */
type ClipState = "todo" | "run" | "retry" | "saved";
type Stage = "idle" | "run" | "closed" | "quota" | "compose" | "draft" | "published";
type Fault = "bad" | "busy" | null;

const CLIPS = 3;
const WAITS = [15, 45, 90];
const TICK = 700;

export default function NotesPipeline() {
  const [clips, setClips] = useState<{ s: ClipState; p: number; tries: number }[]>(() => fresh());
  const [stage, setStage] = useState<Stage>("idle");
  const [fault, setFault] = useState<Fault>(null);
  const [log, setLog] = useState<{ t: string; k: "ok" | "warn" | "stop" | "info" }[]>([]);
  const [requests, setRequests] = useState(0);
  const logRef = useRef<HTMLOListElement>(null);

  const say = (t: string, k: "ok" | "warn" | "stop" | "info" = "info") => setLog((l) => [...l, { t, k }].slice(-7));

  // One step of the pipeline
  useEffect(() => {
    if (stage !== "run" && stage !== "compose") return;
    const id = window.setTimeout(() => {
      if (stage === "compose") {
        setStage("draft");
        say("Notes written from the transcript. Saved as a draft. Students still see nothing new.", "ok");
        return;
      }
      const i = clips.findIndex((c) => c.s !== "saved");
      if (i === -1) {
        setStage("compose");
        say("All 3 clips transcribed. Writing structured notes…");
        return;
      }
      const c = clips[i];
      const next = clips.slice();
      if (c.s === "todo" || c.s === "retry") {
        next[i] = { ...c, s: "run", p: 0 };
        setRequests((n) => n + 1);
        if (c.s === "todo") say(`Clip ${i + 1} (${i * 20}–${i * 20 + 20} min) sent to Gemini`);
        else say(`Clip ${i + 1}: attempt ${c.tries + 1} of 3`);
      } else {
        const p = c.p + 34;
        if (p < 100) next[i] = { ...c, p };
        else if (fault && c.tries < 2) {
          next[i] = { s: "retry", p: 0, tries: c.tries + 1 };
          say(fault === "bad"
            ? `Clip ${i + 1}: answer cut off and looping. Discarded, not saved. Waiting ${WAITS[c.tries]} s.`
            : `Clip ${i + 1}: Gemini 503, “high demand”. Waiting ${WAITS[c.tries]} s.`, "warn");
          setFault(null);
        } else {
          next[i] = { s: "saved", p: 100, tries: c.tries };
          say(`Clip ${i + 1} saved to the database`, "ok");
        }
      }
      setClips(next);
    }, TICK);
    return () => window.clearTimeout(id);
  }, [stage, clips, fault]);

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [log]);

  const inFlight = clips.findIndex((c) => c.s === "run" || c.s === "retry");
  const saved = clips.filter((c) => c.s === "saved").length;

  const start = () => {
    if (stage === "idle") say("Length read in the admin’s browser: 60 min. 3 clips of 20 min.");
    else say(`Resume: ${saved} clip${saved === 1 ? "" : "s"} already saved, starting at clip ${saved + 1}.`, "ok");
    setStage("run");
  };
  const drop = (why: "closed" | "quota") => {
    setClips((cs) => cs.map((c) => (c.s === "run" || c.s === "retry" ? { s: "todo", p: 0, tries: 0 } : c)));
    setStage(why);
    setFault(null);
    say(why === "closed"
      ? saved === 0
        ? `Tab closed mid-clip. Only clip ${inFlight + 1}’s work in flight is lost.`
        : `Tab closed mid-clip. Clip ${inFlight + 1} is lost; the ${saved} saved ${saved === 1 ? "clip is" : "clips are"} safe.`
      : "Daily quota used up. Stopping now instead of retrying into a wall. Progress is saved.", "stop");
  };
  const reset = () => { setClips(fresh()); setStage("idle"); setFault(null); setLog([]); setRequests(0); };

  const running = stage === "run";
  const status =
    stage === "idle" ? "Not started" :
    stage === "run" ? (clips.some((c) => c.s === "retry") ? "Waiting to retry" : "Transcribing") :
    stage === "closed" ? "Paused · tab closed" :
    stage === "quota" ? "Stopped · daily quota" :
    stage === "compose" ? "Writing notes" :
    stage === "draft" ? "Draft ready for review" : "Published";

  return (
    <div className="np">
      <div className="np-head">
        <div>
          <p className="label">Lecture notes · admin</p>
          <p className="np-title">Tafsir · Lesson 14 <span>60 min · Urdu &amp; Arabic · no captions</span></p>
        </div>
        <span className={`np-status is-${stage}`} role="status">{status}</span>
      </div>

      <ol className="np-clips" aria-label="Clips">
        {clips.map((c, i) => (
          <li key={i} className={`np-clip is-${c.s}`}>
            <span className="np-bar"><i style={{ width: `${c.s === "saved" ? 100 : c.p}%` }} /></span>
            <span className="label">{i * 20}–{i * 20 + 20} min</span>
            <strong>{c.s === "saved" ? "Saved" : c.s === "run" ? "Transcribing" : c.s === "retry" ? `Retry ${c.tries + 1}/3` : "Waiting"}</strong>
          </li>
        ))}
        <li className={`np-clip np-notes is-${stage === "draft" || stage === "published" ? "saved" : stage === "compose" ? "run" : "todo"}`}>
          <span className="np-bar"><i style={{ width: stage === "draft" || stage === "published" ? "100%" : stage === "compose" ? "55%" : "0%" }} /></span>
          <span className="label">Notes</span>
          <strong>{stage === "published" ? "Published" : stage === "draft" ? "Draft" : stage === "compose" ? "Writing" : "Waiting"}</strong>
        </li>
      </ol>

      <div className="np-controls">
        {(stage === "idle" || stage === "closed" || stage === "quota") && (
          <button type="button" className="btn btn-signal" onClick={start}>{stage === "idle" ? "Generate notes" : `Resume from clip ${saved + 1}`}</button>
        )}
        {stage === "draft" && <button type="button" className="btn btn-signal" onClick={() => { setStage("published"); say("Published. Regenerating or editing later won’t touch this copy until it’s published again.", "ok"); }}>Review &amp; publish</button>}
        {running && (
          <>
            <span className="label np-break">Break it:</span>
            <button type="button" className="np-fault" onClick={() => setFault("bad")} disabled={!!fault}>Bad output</button>
            <button type="button" className="np-fault" onClick={() => setFault("busy")} disabled={!!fault}>Gemini 503</button>
            <button type="button" className="np-fault" onClick={() => drop("closed")}>Close the tab</button>
            <button type="button" className="np-fault is-stop" onClick={() => drop("quota")}>Daily quota</button>
          </>
        )}
        {(stage === "published" || log.length > 0) && <button type="button" className="np-reset" onClick={reset}>Reset</button>}
      </div>

      <ol className="np-log" ref={logRef} aria-live="polite" aria-label="Pipeline log">
        {log.length === 0 && <li className="is-info">Press Generate, then try to break it while it runs.</li>}
        {log.map((l, i) => <li key={i} className={`is-${l.k}`}>{l.t}</li>)}
      </ol>

      <p className="np-foot label"><span>Requests: {requests}</span><span>Saved clips are never redone</span></p>
    </div>
  );
}

function fresh() {
  return Array.from({ length: CLIPS }, () => ({ s: "todo" as ClipState, p: 0, tries: 0 }));
}
