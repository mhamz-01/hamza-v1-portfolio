import type { Metadata } from "next";
import BrowserShots from "@/components/BrowserShots";
import SystemStack from "@/components/SystemStack";
import PortalLink from "@/components/project/PortalLink";
import StreakDemo from "@/components/project/StreakDemo";
import NotesPipeline from "@/components/project/NotesPipeline";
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

// The path a student walks, from first contact to a daily habit. Each stop ticks as you scroll.
const path = [
  { k: "Finds the academy", v: "A course page, a teacher’s profile or a review. Every page ends in one action: book a free class." },
  { k: "Books a free class", v: "A short details form, then a Calendly booking. It lands in the admin portal as a lead." },
  { k: "Gets a portal", v: "The admin creates the account, or the student requests access and is approved. A welcome email follows." },
  { k: "Marks present", v: "One tap per class. The week fills in, and the streak grows." },
  { k: "Catches up", v: "Missed a class? The recording is linked overnight and an email says how long is left." },
  { k: "Keeps the streak", v: "Weeks become months. Badges at 4, 8, 12 and 26 weeks." },
];

// The public site as a wall of pages: every page a student might land on, none of them the home hero
const shot = (src: string, alt: string) => ({ src: `${S}${src}.webp`, alt });
const wall = [
  [shot("journey", "Home page course journey: live weekly courses in a carousel"), shot("site-course", "Course page: Tafsir of the Qur'an, what the course includes, and Book a free demo"), shot("site-quotes", "Wall of Quotes: passages the teachers read in class, filed by theme"), shot("site-demo", "Book a free class: step one of three, a short form before picking a time")],
  [shot("site-faculty", "Teacher profile: specialism, qualifications and a button to book a demo with that teacher"), shot("schedule", "Home page weekly path: four evenings of live classes drawn as stops"), shot("site-reviews", "Reviews page: a 5.0 average from 43 verified reviews, filterable by rating")],
  [shot("programmes", "Home page mentored programmes: Noorani Qaida and Islamic Studies"), shot("site-journal", "Journal article: Raising children who love the Qur'an, with focus mode and dark mode"), shot("site-feedback", "Feedback form: Help us shape your portal, rate the portal and suggest changes")],
];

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

// One missed class, start to finish. Times are Pakistan time, like the academy.
const flow = [
  {
    when: "Mon 23 Nov · 4:00 PM",
    who: "Class",
    k: "Arabic Grammar runs. Aisha isn’t there.",
    v: "Nothing breaks yet. The class becomes a pending miss, not a final one: it waits up to 7 days for its recording.",
  },
  {
    when: "Mon · 11:00 PM",
    who: "Cron · nightly sync",
    k: "The recording is found and linked.",
    v: "The job reads each course’s public YouTube playlist feed, cleans up the titles, adds new videos as lessons, and links each one to the latest held class of that course with no recording yet. Then it emails everyone who missed it.",
    mail: { subject: "Catch up on Arabic Grammar to keep your streak", body: "You missed Arabic Grammar on Monday 23 November. The recording is ready: Lesson 13: Majzum verbs. Watch it by Monday 30 November.", cta: "Watch the recording" },
  },
  {
    when: "Every morning · 7:00 AM",
    who: "Cron · reminders",
    k: "A nudge, only when it’s needed.",
    v: "Students who opted in get the day’s plan. Anyone with a catch-up due in two days and not finished gets one reminder. Nobody gets the same email twice in a day.",
    mail: { subject: "2 days left to catch up on Arabic Grammar", body: "You have 2 days left to watch the recording of Arabic Grammar (Monday 23 November).", cta: "Continue watching" },
  },
  {
    when: "Thu 26 Nov · 9:40 PM",
    who: "Student",
    k: "Aisha watches it to the end.",
    v: "The player saves progress as she goes. The first time the lesson is finished, before the deadline, Monday turns into “caught up”. The streak is safe, and the admin sees ✓ Caught up.",
  },
  {
    when: "Next Mon · 8:00 AM",
    who: "Cron · weekly digest",
    k: "The week, in one email.",
    v: "Classes attended and missed, the streak, and tasks done, in progress and still to do. Students who never signed in, or turned it off, are skipped.",
    mail: { subject: "Your week at Al-Mahdrah · 23–27 Nov", body: "4 of 4 classes · Monday caught up · Friday cancelled. Streak: 13 weeks. Tasks: 3 done, 1 in progress.", cta: "Open the portal" },
  },
];

