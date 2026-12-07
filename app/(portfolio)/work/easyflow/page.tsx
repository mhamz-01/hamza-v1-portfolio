import type { Metadata } from "next";
import Link from "next/link";
import BrowserShots from "@/components/BrowserShots";
import ModuleTour, { type Module } from "@/components/project/ModuleTour";
import { ProjectCrumb, ProjectEnd } from "@/components/project/ProjectEnd";
import { products, isPlaceholder, projectHref, type Phase } from "@/content/site";
import { projectGraph, toJsonLd } from "@/lib/structured-data";

const p = products.find((x) => x.slug === "easyflow")!;
const f = p.featured!;

export const metadata: Metadata = {
  title: `${p.name}: ${f.tagline.replace(/\.$/, "")}`,
  description: `${p.summary} Built with ${p.stack.join(", ")}.`,
  alternates: { canonical: projectHref(p.slug) },
  openGraph: { title: `${p.name}, a product by Muhammad Hamza`, description: p.summary, images: [{ url: f.images[0].src, width: f.images[0].w, height: f.images[0].h, alt: f.images[0].alt }] },
};

const phaseLabel: Record<Phase, string> = { discover: "Discover", design: "Design", build: "Build", ship: "Ship" };

// The four tools a small team usually stitches together, plus the noise of the "do everything" ones (decorative, it scatters on scroll)
const clutter = [
  "Tasks app", "Docs app", "Whiteboard app", "Chat app", "4 logins", "4 billing seats", "4 permission models",
  "Pasted links", "Custom fields", "Automations ▾", "Views ▾", "Integrations", "Permission schemes", "Templates ▾", "Admin", "Lost context",
];
const core = ["Projects", "Tasks", "Docs", "Whiteboards", "Chat"];

const A = "/work/easyflow-app/";

// One screen per module: a taste, not a manual. All screens use the Nimbus Labs demo workspace.
const modules: Module[] = [
  {
    id: "home", k: "Home", color: "signal",
    line: "Where each day starts: create anything in one click.",
    detail: "Quick-create cards, everything you touched recently, sticky notes, and a live notification feed for invites, assignments and mentions.",
    shot: { src: `${A}home.webp`, alt: "EasyFlow home: quick-create cards for whiteboard, document, tasks and Brain, recent items from two projects, and the notifications panel open" },
  },
  {
    id: "project", k: "Projects", color: "discover",
    line: "One overview per project: health, work and talk.",
    detail: "Task health, the latest tasks, docs and whiteboards, and the project’s chat on one screen. A project can be public to the workspace or private to the members an admin adds.",
    shot: { src: `${A}project.webp`, alt: "EasyFlow project overview for Mobile App Launch: 8 tasks, 38% complete, 2 in progress, 0 overdue, with lists of tasks, docs and whiteboards and recent chat updates" },
  },
  {
    id: "tasks", k: "Tasks", color: "design",
    line: "Table or kanban, with everything attached.",
    detail: "Drag across the board, open a task to see state, assignees, priority and dates, then attach docs, whiteboards, links and a checklist. Assignees get an email.",
    shot: { src: `${A}task-detail.webp`, alt: "EasyFlow task detail open over the kanban board: Build offline queue for job updates, in progress, high priority, two assignees, with attached documents, checklist and links" },
  },
  {
    id: "docs", k: "Docs", color: "build",
    line: "A rich-text editor, shared per document.",
    detail: "Built on Tiptap and published as my own npm package. Each doc can be edit, view or no access for a single person.",
    shot: { src: `${A}doc.webp`, alt: "EasyFlow document editor showing a product requirements doc with problem, goals, a v1.0 scope checklist and success metrics" },
  },
  {
    id: "whiteboards", k: "Whiteboards", color: "ship",
    line: "A freeform canvas next to the work it’s about.",
    detail: "Also published as my own npm package. Same access model as docs, autosaved, with a minimap and a share button.",
    shot: { src: `${A}whiteboard.webp`, alt: "EasyFlow whiteboard: a Sprint 11 retro with Went well, Needs work and Action items columns of sticky cards, the drawing toolbar and a minimap" },
  },
  {
    id: "chat", k: "Chat", color: "discover",
    line: "Channels that know about your work.",
    detail: "A General channel, one per project, and sub-channels like #design or #blockers. Share a task or doc and it arrives as a live card, not a link.",
    shot: { src: `${A}chat.webp`, alt: "EasyFlow chat in the Mobile App Launch channel: messages with a shared task card showing status, priority and due date, and a shared PRD document card" },
  },
  {
    id: "access", k: "Members & roles", color: "design",
    line: "Owner, admin, member or viewer.",
    detail: "Invite by email, set a role, and the rest follows: what someone can see in each project, doc and whiteboard comes from these roles plus per-item overrides.",
    shot: { src: `${A}members.webp`, alt: "EasyFlow workspace members table: five demo members with example.com emails, each set to Admin, Member or Viewer, with an Invite members button" },
  },
];

