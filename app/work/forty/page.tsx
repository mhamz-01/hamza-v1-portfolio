import type { Metadata } from "next";
import { ProjectCrumb, ProjectEnd } from "@/components/project/ProjectEnd";
import { products, projectHref, type Phase } from "@/content/site";
import { projectGraph, toJsonLd } from "@/lib/structured-data";

const p = products.find((x) => x.slug === "forty")!;
const f = p.featured!;

export const metadata: Metadata = {
  title: `${p.name}: ${f.tagline.replace(/\.$/, "")}`,
  description: `${p.summary} Built with ${p.stack.join(", ")}.`,
  alternates: { canonical: projectHref(p.slug) },
  openGraph: { title: `${p.name}, a mobile app by Muhammad Hamza`, description: p.summary, images: [{ url: "/work/covers/forty.webp", width: 780, height: 1688, alt: f.intro!.alt }] },
};

const phaseLabel: Record<Phase, string> = { discover: "Discover", design: "Design", build: "Build", ship: "Ship" };
const S = "/work/forty/";

// The landscape, far to near: each layer of the plan is a place you can see
const layers = [
  { k: "Purpose", place: "the north star", v: "It sets the direction. You never arrive.", c: "#ECF1EF" },
  { k: "10-year vision", place: "a building on the horizon", v: "2035 is a place. Its windows light up as you get closer.", c: "#F5C88E" },
  { k: "This year", place: "a mountain pass", v: "The outcome you cross by the end of the year.", c: "#8FE6CD" },
  { k: "This quarter", place: "the hill in front of you", v: "One focus for thirteen weeks. One of forty.", c: "#F0A458" },
  { k: "Today", place: "one stone on the path", v: "One to three steps. Each finished step lays a stone under your feet.", c: "#5ED1B0" },
];

// The 15 screens, in the three groups from the write-up
const groups: { k: string; line: string; shots: { src: string; t: string; d: string; alt: string }[] }[] = [
  {
    k: "Onboarding", line: "Five minutes from the promise to your own landscape.",
    shots: [
      { src: "welcome", t: "Welcome", d: "The promise in one line", alt: "Forty welcome screen: the ring logo, Ten years. Forty quarters. One step today, and Purpose first, 3 steps a day, No streaks to break" },
      { src: "setup", t: "Setup", d: "Six questions, from purpose to a letter from 2035", alt: "Setup question one of six: What is your purpose?" },
      { src: "reminders", t: "Reminders", d: "One in the morning, one in the evening", alt: "Two quiet reminders: start your day after Fajr and plan tomorrow at 9 pm, with no streak alarms" },
      { src: "ready", t: "Your landscape", d: "What each layer means", alt: "This is your landscape: the purpose star, the 2035 building, the year pass, the quarter hill and today's stone, each labelled" },
    ],
  },
  {
    k: "The daily loop", line: "Plan in the evening, act in the morning, come back after a miss.",
    shots: [
      { src: "main", t: "Today", d: "The landscape and at most three steps", alt: "Today: the landscape with progress for the quarter hill, the year pass and 2035, and today's stones below" },
      { src: "addtask", t: "Add a step", d: "A day, a layer, and a when/where cue", alt: "New step sheet: today or tomorrow, which layer it moves forward, and when and where" },
      { src: "complete", t: "Stone laid", d: "The completion moment", alt: "One stone laid: the figure on the path, progress chips for the quarter, year and 2035, and an optional lesson" },
      { src: "plantomorrow", t: "Plan tomorrow", d: "Carry over or let go", alt: "Plan tomorrow: an unfinished step to move or let go, three empty slots for Thursday, and suggestions from the quarter focus" },
      { src: "missed", t: "Comeback", d: "A 15-minute small version after a miss", alt: "Yesterday slipped. Today counts: a dashed gap on the timeline, a note from you in 2035, and a 15-minute small version of the step" },
    ],
  },
  {
    k: "Path, reviews and trail", line: "Look up at where you’re going, and back at how far you’ve come.",
    shots: [
      { src: "path", t: "Path", d: "Far to near, purpose down to this week", alt: "Path: the purpose, the 2035 building, the year pass and the quarter hill stacked far to near, with weekly and quarterly reviews" },
      { src: "futureday", t: "A day in 2035", d: "A scene that fills in as you imagine it", alt: "A day in 2035: an empty room waiting for detail, and four prompts for where, who, what and how it feels" },
      { src: "weeklyreview", t: "Weekly review", d: "What moved, what mattered", alt: "Weekly review: 11 steps across 5 days and which step mattered most" },
      { src: "review", t: "Quarterly review", d: "Close the quarter, open the next hill", alt: "Quarterly review: a letter from you in 2035, 38 steps and 9 lessons this quarter, and what you learned" },
      { src: "evidence", t: "Trail", d: "Every step, kept for good", alt: "Trail: 214 stones laid in 30 weeks along a winding path seen from above, with gaps stepped over" },
      { src: "settings", t: "Me", d: "Reminders, motion, data and backup", alt: "Me: reminders, your why, motion set to full or calm, and three daily steps" },
    ],
  },
];

