import type { Metadata } from "next";
import BrowserShots from "@/components/BrowserShots";
import SystemStack from "@/components/SystemStack";
import TopicCheckIn from "@/components/project/TopicCheckIn";
import { ProjectCrumb, ProjectEnd } from "@/components/project/ProjectEnd";
import { products, projectHref, type Phase } from "@/content/site";
import { projectGraph, toJsonLd } from "@/lib/structured-data";

const p = products.find((x) => x.slug === "guidedpathway")!;
const f = p.featured!;
const S = "/work/guidedpathway/";

export const metadata: Metadata = {
  title: `${p.name}: a three-portal platform for a community study circle`,
  description: `${p.summary} Built with ${p.stack.join(", ")}.`,
  alternates: { canonical: projectHref(p.slug) },
  openGraph: { title: `${p.name}, a product by Muhammad Hamza`, description: p.summary, images: [{ url: `${S}m-home.webp`, width: 1728, height: 1080, alt: f.system![0].alt }] },
};

const phaseLabel: Record<Phase, string> = { discover: "Discover", design: "Design", build: "Build", ship: "Ship" };

const before = ["Roll call, typed up later", "Payment screenshots in chat", "A list ticked off by hand", "A spreadsheet ledger", "No view of who stopped coming", "No budget for a course platform"];

const shot = (key: string, label: string, alt: string) => ({ label, src: `${S}${key}.webp`, w: 1728, h: 1080, alt });

const portals = [
  {
    id: "manager",
    name: "Manager portal",
    host: "guidedpathway / manager",
    login: { src: `${S}login-manager.webp`, alt: "Manager sign-in: Keep the circle walking, with a 4-digit PIN field" },
    shots: [
      shot("m-home", "Home", "Manager home: volunteers, amount collected, payments to review, classes held, and quick actions"),
      shot("m-seerah", "Attendance", "Seerah attendance: schedule a class with a topic, and a volunteer-by-class grid for November with each volunteer's rate"),
      shot("m-payments", "Payments", "Payment review: collected this month, a monthly breakdown, and pending contributions with receipts to approve or reject"),
      shot("m-accounts", "Accounts", "Accounts ledger: all-time and monthly balance, funds in and expenses out, with a button to add a previous month's record"),
      shot("m-insights", "Insights", "Insights: volunteers grouped as consistent, needs attention, at risk or new, each scored on attendance and payments"),
      shot("m-tafsir", "Tafsir", "Tafsir studio: registrations, portal logins emailed in batches within a daily limit, and tabs for lectures, classes and the inbox"),
    ],
    items: [
      { t: "Attendance", s: "Schedule a class with a secret topic; see the month as a grid" },
      { t: "Payments", s: "Review receipts; approve, reject with a note, or fix the amount" },
      { t: "Accounts", s: "Money in and out, monthly and all-time" },
      { t: "Insights", s: "Who is consistent, who needs a call" },
      { t: "Tafsir studio", s: "Registrations, logins, lectures, classes, inbox" },
      { t: "Reminders & sports", s: "Daily emails, WhatsApp links, events with posters" },
    ],
  },
  {
    id: "volunteer",
    name: "Volunteer portal",
    host: "guidedpathway / volunteer",
    login: { src: `${S}login-volunteer.webp`, alt: "Volunteer sign-in: Halaqah is on. You in? A username and 4-digit PIN" },
    shots: [
      shot("v-today", "Today", "Volunteer Today: marked present at the Seerah halaqah, a Tafsir class to catch up on, and this month's contribution pending"),
      shot("v-seerah", "Attendance", "Volunteer attendance: marked for Nov 27, and a record of twelve classes with present and missed dots"),
      shot("v-contribute", "Contribute", "Contribute: November's Rs. 1,000 pending review, and a history of approved months"),
      shot("v-learn", "Learn", "Learn: the Tafsir course, 6 of 9 lectures watched, with the lecture list"),
    ],
    items: [
      { t: "Today", s: "What needs doing, across classes and money" },
      { t: "Check-in", s: "Type the class topic during class" },
      { t: "Contribute", s: "Amount and receipt; see each month’s status" },
      { t: "Learn", s: "The whole Tafsir course, same login" },
    ],
  },
  {
    id: "student",
    name: "Student portal",
    host: "guidedpathway / student",
    login: { src: `${S}login-student.webp`, alt: "Tafsir student sign-in: Your tafsir class, in one place, with email and PIN" },
    shots: [
      shot("s-home", "Home", "Student home: the next class, a 5-week streak, lectures to continue and important updates"),
      shot("s-lectures", "Lectures", "Lecture library: course progress and each lecture, watched or up next"),
      shot("s-attendance", "Attendance", "Student attendance: the next class, a missed class to watch or mark, and a 5-week streak"),
      shot("s-ask", "Ask", "Ask & feedback: send a question or rated feedback, anonymously if wanted, and read the teacher's reply"),
    ],
    items: [
      { t: "Home", s: "Next class, streak, where you left off" },
      { t: "Lectures", s: "YouTube loads only on click; notes save themselves" },
      { t: "Attendance", s: "Streak badges at 4, 8 and 12 weeks; catch up by watching" },
      { t: "Ask & feedback", s: "Questions to the teacher, anonymous if wanted" },
    ],
  },
];