// The engineering calls worth explaining, from the project write-up
const decisions = [
  {
    k: "Realtime without a socket server",
    problem: "The API runs on stateless Vercel functions, which can’t hold WebSockets open.",
    answer: "A message goes through the REST API (validated, permission-checked, rate-limited to 10 per 10 seconds), lands in Postgres, and a trigger broadcasts it on Supabase Realtime. Browsers subscribe directly and patch their TanStack Query cache.",
  },
  {
    k: "Unread badges that can’t drift",
    problem: "A realtime event can be missed.",
    answer: "Each user keeps one last-read cursor per channel in a table, and the client polls a single unread summary. Realtime only adds speed; it is never the source of truth.",
  },
  {
    k: "Fine-grained access, fast lists",
    problem: "Per-doc overrides could mean one query per row.",
    answer: "A fixed resolution order (admin, then a per-user override, then the creator, then the item’s default) with every override fetched in one batched query. Private projects answer 404, not 403, so they don’t reveal they exist.",
  },
  {
    k: "Removing people without losing history",
    problem: "Most tools either keep showing the person or orphan their work.",
    answer: "Removal flips one status flag. Nothing cascades; their work stays attributed and is badged at display time. Adding them back flips it again.",
  },
  {
    k: "Big files, serverless API",
    problem: "Uploads through a function are slow and capped.",
    answer: "The API hands out presigned Cloudflare R2 URLs, so files go straight from the browser to storage. A nightly Vercel Cron job clears orphaned uploads.",
  },
];

const middleware = `requireAuth (Clerk)
  → attachUserAndWorkspaceId
  → requirePermission("task:update")
  → requireProjectAccess
  → requireDocumentAccess("edit")`;

const roadmap = [
  "Meeting rooms inside chat, over WebRTC",
  "AI meeting notes: summary, decisions and to-dos",
  "An AI project assistant that only sees what you can see",
  "Third-party integrations",
];

