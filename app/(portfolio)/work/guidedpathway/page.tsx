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

// The public landing page at guided-pathway.online: a scroll-driven story, then the programme and sign-ups
const landing = [
  shot("l-lost", "Lost", "Landing page opening: Surrounded by people. Still completely lost. A 3D figure stands in a crowd, surrounded by questions"),
  shot("l-turn", "Turn", "Landing page story: Then something reaches him. The figure stands under a light beside an open Quran"),
  shot("l-loop", "Loop", "Landing page story: And the loop begins. Phone screens circle the figure: inspired, try, slip, scroll, empty, again"),
  shot("l-company", "Company", "Landing page story: Then he finds the right company. A teacher and a circle of companions linked together"),
  shot("l-path", "Path", "Landing page story: That's when it finally sticks. Stepping stones lead away from the circle, above a photo of the group"),
  shot("l-tafsir", "Tafsir", "Landing page section for the online Quran Tafsir course: one live class a week, free, with a register button"),
  shot("l-join", "Join", "Landing page sign-ups: join the WhatsApp community, register for the Tafsir class or register for sports"),
];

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

      {/* LANDING PAGE: the public front door */}
      <section className="wrap am-eng" id="gp-landing" aria-labelledby="gp-landing-title">
        <p className="label c-discover">The front door</p>
        <h2 id="gp-landing-title" className="ef-h2">A landing page told as a story</h2>
        <p className="pj-lead">Instead of a list of features, visitors scroll through one person’s story in 3D, from lost in a crowd to finding the right company. Then come the programme and the ways to join.</p>
        <div data-reveal><BrowserShots shots={landing} url="https://www.guided-pathway.online" name="Landing page" /></div>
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

      {/* HOW IT'S BUILT: one compact view */}
      <section className="wrap am-eng" aria-labelledby="gp-eng-title">
        <p className="label">Under the hood</p>
        <h2 id="gp-eng-title" className="ef-h2">A real backend, kept small</h2>
        <p className="ef-lead">About 19,500 lines of TypeScript, 59 API endpoints and 20 database migrations in one monorepo. Edge middleware checks every request’s role before any handler runs.</p>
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
        </figure>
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