const decisions = [
  { k: "A landscape engine, ported from the prototype", problem: "The design lived in an HTML prototype: stones on a curve, a figure, 23 windows lighting in order.", answer: "The geometry went into pure TypeScript: stones along a cubic Bézier that shrink with distance, the figure on the newest stone, windows lit in a fixed rank. A scaled canvas keeps the 390-point composition identical on every phone." },
  { k: "Encrypted at rest, keys in hardware", problem: "A vision, a letter to yourself and a daily log are personal.", answer: "The whole state is encrypted with ChaCha20-Poly1305 and a fresh nonce on every write. The 256-bit key lives in the Keychain or Keystore, and storage only ever holds ciphertext." },
  { k: "A backend that can’t read your data", problem: "Backup across devices usually means trusting a server with everything.", answer: "The server stores one opaque blob per account, bound to the account and version. It can’t read, swap or reset it. A new device needs the recovery key as well as the password." },
  { k: "Two devices always agree", problem: "Edits on two phones can collide.", answer: "Every write names the version it builds on; a stale write gets 409, then the phone pulls, merges and retries. The merge is commutative and idempotent: a finished step beats a dropped one, vision history is never lost." },
  { k: "Rules that a UI bug can’t break", problem: "A cap of three steps, permanent evidence and kept vision history are the product.", answer: "They are enforced in the store, not the screens, and checked by tests. Data read from disk or the network is validated by a strict Zod schema; tampered data is set aside, not trusted." },
];

const rules = [
  { r: "At most 3 steps a day; a full day sends new steps to tomorrow", w: "stepsSlice" },
  { r: "Only one active year and one active quarter", w: "reviewsSlice.closeQuarter" },
  { r: "No streaks, no red failure states", w: "Missed days render as dashed gaps" },
  { r: "Completing a step visibly moves you", w: "Stone drop, figure glide, window lighting" },
  { r: "Old versions of the vision are kept", w: "Append-only visionHistory" },
  { r: "Evidence is permanent", w: "Finished steps can’t be moved or dropped" },
];

const layout = `client/src/
├── app/        routes only
├── features/   today, path, trail, steps, reviews…
├── components/ Stone, Figure, Windows, Stars…
├── store/      Zustand slices, encrypted persistence, sync
├── services/   notifications, haptics, CSV, API
├── domain/     pure rules: dates, quarters, limits, geometry
└── theme/      colour, type, spacing, motion tokens`;

