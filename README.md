# Muhammad Hamza — portfolio

Next.js 16 (App Router) · Three.js · GSAP · Hamza Brand System (Doto, Funnel Display, Funnel Sans, Departure Mono).

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (Vercel or any Node host)
npm run export     # static copy in ./out (any static host)
```

Set your domain before deploying (used for canonical URLs, sitemap, JSON-LD and llms.txt):

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

## Edit content

Everything lives in **`content/site.ts`**: profile, why-hire intro and points, about story, stack, products, experience, certifications, writing, quick answers.
Anything in `[brackets]` is a placeholder. Placeholders are left out of the structured data and llms.txt automatically, but they still show on the page, so fill them in before launch.

- Products: replace the three `[Product N]` entries (name, problem, summary, stack, phases owned, outcome with a number).
- Writing: write and publish posts in the dashboard at `/dashboard/writing` (see "Dashboard" below). Drafts are private; only published posts get a page.
- Stack: keep only what Hamza actually uses; remove the `[...?]` guesses.

## SEO and AEO (answer engines)

- `app/layout.tsx`: title, description, canonical, Open Graph (profile), Twitter card, robots.
- `app/(portfolio)/opengraph-image.png`: social preview (re-capture after the hero changes).
- `lib/structured-data.ts`: one JSON-LD `@graph` with WebSite, ProfilePage, Person (job, employer, skills, credentials, sameAs), experience as roles, products as an ItemList, and FAQPage.
- Quick answers block on the page mirrors the FAQPage data, written as direct, quotable answers.
- `/llms.txt` and `/llms-full.txt`: plain-text profile for LLM crawlers (llmstxt.org format).
- `/robots.txt`: allows search engines and AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and others).
- `/sitemap.xml`: home, writing, published posts.
- Every word is server-rendered HTML; animations only style what is already there.

After launch: verify the domain in Google Search Console and Bing Webmaster Tools, submit the sitemap, and run the page through Google's Rich Results Test.

## Analytics (Umami)

Visitor counts and actions go to [Umami](https://umami.is): no cookies, so no consent banner. Umami is self-hosted: its own Vercel project, storing data in a free Neon Postgres database.

```
browser ──► this site /stats/* (rewrite) ──► Umami app (Vercel) ──► Neon Postgres
/dashboard (server) ──► Umami API, signed in as a view-only user ──┘
```

1. Your Umami (`https://umami-analytics-lerl.vercel.app`), its website ID and the counted domain (`hamza-01.space`) are the defaults in `lib/analytics.ts`. Override with `NEXT_PUBLIC_UMAMI_HOST` / `NEXT_PUBLIC_UMAMI_WEBSITE_ID` / `NEXT_PUBLIC_UMAMI_DOMAINS` if they change.
2. Got a custom domain later? Add it to `NEXT_PUBLIC_UMAMI_DOMAINS` (and set `NEXT_PUBLIC_SITE_URL`), or visits on it won't be counted.
3. The script only loads in production builds, so `npm run dev` never counts as a visit.

- `components/Analytics.tsx`: loads the script, from `app/(portfolio)/layout.tsx` (portfolio pages only; the dashboard isn't tracked).
- `lib/analytics.ts`: settings and `track()` for custom events.
- `next.config.ts`: on a server host (Vercel) the script is served from `/stats/` on your own domain, so ad blockers miss it more often. The static export loads it from Umami directly.

Events you'll see in Umami → Events:

| Event | When | Extra data |
|---|---|---|
| `book-call-open` | the booking window opens | `from`: contact, topbar, other-page |
| `booking-completed` | Calendly confirms a booking | |
| `book-call-click` | a Book a call link on another page | `from`: about-topbar, about-end, project-topbar, project-end, writing-topbar, post-end |
| `email-copied` | the email address is copied | |
| `email-write` | "Write an email" / "email instead" | `from`: contact, booking-window |
| `calendar-new-tab` | the calendar is opened in a new tab | |
| `read-story` | a link to /about/ from the home page | `from`: home-why, home-nav |

## Bookings (our calendar on top of Calendly)

"Book a call" opens our own calendar: the visitor picks a day and a time (in their own time zone), adds name, email and what it is about, and the booking is made **directly in your Calendly** through its API. Calendly then sends the invite and confirmation emails to both of you (no custom email domain needed), blocks the time in your calendar and handles reschedule / cancel. Your availability, call length, location (Meet/Zoom) and questions stay managed in Calendly.

Setup (one time):
1. Calendly → Integrations & apps → API & Webhooks → **Personal Access Token** → generate one.
2. Add it as `CALENDLY_TOKEN` in Vercel (Settings → Environment Variables) and redeploy. Optional: `CALENDLY_EVENT_TYPE` (the event type URI) if you have several event types; by default the one in `content/site.ts` (`person.calendly`, "30min") is used.
3. Keep that event type free (no payment) and its location set (e.g. Google Meet).

If the token is missing or Calendly refuses a request, the calendar shows a button that opens your Calendly page with the chosen time, name and email already filled in, so nobody is stuck.

## Private proposals (/dashboard/proposals)

Make a proposal in the dashboard (every section is optional; empty ones are hidden), copy its private link (`/proposal/<long random token>/`) and send it to one person. The page is noindex, outside the public site's analytics, and the link can be switched off or replaced at any time. Each proposal has its own tracking in the dashboard: opened, last seen, how far they read, time spent, and which buttons they clicked. Stored in Neon (`proposals`, `proposal_events`, created on first use). Your own signed-in previews, bots and link previews aren't counted.

## Dashboard (private, /dashboard)

Your own analytics page: visitors, page views, visit → booked-call funnel, top pages, sources, countries, devices, events. It reads from Umami's API and needs a server host (Vercel); the static export leaves it out.

**Set up**

1. `npm run dashboard:setup`: choose a password (and, recommended, an authenticator-app code). It prints `DASHBOARD_PASSWORD_HASH`, `DASHBOARD_SESSION_SECRET` and optionally `DASHBOARD_TOTP_SECRET`.
2. In your Umami, create a **view-only** user that can see the website, sign in as that user, and create an API key (Settings → API keys) → `UMAMI_API_KEY`. A key carries its creator's access, so never make it as admin. (Alternative: `UMAMI_USERNAME` + `UMAMI_PASSWORD` of that user.)
3. Put all of them in `.env.local` (local) and in Vercel → Settings → Environment Variables (live). Redeploy.
4. Open `/dashboard/login`.

**Writing (`/dashboard/writing`)**

Posts live in Neon Postgres (database `portfolio`, table `posts`, created on first use). Set `DATABASE_URL` to that database's pooled connection string.

- **New post** opens the editor: title, summary, then the post. Drafts autosave and stay private.
- **Publish** puts it live instantly: the post page, /writing, the home page list, the sitemap and llms.txt refresh on their own, with no redeploy.
- A published post only changes when you press **Update**, so half-finished edits never go live. **Unpublish** makes it a draft again.
- Formatting: `## Heading`, `**bold**`, `*italic*`, `[link](https://…)`, `> quote`, `- list`, `1. list`, ``` code ```, `---`. The toolbar and Ctrl/⌘ + B / I / K / S do the same. The preview uses the same renderer as the live page.
- Files: `lib/posts.ts` (database), `lib/post-format.ts` + `components/PostBody.tsx` (format, shared by site and preview), `lib/dashboard/post-actions.ts` (save/publish/delete, each checks the session), `components/dashboard/PostEditor.tsx`.
- Without `DATABASE_URL` (e.g. the static export) the site shows the posts in `content/site.ts` instead; the first database run copies those in as drafts.

**How it's secured**

- Only a salted scrypt hash of the password is stored; the password itself is never kept anywhere.
- Optional authenticator code (TOTP); a code can't be reused.
- Session: a signed cookie (HMAC-SHA256), `HttpOnly`, `Secure`, `SameSite=Strict`, `__Host-` prefix, 8 hours. Running setup again (new password) or changing `DASHBOARD_SESSION_SECRET` signs every session out.
- Login is a server action: Next.js rejects posts from other origins. Attempts are limited (5 per IP, 25 in total per 15 minutes, per server instance), every failure waits ~0.5–1 s, and the error never says which part was wrong.
- The Umami credentials and the dashboard secrets are server-only (no `NEXT_PUBLIC_`), so they never reach a browser.
- `/dashboard` sends `noindex`, `no-store`, no-framing and a strict referrer policy, and is disallowed in robots.txt.
- Missing or malformed settings fail closed: nobody can sign in.
- Signing in also stops your own browser being counted in Umami.

Files: `app/(dashboard)/` (pages, layout, styles; `*.admin.tsx`), `components/dashboard/*` (form, chart), `lib/dashboard/auth.ts` (password, code, session, limits), `lib/dashboard/actions.ts` (sign in/out), `lib/dashboard/umami-api.ts` (data), `scripts/dashboard-setup.mjs`.

## Motion

- `components/DotField.tsx`: one fixed Three.js dot field that morphs per section (sphere → wall → ring → terrain → helix → cloud → sphere).
- `components/ScrollFX.tsx`: GSAP ScrollTrigger: hero arrival, section reveals, why-hire diagrams, stack rows, horizontal products, timeline, section rail.
- All motion is off under `prefers-reduced-motion`.
"# hamza-v1-portfolio" 