// One contribution, from phone to ledger
const money = [
  { n: "01", who: "Volunteer", k: "Sends it", v: "Amount and a receipt photo, from the Contribute tab. The receipt goes to Supabase Storage; the month shows Pending.", src: "v-contribute", alt: "Volunteer Contribute tab: November's Rs. 1,000 pending, earlier months approved" },
  { n: "02", who: "Manager", k: "Reviews it", v: "A queue with each receipt. Approve, reject with a note, or correct the amount if the screenshot says otherwise.", src: "m-payments", alt: "Manager payments: pending contributions with receipt thumbnails, Approve and Reject buttons" },
  { n: "03", who: "System", k: "Books it", v: "Approved money lands in the totals and the ledger. Expenses and one-off donations go in the same ledger, so the balance is always one number.", src: "m-accounts", alt: "Manager accounts: all-time balance Rs. 61,500 and a ledger of funds and expenses" },
];

// Days of a 30-day month that get a payment reminder
const PAY_DAYS = [5, 15, 25];

const engineering = [
  { k: "One file is the security boundary", v: "Edge middleware verifies the token, keeps each role to its routes and passes the verified identity on in headers. Handlers never trust a “who did this” field from the client." },
  { k: "Tokens that work at the edge", v: "Sessions are signed with HMAC-SHA256 through the Web Crypto API, so the same check runs in Edge middleware and in Node handlers. PINs are stored hashed." },
  { k: "Layers with one job each", v: "Route handler → service → repository. Only repositories write queries; services get just the dependencies they need, wired in one container file." },
  { k: "Rules the screen and server share", v: "Streaks, marking windows and reminder dates are pure functions in a shared package. The Reminders tab shows exactly what the job will send." },
  { k: "Fast without a heavy backend", v: "SWR keeps the cache for the session, writes show before the server confirms, other tabs prefetch when the browser is idle, and panels load as separate bundles." },
  { k: "Posters that draw themselves", v: "Each sports event’s poster is rendered to PNG on the server with next/og from the event’s current details. Change the venue, the poster changes." },
];