export default function EasyFlowPage() {
  return (
    <main id="main" className="pj ef-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(projectGraph(p.slug)) }} />

      {/* HERO: the name, the promise, the product rising off the desk */}
      <section className="ef-hero" aria-labelledby="ef-title">
        <div className="wrap">
          <ProjectCrumb slug={p.slug} />
          <p className="label ef-meta">
            <span className="c-signal">Product · {p.kind ? `${p.kind} · ` : ""}case study</span>
            <span className="users"><span className="dot dot-live" aria-hidden="true" />{p.users}</span>
          </p>
          <h1 id="ef-title" className="ef-name">{p.name}</h1>
          <p className="ef-tag">{f.tagline}</p>
          <div className="pj-actions">
            {p.url && <a className="btn btn-signal" href={p.url} rel="noopener">Visit {p.url.replace(/^https?:\/\//, "")} ↗</a>}
            <a className="btn" href="#ef-modules">Tour the modules</a>
            <a className="btn" href="#ef-build">How it’s built</a>
          </div>
          {p.credits?.map((c) => (
            <p key={c.name} className="label ef-lead-credit">{c.role}: <span>{c.name}</span></p>
          ))}
        </div>
        <div className="wrap ef-shot" data-tilt>
          <BrowserShots shots={f.images} url={p.url || ""} name={p.name} />
        </div>
      </section>

      {/* BRIEF: four facts in one strip */}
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

      {/* THE PROBLEM: clutter on screen, scattered by scroll, leaving only what a team needs */}
      <section className="ef-declutter" aria-labelledby="ef-problem">
        <div className="wrap ef-declutter-in">
          <div className="ef-problem-text">
            <p className="label c-signal">The problem</p>
            <h2 id="ef-problem" className="ef-h2">Four tools for one piece of work.</h2>
            <p className="ef-lead">{f.pain}</p>
            <p className="ef-answer">EasyFlow puts tasks, docs, whiteboards and chat in one app, with one login and one set of permissions.</p>
          </div>
          <div className="ef-stage" aria-hidden="true">
            <div className="ef-noise">
              {clutter.map((c, i) => <span key={c} style={{ ["--i" as string]: i }}>{c}</span>)}
            </div>
            <div className="ef-clean">
              <p className="label">Your workspace</p>
              <ul>{core.map((c) => <li key={c}><span className="sq" />{c}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* THE APPROACH: told as a board, because it's a project tool. Each ticket moves to Done as you scroll */}
      <section className="wrap ef-approach" aria-labelledby="ef-approach-title">
        <p className="label">The approach</p>
        <h2 id="ef-approach-title" className="ef-h2">What EasyFlow does differently</h2>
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
                      <span>EF-{String(i + 1).padStart(2, "0")}</span>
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

      {/* THE MODULES: one real screen each, a taste rather than a manual */}
      <section className="wrap ef-modules" id="ef-modules" aria-labelledby="ef-modules-title">
        <p className="label">The modules</p>
        <h2 id="ef-modules-title" className="ef-h2">A look at each part</h2>
        <p className="pj-lead">Seven areas, one screen each, from a demo workspace. Pick one to see it.</p>
        <div data-reveal><ModuleTour modules={modules} host="easyflow.space" /></div>
      </section>

      {/* INSIDE + BUILT: a checklist that ticks itself, and the architecture with data moving through it */}
      <section className="wrap ef-inside" id="ef-build" aria-label="Features and architecture">
        <div>
          <p className="label">What’s inside</p>
          <h2 className="ef-h2 ef-h2-sm">One workspace, nothing extra</h2>
          <ul className="ef-checks">
            {f.features.map((x) => <li key={x}><span className="ef-box" aria-hidden="true" />{x}</li>)}
          </ul>
        </div>
        <figure className="arch" data-reveal aria-labelledby="ef-arch">
          <figcaption id="ef-arch" className="label">How it’s built</figcaption>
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
          <pre className="pj-code ef-chain" data-file="Every request passes through"><code>{middleware}</code></pre>
        </figure>
      </section>

      {/* DECISIONS: the problems a serverless, permission-heavy app runs into, and the call made on each */}
      <section className="wrap ef-decisions" aria-labelledby="ef-decisions-title">
        <p className="label">Engineering decisions</p>
        <h2 id="ef-decisions-title" className="ef-h2">The hard parts, and the call on each</h2>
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

      {/* CREDITS + NEXT: who led it, and where it goes from here */}
      <section className="wrap ef-team" aria-label="Credits and roadmap">
        {p.credits && p.credits.length > 0 && (
          <div className="ef-credits" data-reveal>
            <p className="label">Credits</p>
            {p.credits.map((c) => (
              <div key={c.name} className="ef-credit">
                <p className="label c-signal">{c.role}</p>
                <p className="ef-credit-name">{c.name}</p>
                <p className="ef-credit-note">{c.note}</p>
              </div>
            ))}
          </div>
        )}
        <div className="ef-next" data-reveal data-delay={0.08}>
          <p className="label">On the roadmap</p>
          <ul>{roadmap.map((r) => <li key={r}><span className="sq" aria-hidden="true" />{r}</li>)}</ul>
        </div>
      </section>

      {!isPlaceholder(p.outcome) && (
        <section className="wrap ef-outcome" aria-label="Outcome"><p className="label">Outcome</p><p>{p.outcome}</p></section>
      )}

      {/* the thread to the open-source work */}
      <section className="wrap" aria-label="Related">
        <Link href={projectHref("easyflow-whiteboard")!} className="ef-spinoff" data-reveal>
          <span className="label c-signal">Spin-off</span>
          <span className="ef-spinoff-t">{f.note}</span>
          <span className="ef-spinoff-go">See the package →</span>
        </Link>
      </section>

      <ProjectEnd slug={p.slug} />
    </main>
  );
}