export default function FortyPage() {
  return (
    <main id="main" className="pj ef-page fy-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(projectGraph(p.slug)) }} />

      {/* HERO: the name, the promise, three phones from the app */}
      <section className="ef-hero" aria-labelledby="fy-title">
        <div className="wrap">
          <ProjectCrumb slug={p.slug} />
          <p className="label ef-meta">
            <span className="c-signal">{p.kind} · case study</span>
            <span className="users"><span className="dot" aria-hidden="true" />{p.users}</span>
          </p>
          <h1 id="fy-title" className="ef-name">{p.name}</h1>
          <p className="ef-tag">{f.tagline}</p>
          <div className="pj-actions">
            <a className="btn btn-signal" href="#fy-screens">See the screens</a>
            <a className="btn" href="#fy-build">How it’s built</a>
          </div>
        </div>
        <div className="gp-phones fy-hero-phones">
          <figure className="gp-phone" data-speed={-0.05}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${S}path.webp`} alt="Forty Path screen: purpose, 2035, the year and the quarter stacked far to near" width={780} height={1688} />
          </figure>
          <figure className="gp-phone" data-speed={0.05}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${S}main.webp`} alt="Forty Today screen: the landscape and today's stones" width={780} height={1688} />
          </figure>
          <figure className="gp-phone" data-speed={-0.03}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${S}evidence.webp`} alt="Forty Trail screen: 214 stones laid in 30 weeks along a winding path" width={780} height={1688} />
          </figure>
        </div>
      </section>

      {/* BRIEF */}
      <section className="wrap ef-brief" aria-label="Project brief">
        <dl>
          <div data-reveal><dt className="label">Built for</dt><dd>{f.audience}</dd></div>
          <div data-reveal data-delay={0.06}><dt className="label">What it is</dt><dd>{p.summary}</dd></div>
          <div data-reveal data-delay={0.12}><dt className="label">Stack</dt><dd>{p.stack.join(" · ")}</dd></div>
          <div data-reveal data-delay={0.18}>
            <dt className="label">My part</dt>
            <dd><ul className="ef-phases">{p.phases.map((ph) => <li key={ph} className={`c-${ph}`}><span className="sq" aria-hidden="true" />{phaseLabel[ph]}</li>)}</ul></dd>
          </div>
        </dl>
      </section>

      {/* PROBLEM + IDEA: two traps, then the plan as a landscape, far to near */}
      <section className="wrap fy-idea" aria-labelledby="fy-problem">
        <div>
          <p className="label c-signal">The problem</p>
          <h2 id="fy-problem" className="ef-h2">Inspired, or busy. Rarely both.</h2>
          <p className="ef-lead">{f.pain}</p>
          <p className="ef-answer">Forty links every daily step to a layer of the long-term plan, and shows the whole plan as one picture.</p>
        </div>
        <figure className="fy-layers" data-reveal aria-labelledby="fy-layers-cap">
          <figcaption id="fy-layers-cap" className="label">The plan, far to near</figcaption>
          <ol>
            {layers.map((l) => (
              <li key={l.k} style={{ "--c": l.c } as React.CSSProperties}>
                <span className="fy-mark" aria-hidden="true" />
                <div>
                  <p className="fy-k">{l.k} <span>is {l.place}</span></p>
                  <p className="fy-v">{l.v}</p>
                </div>
              </li>
            ))}
          </ol>
        </figure>
      </section>

      {/* THE APPROACH: as tickets moving to Done (same board as the other case studies) */}
      <section className="wrap ef-approach" aria-labelledby="fy-approach-title">
        <p className="label">The approach</p>
        <h2 id="fy-approach-title" className="ef-h2">Built to bring you back, not to punish you</h2>
        <div className="ef-lanes">
          <div className="ef-lane-heads" aria-hidden="true">
            <span className="label">To do</span><span className="label">Doing</span><span className="label">Done</span>
          </div>
          <ol>
            {f.approach.map((a, i) => (
              <li key={a.k} className="ef-row">
                <article className="ef-ticket" data-state="done">
                  <div className="ef-card">
                    <p className="ef-ticket-top label">
                      <span>FY-{String(i + 1).padStart(2, "0")}</span>
                      <span className="ef-status">Done</span>
                    </p>
                    <h3>{a.k}</h3>
                    <p>{a.v}</p>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* SCREENS: all fifteen, in three rows you can scroll sideways */}
      <section className="fy-screens" id="fy-screens" aria-labelledby="fy-screens-title">
        <div className="wrap">
          <p className="label">The screens</p>
          <h2 id="fy-screens-title" className="ef-h2">Fifteen screens, rebuilt natively</h2>
          <p className="pj-lead">Designed first as an HTML prototype, then rebuilt screen by screen in React Native, down to the stone paths, the window-lighting order and the animation timings.</p>
        </div>
        {groups.map((g) => (
          <div key={g.k} className="fy-group">
            <div className="wrap fy-group-head">
              <h3>{g.k}</h3>
              <p>{g.line}</p>
            </div>
            <ul className="fy-strip" aria-label={g.k}>
              {g.shots.map((s) => (
                <li key={s.src}>
                  <figure className="gp-phone">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`${S}${s.src}.webp`} alt={s.alt} width={780} height={1688} loading="lazy" decoding="async" />
                    <figcaption><strong>{s.t}</strong><span>{s.d}</span></figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* INSIDE + BUILT */}
      <section className="wrap ef-inside" id="fy-build" aria-label="Features and architecture">
        <div>
          <p className="label">What’s inside</p>
          <h2 className="ef-h2 ef-h2-sm">Small on purpose</h2>
          <ul className="ef-checks">
            {f.features.map((x) => <li key={x}><span className="ef-box" aria-hidden="true" />{x}</li>)}
          </ul>
        </div>
        <figure className="arch" data-reveal aria-labelledby="fy-arch">
          <figcaption id="fy-arch" className="label">How it’s built</figcaption>
          <ol className="arch-flow">
            {f.architecture.map((a, i) => (
              <li key={a.layer} className={`arch-node c-${(["discover", "build", "ship"] as const)[i % 3]}`}>
                <span className="label">{a.layer}</span>
                <strong>{a.tech}</strong>
                <span className="arch-role">{a.role}</span>
              </li>
            ))}
          </ol>
          <p className="arch-rt"><span className="dot dot-live" aria-hidden="true" />{f.realtime}</p>
          <pre className="pj-code ef-chain" data-file="Dependencies point one way: app → features → store → domain"><code>{layout}</code></pre>
        </figure>
      </section>

      {/* DECISIONS */}
      <section className="wrap ef-decisions" aria-labelledby="fy-decisions-title">
        <p className="label">Engineering decisions</p>
        <h2 id="fy-decisions-title" className="ef-h2">The hard parts, and the call on each</h2>
        <ol className="ef-dec">
          {decisions.map((d, i) => (
            <li key={d.k} data-reveal data-delay={i * 0.05}>
              <span className="label ef-dec-n">{String(i + 1).padStart(2, "0")}</span>
              <h3>{d.k}</h3>
              <p className="ef-dec-p"><span className="label">Problem</span>{d.problem}</p>
              <p className="ef-dec-a"><span className="label c-signal">Decision</span>{d.answer}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* RULES: the product, enforced in code */}
      <section className="wrap fy-rules-sec" aria-labelledby="fy-rules-title">
        <p className="label">Product rules</p>
        <h2 id="fy-rules-title" className="ef-h2">The product is its rules, so the code enforces them</h2>
        <table className="fy-rules">
          <thead><tr><th scope="col" className="label">Rule</th><th scope="col" className="label">Where it’s enforced</th></tr></thead>
          <tbody>{rules.map((r) => <tr key={r.r}><td>{r.r}</td><td><code>{r.w}</code></td></tr>)}</tbody>
        </table>
        <p className="fy-tests">85 client tests (Jest + jest-expo) cover dates across daylight-saving changes, quarter arithmetic, the planning limits, landscape geometry, encryption (round trip, unique nonces, tamper rejection) and a full sync round trip. Type-check and lint pass with zero issues.</p>
      </section>

      {/* STATUS */}
      <section className="wrap am-status" aria-labelledby="fy-status-title">
        <p className="label">Where it is now</p>
        <h2 id="fy-status-title" className="ef-h2">Built, and getting ready to launch</h2>
        <ol className="am-versions">
          <li className="is-done" data-reveal><span className="label">Done</span><strong>The app, 15 screens</strong><span>Runs in Expo Go, with encrypted local storage done and tested.</span></li>
          <li className="is-done" data-reveal data-delay={0.06}><span className="label">Built</span><strong>Encrypted sync and the backend</strong><span>Express and Supabase, tested against fakes. Device testing and a live Supabase project come next.</span></li>
          <li className="is-now" data-reveal data-delay={0.12}><span className="label">Next</span><strong>Deploy and launch</strong><span>AWS Lambda and API Gateway through SAM, deployed from GitHub Actions, then the stores.</span></li>
        </ol>
      </section>

      <ProjectEnd slug={p.slug} />
    </main>
  );
}
