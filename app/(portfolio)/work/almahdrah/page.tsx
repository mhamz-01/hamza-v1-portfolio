import type { Metadata } from "next";
import BrowserShots from "@/components/BrowserShots";
import SystemStack from "@/components/SystemStack";
import StreakDemo from "@/components/project/StreakDemo";
import { ProjectCrumb, ProjectEnd } from "@/components/project/ProjectEnd";
import { products, projectHref, type Phase } from "@/content/site";
import { projectGraph, toJsonLd } from "@/lib/structured-data";

const p = products.find((x) => x.slug === "almahdrah")!;
const f = p.featured!;
const S = "/work/almahdrah/";

export const metadata: Metadata = {
  title: `${p.name}: a full-stack learning platform for an online Islamic academy`,
  description: `${p.summary} Built with ${p.stack.join(", ")}.`,
  alternates: { canonical: projectHref(p.slug) },
  openGraph: { title: `${p.name}, a product by Muhammad Hamza`, description: p.summary, images: [{ url: `${S}s-home-dark.webp`, width: 1728, height: 1080, alt: f.system![2].alt }] },
};

const phaseLabel: Record<Phase, string> = { discover: "Discover", design: "Design", build: "Build", ship: "Ship" };

// How the academy ran before: scattered across tools nobody owned
const before = ["Chat groups for notices", "Forms for sign-ups", "Spreadsheets for students", "Links sent one by one", "Attendance from memory", "Reminders by hand"];

// The two portals, with the demo account's screens in both themes
const themed = (key: string, label: string, alt: string) => ({ label, src: `${S}${key}-light.webp`, srcDark: `${S}${key}-dark.webp`, w: 1728, h: 1080, alt });
const studentShots = [
  themed("s-home", "Home", "Student home: a 12-week streak at risk, Mark me present for today's class, this week as a row of stops, the lesson to continue and the next badge"),
  themed("s-attendance", "Attendance", "Student attendance: this week in progress with Monday catching up at 42% and Friday cancelled, last week a full week of five"),
  themed("s-player", "Lesson", "Course player: a Tajweed lesson playing with lecture notes under the video and the lesson list beside it"),
  themed("s-plan", "Plan", "Weekly plan: tasks placed on the days of the week, Monday to Sunday"),
  themed("s-tasks", "Tasks", "Tasks from teachers: five to do, grouped into later this week and coming up"),
  themed("s-notifications", "Alerts", "Notifications: streak at risk, new class uploaded, notes from the teacher, new lecture notes and a cancelled class"),
];
const adminShots = [
  themed("a-dashboard", "Dashboard", "Admin dashboard: today's class with a Cancel today's class button, the week's classes, the streak target, and the leads table"),
  themed("a-students", "Students", "Admin students: each student's streak, this week, catch-up progress and last missed class, with one student's week-by-week record"),
  themed("a-schedule", "Schedule", "Admin schedule: this week's classes with attendance counts, linked recordings and cancel buttons, and the weekly timetable"),
  themed("a-tasks", "Tasks", "Admin tasks: assignments by subject with due dates and attachments"),
  themed("a-notes", "Notes", "Admin lecture notes: each lesson's notes as published, draft or edits pending"),
  themed("a-quotes", "Quotes", "Admin quotes: the passages shown on the public Wall of Quotes, published or draft"),
];

const portals = [
  {
    id: "student",
    name: "Student portal",
    login: { src: `${S}s-login-light.webp`, alt: "Student sign-in: Your seat in the majlis, with this week's attendance tracker" },
    shots: studentShots,
    url: "https://www.almahdrah.com/student",
    items: [
      { t: "Attendance", s: "Mark present in one tap; fix a forgotten day" },
      { t: "Weekly streak", s: "Badges at 4, 8, 12 and 26 weeks" },
      { t: "Catch-up", s: "Missed classes, with the recording and a deadline" },
      { t: "Courses", s: "YouTube lessons, progress saved, AI notes under each video" },
      { t: "Tasks & kanban", s: "From the teacher or your own, with dates, notes and files" },
      { t: "Email reminders", s: "Weekly progress and a morning plan, your choice" },
    ],
  },
  {
    id: "admin",
    name: "Admin portal",
    login: { src: `${S}a-login-light.webp`, alt: "Admin sign-in: staff only, a separate login from the student portal" },
    shots: adminShots,
    url: "https://www.almahdrah.com/admin",
    items: [
      { t: "Leads & reviews", s: "Every booking from the site; reviews approved before they show" },
      { t: "Students", s: "Accounts, access requests, private notes, streaks and badges" },
      { t: "Schedule", s: "Cancel a single date, email students, link recordings by hand" },
      { t: "Tasks", s: "Assign work by subject, with files" },
      { t: "Lecture notes", s: "One click: AI drafts them from the video; review, then publish" },
      { t: "Quotes", s: "The Wall of Quotes, with AI translation and topic suggestions" },
    ],
  },
];

