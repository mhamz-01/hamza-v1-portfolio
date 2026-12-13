import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import TrendChart from "@/components/dashboard/TrendChart";
import ExcludeMe from "@/components/dashboard/ExcludeMe";
import DashHeader from "@/components/dashboard/DashHeader";
import { getSession } from "@/lib/dashboard/auth";
import {
  RANGES, apiConfigured, getActive, getEventValues, getMetric, getSeries, getStats, toRange,
  type Row, type Stats,
} from "@/lib/dashboard/umami-api";

export const dynamic = "force-dynamic";

/* ---------- formatting ---------- */

const n = (v: number) => v.toLocaleString("en-US");
const pct = (v: number) => `${Math.round(v * 100)}%`;
const dur = (s: number) => (s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`);
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const country = (c: string) => { try { return c ? regions.of(c.toUpperCase()) ?? c : "Unknown"; } catch { return c || "Unknown"; } };
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : "Unknown");
// Start a request now, resolve to null if it fails, so a panel can show "couldn't load" instead of crashing the page.
const safe = <T,>(p: Promise<T>): Promise<T | null> => p.then((v) => v, () => null);

/* ---------- pieces ---------- */

function Tile({ label, value, cur, prev, better = "up" }: { label: string; value: string; cur: number; prev: number | null; better?: "up" | "down" }) {
  const change = prev && prev > 0 ? (cur - prev) / prev : null;
  const good = change === null ? null : better === "up" ? change >= 0 : change <= 0;
  return (
    <div className="kpi">
      <p className="label">{label}</p>
      <p className="kpi-value">{value}</p>
      <p className={`kpi-change${good === null ? "" : good ? " is-good" : " is-bad"}`}>
        {change === null ? "no earlier data" : <>{change >= 0 ? "▲" : "▼"} {pct(Math.abs(change))} <span>vs previous period</span></>}
      </p>
    </div>
  );
}

function Bars({ title, rows, label = (s: string) => s || "Unknown", empty = "Nothing yet." }: { title: string; rows: Row[] | null; label?: (s: string) => string; empty?: string }) {
  const max = Math.max(1, ...(rows ?? []).map((r) => r.value));
  return (
    <section className="panel">
      <h2 className="panel-title">{title}</h2>
      {rows === null ? <p className="dash-empty">Couldn’t load this right now.</p>
        : rows.length === 0 ? <p className="dash-empty">{empty}</p>
        : (
          <ol className="bars">
            {rows.map((r) => (
              <li key={r.label} title={`${label(r.label)}: ${n(r.value)}`}>
                <span className="bars-fill" style={{ width: `${(r.value / max) * 100}%` }} aria-hidden="true" />
                <span className="bars-label">{label(r.label)}</span>
                <span className="bars-value">{n(r.value)}</span>
              </li>
            ))}
          </ol>
        )}
    </section>
  );
}


function Skeleton({ title, h = 160 }: { title?: string; h?: number }) {
  return (
    <section className="panel" aria-busy="true">
      {title && <h2 className="panel-title">{title}</h2>}
      <div className="skel" style={{ height: h }} />
    </section>
  );
}

async function Live({ p }: { p: Promise<number | null> }) {
  const live = await p;
  if (live === null) return null;
  return <span className="dash-live label"><span className="dot dot-live" aria-hidden="true" />{n(live)} on the site now</span>;
}

async function Kpis({ stats, prev }: { stats: Promise<Stats | null>; prev: Promise<Stats | null> }) {
  const [s, p] = await Promise.all([stats, prev]);
  if (!s) return <p className="panel dash-empty">Couldn’t load the numbers from Umami. Check that your Umami app is up and that <code>UMAMI_API_KEY</code> is right (made as the view-only user, who can see this website).</p>;
  return (
    <div className="kpis">
      <Tile label="Visitors" value={n(s.visitors)} cur={s.visitors} prev={p?.visitors ?? null} />
      <Tile label="Page views" value={n(s.pageviews)} cur={s.pageviews} prev={p?.pageviews ?? null} />
      <Tile label="Visits" value={n(s.visits)} cur={s.visits} prev={p?.visits ?? null} />
      <Tile label="Bounce rate" value={s.visits ? pct(s.bounces / s.visits) : "–"} cur={s.visits ? s.bounces / s.visits : 0} prev={p && p.visits ? p.bounces / p.visits : null} better="down" />
      <Tile label="Avg. visit" value={s.visits ? dur(s.totaltime / s.visits) : "–"} cur={s.visits ? s.totaltime / s.visits : 0} prev={p && p.visits ? p.totaltime / p.visits : null} />
    </div>
  );
}

async function Trend({ series, unit }: { series: Promise<Awaited<ReturnType<typeof getSeries>> | null>; unit: "hour" | "day" }) {
  const sr = await series;
  return (
    <section className="panel">
      <h2 className="panel-title">Visitors and page views</h2>
      {sr ? <TrendChart visitors={sr.visitors} pageviews={sr.pageviews} unit={unit} /> : <p className="dash-empty">Couldn’t load this right now.</p>}
    </section>
  );
}

async function Funnel({ stats, events }: { stats: Promise<Stats | null>; events: Promise<Row[] | null> }) {
  const [s, evs] = await Promise.all([stats, events]);
  const ev = evs ?? [];
  const count = (name: string) => ev.find((e) => e.label === name)?.value ?? 0;
  const funnel = s ? [
    { label: "Visitors", value: s.visitors },
    { label: "Opened booking", value: count("book-call-open") },
    { label: "Sent to Calendly", value: count("booking-handoff") },
  ] : null;
  return (
    <section className="panel">
      <h2 className="panel-title">From visit to booked call</h2>
      {funnel ? (
        <ol className="funnel">
          {funnel.map((f, i) => (
            <li key={f.label}>
              <div className="funnel-row">
                <span>{f.label}</span>
                <span className="funnel-num">{n(f.value)}{i > 0 && funnel[0].value > 0 && <em>{pct(f.value / funnel[0].value)} of visitors</em>}</span>
              </div>
              <span className="funnel-track"><span style={{ width: `${funnel[0].value ? Math.max(f.value ? 1.5 : 0, (f.value / funnel[0].value) * 100) : 0}%` }} /></span>
            </li>
          ))}
        </ol>
      ) : <p className="dash-empty">Couldn’t load this right now.</p>}
      <p className="dash-note">“Opened booking” counts each time the booking window opened, so one person can count more than once.</p>
      <dl className="mini">
        <div><dt>Email copied</dt><dd>{n(count("email-copied"))}</dd></div>
        <div><dt>Email written</dt><dd>{n(count("email-write"))}</dd></div>
        <div><dt>Calendar in new tab</dt><dd>{n(count("calendar-new-tab"))}</dd></div>
        <div><dt>Read his story</dt><dd>{n(count("read-story"))}</dd></div>
      </dl>
    </section>
  );
}

/** One ranked list that loads on its own: shows a skeleton until its data arrives. */
function Ranked({ title, rows, label, empty }: { title: string; rows: Promise<Row[] | null>; label?: (s: string) => string; empty?: string }) {
  return (
    <Suspense fallback={<Skeleton title={title} />}>
      <RankedRows title={title} rows={rows} label={label} empty={empty} />
    </Suspense>
  );
}
async function RankedRows({ title, rows, label, empty }: { title: string; rows: Promise<Row[] | null>; label?: (s: string) => string; empty?: string }) {
  return <Bars title={title} rows={await rows} label={label} empty={empty} />;
}

/* ---------- page ---------- */

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/dashboard/login");

  const range = toRange((await searchParams).range);
  const R = RANGES[range];
  const endAt = Date.now();
  const startAt = endAt - R.ms;

  const header = (live?: Promise<number | null>) => (
    <DashHeader
      current="analytics"
      right={live && <Suspense fallback={null}><Live p={live} /></Suspense>}
    >
      <nav className="dash-ranges" aria-label="Time range">
        {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((k) => (
          <Link key={k} href={`/dashboard?range=${k}`} className={k === range ? "is-on" : ""} aria-current={k === range ? "page" : undefined}>{k}</Link>
        ))}
      </nav>
    </DashHeader>
  );

  if (!apiConfigured()) {
    return (
      <main id="main" className="dash">
        <ExcludeMe />
        {header()}
        <section className="panel dash-setup">
          <h1>Connect Umami</h1>
          <p>You’re signed in, but the dashboard can’t read your numbers yet. Sign in to Umami as your <b>view-only</b> user, create an API key under <b>Settings → API keys</b>, add it to your host’s environment variables as <code>UMAMI_API_KEY</code>, then redeploy. The README’s “Analytics” section has the steps.</p>
        </section>
      </main>
    );
  }

  // Start every request now, without awaiting. Each panel awaits only what it needs,
  // so the page shell is sent straight away and the panels stream in as their data lands.
  const stats = safe(getStats(startAt, endAt));
  const prev = safe(getStats(startAt - R.ms, startAt));
  const live = safe(getActive());
  const series = safe(getSeries(startAt, endAt, R.unit));
  const pages = safe(getMetric("path", startAt, endAt, 10));
  const referrers = safe(getMetric("referrer", startAt, endAt, 8));
  const countries = safe(getMetric("country", startAt, endAt, 8));
  const devices = safe(getMetric("device", startAt, endAt, 5));
  const browsers = safe(getMetric("browser", startAt, endAt, 5));
  const events = safe(getMetric("event", startAt, endAt, 20));
  const bookFrom = safe(getEventValues("book-call-open", "from", startAt, endAt));

  return (
    <main id="main" className="dash">
      <ExcludeMe />
      {header(live)}

      <h1 className="dash-title">Last {R.label}</h1>

      {/* headline numbers */}
      <Suspense fallback={<div className="kpis" aria-busy="true">{Array.from({ length: 5 }, (_, i) => <div key={i} className="kpi skel" style={{ height: 96 }} />)}</div>}>
        <Kpis stats={stats} prev={prev} />
      </Suspense>

      {/* over time */}
      <Suspense fallback={<Skeleton title="Visitors and page views" h={220} />}>
        <Trend series={series} unit={R.unit} />
      </Suspense>

      {/* visitors -> bookings */}
      <div className="dash-two">
        <Suspense fallback={<Skeleton title="From visit to booked call" h={240} />}>
          <Funnel stats={stats} events={events} />
        </Suspense>
        <Ranked title="Where bookings were opened" rows={bookFrom} empty="No booking opens yet." />
      </div>

      {/* what people read, and where they come from */}
      <div className="dash-two">
        <Ranked title="Top pages" rows={pages} />
        <Ranked title="Where visitors come from" rows={referrers} label={(r) => r || "Direct / unknown"} />
      </div>
      <div className="dash-three">
        <Ranked title="Countries" rows={countries} label={country} />
        <Ranked title="Devices" rows={devices} label={cap} />
        <Ranked title="Browsers" rows={browsers} label={cap} />
      </div>
      <Ranked title="All events" rows={events} empty="No events yet." />

      <p className="dash-foot label">Data from Umami · refreshed at most once a minute · signed in until {new Date(session.exp * 1000).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" })} UTC</p>
    </main>
  );
}