// The platform at a glance
const glance = [
  { n: "~30k", k: "lines of TypeScript" },
  { n: "~150", k: "UI components" },
  { n: "27", k: "pages across 3 areas" },
  { n: "47", k: "API route handlers" },
  { n: "32", k: "versioned migrations" },
  { n: "3", k: "scheduled jobs" },
  { n: "5", k: "test suites" },
];

// What blocked the obvious way to build lecture notes, found by testing before building
const walls = [
  { k: "YouTube blocks audio downloads", v: "OpenAI’s transcription needs uploaded audio, and YouTube stops servers from downloading it. A yt-dlp script on a home PC hit the bot check too." },
  { k: "60 seconds per function", v: "Vercel’s limit at the time. A 10-minute clip took about 60 seconds to transcribe." },
  { k: "The server can’t see the length", v: "The YouTube Data API and the watch page refuse server requests, so even the video’s duration was out of reach." },
  { k: "20 requests a day", v: "Gemini’s free tier, with frequent 503 “high demand” errors on top." },
];

const engineering = [
  { k: "Uploads past the 4.5 MB limit", v: "Vercel rejects bigger request bodies, so the API hands out one-time signed URLs and files go straight to Storage. On save, the server checks every claimed file: it must exist, sit in the caller’s own folder, and pass size and type rules. Up to 15 MB." },
  { k: "Auth that runs at the edge", v: "Sessions are HS256 JWTs signed and verified with the Web Crypto API, so one module works in edge middleware and Node routes. Students and admins use separate secrets; passwords are hashed with scrypt." },
  { k: "A reset code you can’t brute-force", v: "6 digits, 10 minutes, 5 guesses. Stored as an HMAC bound to the email, rate-limited by email and IP, and swapped for a single-use reset token. Its own test suite." },
  { k: "No public door to the data", v: "Row Level Security is on with no public policies. Every read and write goes through server code with the service role, so a leaked public key reads nothing." },
  { k: "Recordings that match themselves", v: "Class names are matched to courses by token overlap, with stop words and accents removed. A tie returns no match instead of guessing, and an admin’s “no recording” is saved so the matcher never re-links it." },
  { k: "The streak is a pure function", v: "Attendance, timetable, cancellations and recordings in, a streak out. The cron job and page loads call the same function. 22 tests, including classes added mid-term and empty weeks." },
  { k: "Jobs you can test without emailing anyone", v: <><code>?dry=1</code> previews exactly who would get what and sends nothing. A “send me a test email” button builds the real email from the student’s data, with a 60-second cooldown.</> },
  { k: "Never the same email twice", v: "Each send is recorded per student per day, so a job that runs twice skips anyone already done. Batches of 100 through Resend, falling back to one-by-one sends." },
  { k: "Built for the 1,000-row cap", v: "PostgREST returns at most 1,000 rows, so tables that grow are read page by page. All dates use Pakistan time, so “today” is the students’ today." },
];