/** One academy, three surfaces, linked: the site brings students in, the portals keep them coming back. */
export default function AlMahdrahPage() {
  return (
    <main id="main" className="pj am-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(projectGraph(p.slug)) }} />

      {/* HERO: the whole system, which fans apart as you scroll */}
      <section className="ef-hero" aria-labelledby="am-title">
        <div className="wrap">
          <ProjectCrumb slug={p.slug} />
          <p className="label ef-meta">
            <span className="c-discover">Product · case study</span>
            <span className="users"><span className="dot dot-live" aria-hidden="true" />{p.users}</span>
            <span>Sole full-stack developer · Jul 2026 – now</span>
          </p>
          <h1 id="am-title" className="ef-name am-name">{p.name}</h1>
          <p className="ef-tag">{f.tagline}</p>
          <div className="pj-actions">
            {p.url && <a className="btn btn-signal" href={p.url} rel="noopener">Visit {p.url.replace(/^https?:\/\/(www\.)?/, "")} ↗</a>}
            <a className="btn" href="#am-portals">See inside the portals</a>
          </div>
        </div>
        <div className="wrap">
          <figure className="am-hero-stage" aria-label="The public site, the admin portal and the student portal, stacked: one system">
            <span className="am-glow" aria-hidden="true" />
            <SystemStack layers={f.system!} fan eager />
            <div className="am-float am-float-remind" data-speed="0.16" aria-hidden="true">
              <span className="am-float-k">Email · 11:02 PM</span>
              <strong>Catch up on Arabic Grammar to keep your streak</strong>
              <span>The recording is ready. Watch it by 30 Nov.</span>
            </div>
            <div className="am-float am-float-admin" data-speed="0.08" aria-hidden="true">
              <span className="am-float-k">Admin · just now</span>
              <strong className="am-float-sm">Aisha marked present</strong>
              <span>Fiqh of Worship · 10 of 11 here</span>
            </div>
          </figure>
          <p className="label am-mock-note">Screens from a demo account with made-up students. Real students’ data stays in the portal.</p>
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

      {/* THE PROBLEM: six scattered tools, struck off one by one, become one system */}
      <section className="wrap am-problem" aria-labelledby="am-problem-title">
        <div>
          <p className="label c-discover">The problem</p>
          <h2 id="am-problem-title" className="ef-h2">Classes every week. No system behind them.</h2>
          <p className="ef-lead">{f.pain}</p>
          <p className="ef-answer am-answer">The deeper problem was the drop-off: miss one class, fall behind, quietly stop coming. So the brief became: one place for the academy, a reason to come back every week, and a running cost close to zero.</p>
        </div>
        <div className="am-swap" data-reveal>
          <div className="am-before">
            <p className="label">Before</p>
            <ul>{before.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
          <div className="am-after">
            <p className="label c-discover">After</p>
            <ul>
              <li><span className="sq" aria-hidden="true" />Public site</li>
              <li><span className="sq" aria-hidden="true" />Student portal</li>
              <li><span className="sq" aria-hidden="true" />Admin portal</li>
            </ul>
            <p className="am-after-note">One app, one database. Every action on one side shows up on the other.</p>
          </div>
        </div>
      </section>

      {/* TWO PORTALS: the sign-in doors, and what is behind each one */}
      <section className="wrap am-portals" id="am-portals" aria-labelledby="am-portals-title">
        <p className="label">Behind the sign-in</p>
        <h2 id="am-portals-title" className="ef-h2">Two portals, one for each side of the class</h2>
        <p className="pj-lead">Scroll to sign in: each login gives way to what’s behind it. Click through the tabs, and flip the switch: both portals ship in light and dark.</p>
        <div className="am-doors">
          {portals.map((po) => (
            <article key={po.id} className={`am-door am-door-${po.id}`} aria-labelledby={`am-${po.id}`} data-reveal>
              <div className="am-door-shot">
                <BrowserShots shots={po.shots} url={po.url} name={po.name} dark={po.id === "admin"} />
                <div className="am-door-login">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={po.login.src} alt={po.login.alt} width={1728} height={1080} loading="lazy" decoding="async" />
                </div>
              </div>
              <div className="am-door-body">
                <h3 id={`am-${po.id}`}>{po.name}</h3>
                <ul>
                  {po.items.map((it) => (
                    <li key={it.t}><strong>{it.t}</strong><span>{it.s}</span></li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* STREAKS: the rule, and a week you can play with */}
      <section className="wrap am-streak" aria-labelledby="am-streak-title">
        <div className="am-streak-rules">
          <p className="label c-design">Streaks</p>
          <h2 id="am-streak-title" className="ef-h2">A streak that’s hard to lose unfairly</h2>
          <p className="ef-lead">Daily streaks punish real life: a cancelled class or one bad evening, and months of effort reset. So the streak counts weeks, and the rules lean towards the student.</p>
          <ol className="am-rules">
            <li><b>Weeks, not days.</b> Attend every class held that week and the streak grows by one.</li>
            <li><b>Only what was held counts.</b> The target is the timetable minus cancelled dates, from the day the student joined.</li>
            <li><b>Missed is not final.</b> Watch the whole recording within 7 days of it being linked and the week still counts.</li>
            <li><b>Nothing held, nothing lost.</b> A week with no classes pauses the streak instead of breaking it.</li>
            <li><b>Milestones.</b> First month, Steadfast, A full term, Half a year: 4, 8, 12 and 26 weeks.</li>
          </ol>
        </div>
        <div data-reveal>
          <StreakDemo />
          <p className="label am-mock-note">Try it: catch up on Monday, mark today, then cancel or restore Friday as the admin.</p>
        </div>
      </section>

      {/* HOW IT'S BUILT: one compact view */}
      <section className="wrap am-eng" aria-labelledby="am-eng-title">
        <p className="label">Under the hood</p>
        <h2 id="am-eng-title" className="ef-h2">Built to run itself, for almost nothing</h2>
        <p className="ef-lead">No server sits idle and bills the academy. Pages and API routes run on request, and three scheduled jobs do the work a person used to do: link recordings, send reminders, email the weekly digest.</p>
        <figure className="arch" data-reveal aria-labelledby="am-arch">
          <figcaption id="am-arch" className="label">How it’s built</figcaption>
          <ol className="arch-flow">
            {f.architecture.map((a, i) => (
              <li key={a.layer} className={`arch-node c-${(["discover", "design", "build"] as const)[i % 3]}`}>
                <span className="label">{a.layer}</span>
                <strong>{a.tech}</strong>
                <span className="arch-role">{a.role}</span>
              </li>
            ))}
          </ol>
        </figure>
      </section>

      {/* STATUS: live, and still being improved */}
      <section className="wrap am-status" aria-labelledby="am-status-title">
        <p className="label">Where it is now</p>
        <h2 id="am-status-title" className="ef-h2">In use every day, and still getting better</h2>
        <ol className="am-versions">
          <li className="is-done" data-reveal><span className="label">Jul 2026 → shipped</span><strong>From a landing page to a full LMS</strong><span>Built in stages: public site, both portals, streaks, catch-up, email reminders and the notes pipeline. Live at almahdrah.com.</span></li>
          <li className="is-now" data-reveal data-delay={0.06}><span className="label">Now</span><strong>5–15 students a day</strong><span>Watching lectures, marking attendance, catching up. A feedback form inside the portal feeds each round of changes.</span></li>
          <li data-reveal data-delay={0.12}><span className="label">Next</span><strong>Notes under every lecture</strong><span>The pipeline is built and costs about $0.17 an hour of lecture. Running it across every lesson waits on the budget.</span></li>
        </ol>
        <p className="am-outcome">{p.outcome}</p>
      </section>

      <ProjectEnd slug={p.slug} />
    </main>
  );
}