/** Three portals on one database: organisers run it, volunteers check in and pay, students learn. */
export default function GuidedPathwayPage() {
  return (
    <main id="main" className="pj am-page gp-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(projectGraph(p.slug)) }} />

      {/* HERO: the three portals, fanning apart, with the phone version in front */}
      <section className="ef-hero" aria-labelledby="gp-title">
        <div className="wrap">
          <ProjectCrumb slug={p.slug} />
          <p className="label ef-meta">
            <span className="c-discover">Product · case study</span>
            <span className="users"><span className="dot dot-live" aria-hidden="true" />{p.users}</span>
            <span>Deployed on Vercel</span>
          </p>
          <h1 id="gp-title" className="ef-name am-name gp-name">Guided<span>Pathway</span></h1>
          <p className="ef-tag">{f.tagline}</p>
          <div className="pj-actions">
            <a className="btn btn-signal" href="#gp-checkin">Try the check-in</a>
            <a className="btn" href="#gp-portals">See the three portals</a>
          </div>
        </div>
        <div className="wrap">
          <figure className="am-hero-stage gp-hero-stage" aria-label="The manager, volunteer and student portals stacked, with the student portal on a phone in front">
            <span className="am-glow" aria-hidden="true" />
            <SystemStack layers={f.system!} fan eager />
            <div className="am-float am-float-remind gp-float-pay" data-speed="0.14" aria-hidden="true">
              <span className="am-float-k">Payments · just now</span>
              <strong>Ahmed Raza sent Rs. 1,000</strong>
              <span>Receipt attached · waiting for review</span>
            </div>
            <div className="gp-phone gp-hero-phone" data-speed="0.1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${S}phone-student.webp`} alt="The student home on a phone: the next class, a 5-week streak, and a bottom tab bar" width={780} height={1688} />
            </div>
          </figure>
          <p className="label am-mock-note">All screens use made-up demo data.</p>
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

      {/* THE PROBLEM */}
      <section className="wrap am-problem" aria-labelledby="gp-problem-title">
        <div>
          <p className="label c-discover">The problem</p>
          <h2 id="gp-problem-title" className="ef-h2">A circle that grew past its WhatsApp group</h2>
          <p className="ef-lead">{f.pain}</p>
          <p className="ef-answer am-answer">It started as a way to track who came and who paid. Then an online Tafsir course arrived with no budget. So the brief became one app that works on a phone, with a portal for each kind of person in the circle.</p>
        </div>
        <div className="am-swap" data-reveal>
          <div className="am-before">
            <p className="label">Before</p>
            <ul>{before.map((b) => <li key={b}>{b}</li>)}</ul>
          </div>
          <div className="am-after">
            <p className="label c-discover">After</p>
            <ul>
              <li><span className="sq" aria-hidden="true" />Manager portal</li>
              <li><span className="sq" aria-hidden="true" />Volunteer portal</li>
              <li><span className="sq" aria-hidden="true" />Student portal</li>
            </ul>
            <p className="am-after-note">Plus two public sign-up pages that need no login: the Tafsir course and sports events.</p>
          </div>
        </div>
      </section>

      {/* THREE PORTALS: a sign-in door each, wiping away as you scroll */}
      <section className="wrap am-portals" id="gp-portals" aria-labelledby="gp-portals-title">
        <p className="label">Behind the sign-in</p>
        <h2 id="gp-portals-title" className="ef-h2">Three portals, one for each kind of person</h2>
        <p className="pj-lead">Scroll to sign in: each login gives way to what’s behind it. Click the tabs to look around. Each role sees only its own routes; the check happens before any handler runs.</p>
        <div className="am-doors">
          {portals.map((po) => (
            <article key={po.id} className={`am-door gp-door-${po.id}`} aria-labelledby={`gp-${po.id}`} data-reveal>
              <div className="am-door-shot">
                <BrowserShots shots={po.shots} url={po.host} name={po.name} />
                <div className="am-door-login">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={po.login.src} alt={po.login.alt} width={1728} height={1080} loading="lazy" decoding="async" />
                </div>
              </div>
              <div className="am-door-body">
                <h3 id={`gp-${po.id}`}>{po.name}</h3>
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

      {/* CHECK-IN: the topic trick, playable */}
      <section className="wrap gp-checkin" id="gp-checkin" aria-labelledby="gp-checkin-title">
        <div className="am-try-head">
          <div>
            <p className="label c-design">Self check-in</p>
            <h2 id="gp-checkin-title" className="ef-h2">Attendance that’s hard to fake</h2>
          </div>
          <p className="pj-lead am-try-lead">No roll call. The manager schedules each class with a topic that is never sent to volunteer accounts. Volunteers mark themselves present by typing it back while the class is on. Try it, then try it at the wrong time.</p>
        </div>
        <div data-reveal><TopicCheckIn /></div>
      </section>

      {/* MONEY: one contribution, phone to ledger */}
      <section className="wrap gp-money" aria-labelledby="gp-money-title">
        <p className="label c-signal">Contributions</p>
        <h2 id="gp-money-title" className="ef-h2">From a screenshot in chat to a reviewed ledger</h2>
        <p className="pj-lead">The monthly contribution used to be a screenshot in a group chat and a name crossed off a list. Now it is three steps, and nobody has to match anything by hand.</p>
        <ol className="gp-steps">
          {money.map((m, i) => (
            <li key={m.n} className="gp-step" data-reveal data-delay={i * 0.08}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${S}${m.src}.webp`} alt={m.alt} width={1728} height={1080} loading="lazy" decoding="async" />
              </figure>
              <p className="label"><span className="gp-step-n">{m.n}</span>{m.who}</p>
              <h3>{m.k}</h3>
              <p>{m.v}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* REMINDERS: the month as the job sees it */}
      <section className="wrap gp-remind" aria-labelledby="gp-remind-title">
        <div className="gp-remind-text">
          <p className="label c-signal">Automated reminders</p>
          <h2 id="gp-remind-title" className="ef-h2">Nobody has to chase anyone</h2>
          <p className="ef-lead">One job runs every morning at 10 AM, Pakistan time. It works out who needs a nudge, emails them, and logs every send. The manager can still send one by hand, or open a ready-made WhatsApp message.</p>
          <ul className="gp-rules">
            <li><b className="c-signal">Payment</b> On the 5th to everyone who hasn’t submitted this month, then on the 15th and 25th to whoever still hasn’t.</li>
            <li><b className="c-design">Attendance</b> Once, when someone has missed 3 classes in a row.</li>
            <li><b className="c-discover">Catch-up</b> A missed run is made up the next day, and dates follow Pakistan time, not the server’s UTC.</li>
          </ul>
        </div>
        <figure className="gp-cal" data-reveal aria-label="A month of reminders: a check every day at 10 AM, payment emails on the 5th, 15th and 25th">
          <figcaption className="label"><span>November</span><span><i className="gp-key is-pay" />Payment email <i className="gp-key" />Daily check</span></figcaption>
          <ol>
            {Array.from({ length: 30 }, (_, k) => k + 1).map((d) => (
              <li key={d} className={PAY_DAYS.includes(d) ? "is-pay" : ""}>
                <span>{d}</span>
                {PAY_DAYS.includes(d) && <em>{d === 5 ? "1st" : d === 15 ? "2nd" : "3rd"}</em>}
              </li>
            ))}
          </ol>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${S}m-reminders.webp`} alt="Manager Reminders: the rules, three payment reminders scheduled for tomorrow at 10 AM with Send now and WhatsApp buttons, and the activity log" width={1728} height={1080} loading="lazy" decoding="async" />
        </figure>
      </section>

      {/* ONE LOGIN: a volunteer who is also a student */}
      <section className="wrap gp-twin" aria-labelledby="gp-twin-title">
        <div className="am-try-head">
          <div>
            <p className="label c-design">One login, two roles</p>
            <h2 id="gp-twin-title" className="ef-h2">Same lectures, no second password</h2>
          </div>
          <p className="pj-lead am-try-lead">Many volunteers also joined the Tafsir course. They sign in once. The middleware presents their linked student record to the student routes, so the whole learning portal works for them, and not one student handler had to change.</p>
        </div>
        <div className="gp-twin-pair">
          <figure data-reveal>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${S}v-learn.webp`} alt="The Tafsir course inside the volunteer portal, under the Learn tab" width={1728} height={1080} loading="lazy" decoding="async" />
            <figcaption className="label">Volunteer login · Learn tab</figcaption>
          </figure>
          <span className="gp-twin-eq" aria-hidden="true">=</span>
          <figure data-reveal data-delay={0.08}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`${S}s-lectures.webp`} alt="The same Tafsir course in the student portal, under Lectures" width={1728} height={1080} loading="lazy" decoding="async" />
            <figcaption className="label">Student login · Lectures</figcaption>
          </figure>
        </div>
      </section>

      {/* BEYOND THE CIRCLE: public sign-ups and sports events */}
      <section className="wrap gp-public" aria-labelledby="gp-public-title">
        <p className="label c-discover">No login needed</p>
        <h2 id="gp-public-title" className="ef-h2">Sign-ups that run themselves</h2>
        <p className="pj-lead">The Tafsir course and the circle’s sports events take sign-ups through public pages. Registrations land in the manager portal; Tafsir logins go out by email in batches, within the day’s email budget.</p>
        <div className="gp-public-grid">
          {[
            { src: "signup-tafsir", t: "Tafsir registration", alt: "Public Quran Tafsir Class registration form: name, email, phone, city, age, gender and education" },
            { src: "signup-sports", t: "Sports sign-up", alt: "Public sign-up for Friday Night Futsal: date, venue, ticket price and slots left, then a short form" },
            { src: "m-sports", t: "Events, with posters", alt: "Manager sports events: Friday Night Futsal and a Cricket Tournament, with Poster, registration link and paid counts" },
          ].map((x, i) => (
            <figure key={x.src} data-reveal data-delay={i * 0.06}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${S}${x.src}.webp`} alt={x.alt} width={1728} height={1080} loading="lazy" decoding="async" />
              <figcaption className="label">{x.t}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* PHONES: the same three portals, in a pocket */}
      <section className="gp-phones-sec" aria-labelledby="gp-phones-title">
        <div className="wrap">
          <p className="label">Phone first</p>
          <h2 id="gp-phones-title" className="ef-h2">Built for the phone in the halaqah</h2>
          <p className="pj-lead">Most people open it sitting in class. On a phone the side menu becomes a bottom tab bar and only the content scrolls, and each screen is kept in the URL, so Back, refresh and shared links all work.</p>
        </div>
        <div className="gp-phones">
          {[
            { src: "phone-volunteer", t: "Volunteer", alt: "Volunteer Today on a phone: everything done for now, with a bottom tab bar", sp: -0.06 },
            { src: "phone-student", t: "Student", alt: "Student home on a phone: the next class and a 5-week streak", sp: 0.05 },
            { src: "phone-manager", t: "Manager", alt: "Manager home on a phone: the month's totals and quick actions", sp: -0.03 },
          ].map((x) => (
            <figure key={x.src} className="gp-phone" data-speed={x.sp}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${S}${x.src}.webp`} alt={x.alt} width={780} height={1688} loading="lazy" decoding="async" />
              <figcaption className="label">{x.t}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ENGINEERING */}
      <section className="wrap am-eng" aria-labelledby="gp-eng-title">
        <div className="am-eng-head">
          <div>
            <p className="label">Under the hood</p>
            <h2 id="gp-eng-title" className="ef-h2">A real backend, kept small</h2>
            <p className="ef-lead">About 19,500 lines of TypeScript, 59 API endpoints and 20 database migrations, in an npm workspaces monorepo. Every request takes the same path down.</p>
          </div>
          <ol className="gp-path" data-reveal aria-label="The path of a request">
            {[
              { k: "Browser", v: "SWR hooks, one folder per feature" },
              { k: "Edge middleware", v: "Verify token · role check · attach identity" },
              { k: "Route handler", v: "Validate with zod · call a service" },
              { k: "Service", v: "Marking windows, ownership, streaks, totals" },
              { k: "Repository", v: "The only layer that writes queries" },
              { k: "Supabase", v: "Postgres · Storage for receipts" },
            ].map((l, i) => (
              <li key={l.k} style={{ "--i": i } as React.CSSProperties}><strong>{l.k}</strong><span>{l.v}</span></li>
            ))}
          </ol>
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
            <pre className="pj-code gp-tree" data-file="monorepo" data-reveal><code>{`apps/
  web/              `}<i>{`// Next.js: app/ routes only, features/*, server/*`}</i>{`
packages/
  shared/           `}<i>{`// types, zod schemas, pure business rules`}</i>{`
  database/         `}<i>{`// client, PIN hashing, SQL, migrations, seed`}</i></code></pre>
          </div>
          <div>
            <p className="label">What’s inside</p>
            <ul className="ef-checks am-checks">
              {f.features.map((x) => <li key={x}><span className="ef-box" aria-hidden="true" />{x}</li>)}
            </ul>
            <figure className="arch" data-reveal aria-labelledby="gp-arch">
              <figcaption id="gp-arch" className="label">How it’s built</figcaption>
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

      {/* STATUS */}
      <section className="wrap am-status" aria-labelledby="gp-status-title">
        <p className="label">Where it is now</p>
        <h2 id="gp-status-title" className="ef-h2">In production, and still growing</h2>
        <ol className="am-versions">
          <li className="is-done" data-reveal><span className="label">Aug 2026</span><strong>Attendance and contributions</strong><span>Topic check-in, receipt review and the ledger replaced the roll call and the payment screenshots.</span></li>
          <li className="is-done" data-reveal data-delay={0.06}><span className="label">Then</span><strong>The online Tafsir course</strong><span>Sign-ups, logins by email, lectures, streaks and Q&amp;A, with no paid learning platform.</span></li>
          <li className="is-now" data-reveal data-delay={0.12}><span className="label">Now</span><strong>Reminders and sports events</strong><span>A daily email job, and public sign-ups with posters that draw themselves.</span></li>
        </ol>
        <p className="am-outcome">{p.outcome}</p>
      </section>

      <ProjectEnd slug={p.slug} />
    </main>
  );
}