const lessons = [
  { k: "Test the platform limits first", v: "The function timeout, request body size, API quotas and YouTube’s bot blocking shaped the architecture more than the feature list did." },
  { k: "Make long jobs resumable", v: "Saving progress after every step turned a fragile 60-minute job into one that survives a closed tab or a used-up quota." },
  { k: "Keep rules pure", v: "Separating “decide” from “do” made streaks, matching and email targeting easy to test, and reusable in both cron jobs and page loads." },
  { k: "Never trust the client, even for uploads", v: "Signed URLs move the bytes, but the server still checks every file before it’s saved." },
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
            <a className="btn" href="#am-linked">See how it connects</a>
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
        <ul className="am-glance" aria-label="At a glance">
          {glance.map((g, i) => (
            <li key={g.k} data-reveal data-delay={i * 0.04}><strong>{g.n}</strong><span className="label">{g.k}</span></li>
          ))}
        </ul>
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

      {/* THE PUBLIC SITE: the whole site as a wall of pages, drifting at different speeds */}
      <section className="am-site" aria-labelledby="am-site-title">
        <div className="wrap am-try-head">
          <div>
            <p className="label c-discover">The public site</p>
            <h2 id="am-site-title" className="ef-h2">The front door, every page of it</h2>
          </div>
          <p className="pj-lead am-try-lead">Courses, teachers, a weekly schedule, reviews, a journal and a wall of quotes the admin runs. Every page leads to one action, book a free class, and every booking lands in the admin portal as a lead.</p>
        </div>
        <figure className="am-wall" aria-label="Pages of the Al-Mahdrah public site laid out as a wall">
          <div className="am-wall-tilt">
            {wall.map((col, ci) => (
              <div key={ci} className="am-wall-col" data-speed={[-0.1, 0.07, -0.05][ci]}>
                {col.map((t) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={t.src} src={t.src} alt={t.alt} width={1440} height={900} loading="lazy" decoding="async" />
                ))}
              </div>
            ))}
          </div>
        </figure>
        <p className="wrap label am-mock-note"><a href={p.url} rel="noopener">Live at almahdrah.com ↗</a></p>
      </section>

      {/* THE PATH: what a student does, from first contact to a weekly habit */}
      <section className="wrap am-path-sec" aria-labelledby="am-path-title">
        <p className="label">The student’s path</p>
        <h2 id="am-path-title" className="ef-h2">From a free class to a weekly habit</h2>
        <div className="am-path">
          <span className="am-line" aria-hidden="true"><i /></span>
          <ol>
            {path.map((s, i) => (
              <li key={s.k} className="am-stop">
                <span className="am-stop-dot" aria-hidden="true"><b>{String(i + 1).padStart(2, "0")}</b><em>✓</em></span>
                <span className="label">Stop {String(i + 1).padStart(2, "0")}</span>
                <h3>{s.k}</h3>
                <p>{s.v}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TWO PORTALS: the sign-in doors, and what is behind each one */}
      <section className="wrap am-portals" aria-labelledby="am-portals-title">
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

      {/* LINKED: an action on one portal, and where it lands on the other */}
      <section className="wrap am-linked" id="am-linked" aria-labelledby="am-linked-title">
        <div className="am-try-head">
          <div>
            <p className="label c-design">How they connect</p>
            <h2 id="am-linked-title" className="ef-h2">One action, two portals</h2>
          </div>
          <p className="pj-lead am-try-lead">Both portals read and write the same Postgres database, so there is nothing to sync and nothing to forget. Pick an action: the side that does it is lit, and the other side shows what changes.</p>
        </div>
        <div data-reveal><PortalLink /></div>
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

      {/* MISSED CLASS: the reminders, scheduled */}
      <section className="wrap am-remind" aria-labelledby="am-remind-title">
        <p className="label c-signal">Missed a class?</p>
        <h2 id="am-remind-title" className="ef-h2">No one has to chase anyone</h2>
        <p className="pj-lead">Before, reminders were someone remembering to send a message. Now three scheduled jobs do it, for every student, at the right moment. Here is one missed class from start to finish.</p>
        <div className="am-flow-wrap">
          <div className="am-flow">
          <span className="am-flow-line" aria-hidden="true"><i /></span>
          <ol>
            {flow.map((s) => (
              <li key={s.when} className="am-flow-step">
                <span className="am-flow-dot" aria-hidden="true" />
                <p className="label am-flow-when"><span>{s.when}</span><span className={`am-who${s.who.startsWith("Cron") ? " is-cron" : ""}`}>{s.who}</span></p>
                <h3>{s.k}</h3>
                <p>{s.v}</p>
                {s.mail && (
                  <div className="am-mail" data-reveal>
                    <p className="am-mail-from"><span className="am-mail-av" aria-hidden="true">م</span><span><b>Al-Mahdrah</b> to aisha.r@example.com</span></p>
                    <p className="am-mail-subject">{s.mail.subject}</p>
                    <p className="am-mail-body">{s.mail.body}</p>
                    <span className="am-mail-cta">{s.mail.cta} →</span>
                  </div>
                )}
              </li>
            ))}
          </ol>
          </div>
          <aside className="am-prefs" aria-labelledby="am-prefs-title">
            <div className="am-prefs-in">
              <p id="am-prefs-title" className="label">The student decides</p>
              <p className="am-prefs-t">Weekly progress on or off. A morning plan on the days they choose. A sample sent on demand.</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${S}s-email-light.webp`} alt="Student settings, Email reminders: the email address, a weekly progress email switch, and a My plan reminder switch with the days to send on" width={1728} height={1080} loading="lazy" decoding="async" />
            </div>
          </aside>
        </div>
      </section>

      {/* LECTURE NOTES: the AI pipeline, the walls it had to get around, and a run you can break */}
      <section className="wrap am-notes" aria-labelledby="am-notes-title">
        <div className="am-try-head">
          <div>
            <p className="label c-build">AI lecture notes</p>
            <h2 id="am-notes-title" className="ef-h2">Notes from lectures nobody captioned</h2>
          </div>
          <p className="pj-lead am-try-lead">The lectures are 45 to 90 minutes, in Urdu and Arabic, on YouTube with no captions. The academy wanted written notes under each video. I tested the APIs against real lectures before designing anything, and the obvious route hit four walls.</p>
        </div>
        <ul className="am-walls">
          {walls.map((w, i) => (
            <li key={w.k} data-reveal data-delay={i * 0.05}><span className="label">Wall {String(i + 1).padStart(2, "0")}</span><strong>{w.k}</strong><span>{w.v}</span></li>
          ))}
        </ul>
        <div className="am-notes-grid">
          <div className="am-notes-how">
            <p className="label">So the browser drives it</p>
            <ol>
              <li><b>Gemini</b> reads the public YouTube URL directly and transcribes. <b>OpenAI</b> writes structured notes from the transcript.</li>
              <li>The video’s length is read in the admin’s browser, with a hidden YouTube player.</li>
              <li>The lecture is cut into <b>20-minute clips</b>, one short request each, far from the function limit.</li>
              <li><b>Progress is saved after every clip.</b> Closed tab or used-up quota: Resume picks up at the next unfinished clip.</li>
              <li><b>Bad output is never saved.</b> Cut-off, looping, too-long or blocked answers are retried, 3 attempts at most. A daily-quota error stops at once.</li>
              <li>Draft and published copies are kept apart, so regenerating never changes what students read.</li>
            </ol>
          </div>
          <div data-reveal><NotesPipeline /></div>
        </div>
        <ul className="am-results">
          <li data-reveal><strong>$0.17</strong><span>to process a 60-minute lecture: Gemini runs at 0.1 fps and low resolution, so it pays almost only for audio</span></li>
          <li data-reveal data-delay={0.06}><strong>12 → 3</strong><span>requests per lecture, moving from 5-minute to 20-minute clips</span></li>
          <li data-reveal data-delay={0.12}><strong>21</strong><span>fault-injection tests, including 200 random failure schedules: a saved clip is never lost or done twice</span></li>
        </ul>
      </section>

      {/* ENGINEERING: what makes it reliable on a near-zero budget */}
      <section className="wrap am-eng" aria-labelledby="am-eng-title">
        <div className="am-eng-head">
          <div>
            <p className="label">Under the hood</p>
            <h2 id="am-eng-title" className="ef-h2">Built to run itself, for almost nothing</h2>
            <p className="ef-lead">No server sits idle and bills the academy. Pages and API routes run on request, and three scheduled jobs do the work a person used to do.</p>
          </div>
          <pre className="pj-code am-cron" data-file="vercel.json · crons (UTC → Pakistan time)" data-reveal><code>{`{ "path": "/api/cron/sync-courses",
  "schedule": "0 18 * * *" }   `}<i>{`// 11 PM: link recordings, email who missed`}</i>{`
{ "path": "/api/cron/plan-reminders",
  "schedule": "0 2 * * *" }    `}<i>{`// 7 AM: today's plan, catch-up deadlines`}</i>{`
{ "path": "/api/cron/weekly-digest",
  "schedule": "0 3 * * 1" }    `}<i>{`// Mon 8 AM: the week in one email`}</i></code></pre>
        </div>
        <ul className="am-eng-grid">
          {engineering.map((e, i) => (
            <li key={e.k} data-reveal data-delay={(i % 3) * 0.06}><span className="label">{String(i + 1).padStart(2, "0")}</span><strong>{e.k}</strong><span>{e.v}</span></li>
          ))}
        </ul>

        <div className="ef-inside am-build">
          <div>
            <p className="label">The approach</p>
            <ul className="am-approach">
              {f.approach.map((a) => <li key={a.k} data-reveal><strong>{a.k}</strong><span>{a.v}</span></li>)}
            </ul>
          </div>
          <div>
            <p className="label">What’s inside</p>
            <ul className="ef-checks am-checks">
              {f.features.map((x) => <li key={x}><span className="ef-box" aria-hidden="true" />{x}</li>)}
            </ul>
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
              <p className="arch-rt"><span className="dot dot-live" aria-hidden="true" />{f.realtime}</p>
            </figure>
          </div>
        </div>
      </section>

      {/* LESSONS */}
      <section className="wrap am-lessons" aria-labelledby="am-lessons-title">
        <p className="label">What I learned</p>
        <h2 id="am-lessons-title" className="ef-h2">What I’d do the same way next time</h2>
        <ol>
          {lessons.map((l, i) => (
            <li key={l.k} data-reveal data-delay={(i % 2) * 0.06}><span className="label">{String(i + 1).padStart(2, "0")}</span><strong>{l.k}</strong><span>{l.v}</span></li>
          ))}
        </ol>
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
