/**
 * Posts: stored in Neon Postgres (database "portfolio"), written in /dashboard/writing.
 * SERVER ONLY. The connection string is a secret: DATABASE_URL, no NEXT_PUBLIC_ prefix.
 *
 * Without DATABASE_URL (e.g. the static export, or local dev before setup), the site falls back
 * to the hand-written posts in content/site.ts, read-only.
 *
 * The table is created on first use. The first time, the hand-written posts are copied in as
 * drafts so nothing is lost; after that, the database is the only source.
 */
import { neon } from "@neondatabase/serverless";
import { writings } from "@/content/site";

if (typeof window !== "undefined") throw new Error("lib/posts is server-only");

export type Post = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  date: string; // yyyy-mm-dd
  published: boolean;
  updatedAt: number; // ms
};

const URL = process.env.DATABASE_URL || "";
export const postsConfigured = () => URL.length > 0;

const sql = URL ? neon(URL) : null;

let ready: Promise<void> | null = null;
function ensure() {
  ready ??= (async () => {
    const [{ exists }] = (await sql!`select to_regclass('public.posts') is not null as exists`) as { exists: boolean }[];
    if (exists) return;
    await sql!`
      create table if not exists posts (
        id uuid primary key default gen_random_uuid(),
        slug text not null unique,
        title text not null default '',
        summary text not null default '',
        body text not null default '',
        date date not null default (now() at time zone 'utc')::date,
        published boolean not null default false,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`;
    // first run only: bring the hand-written posts over as drafts
    for (const w of writings) {
      await sql!`insert into posts (slug, title, summary, body, date, published)
        values (${w.slug}, ${w.title}, ${w.summary}, ${w.body.join("\n\n")}, ${w.date}, false)
        on conflict (slug) do nothing`;
    }
  })().catch((e) => { ready = null; throw e; });
  return ready;
}

type Row = { id: string; slug: string; title: string; summary: string; body: string; date: string; published: boolean; updated_ms: string };
const toPost = (r: Row): Post => ({ ...r, updatedAt: Number(r.updated_ms) });
const fallback = (): Post[] =>
  writings.map((w, i) => ({ id: `site-${i}`, slug: w.slug, title: w.title, summary: w.summary, body: w.body.join("\n\n"), date: w.date, published: w.published, updatedAt: 0 }));

const byDateDesc = (a: Post, b: Post) => b.date.localeCompare(a.date) || b.updatedAt - a.updatedAt;

/** Every post, newest first. `publishedOnly` for anything the public sees. */
export async function listPosts({ publishedOnly }: { publishedOnly: boolean }): Promise<Post[]> {
  if (!sql) return fallback().filter((p) => !publishedOnly || p.published).sort(byDateDesc);
  await ensure();
  const rows = (await sql`
    select id, slug, title, summary, body, to_char(date, 'YYYY-MM-DD') as date, published,
           (extract(epoch from updated_at) * 1000)::bigint as updated_ms
    from posts
    where ${publishedOnly} = false or published = true
    order by date desc, updated_at desc`) as Row[];
  return rows.map(toPost);
}

export async function getPublishedPost(slug: string): Promise<Post | null> {
  return (await listPosts({ publishedOnly: true })).find((p) => p.slug === slug) ?? null;
}

/** The posts either side of this one, by date (published only). */
export async function neighbours(slug: string) {
  const live = await listPosts({ publishedOnly: true });
  const i = live.findIndex((p) => p.slug === slug);
  return { newer: i > 0 ? live[i - 1] : null, older: i >= 0 && i < live.length - 1 ? live[i + 1] : null };
}

/* ---------- writes (dashboard only; callers must check the session first) ---------- */

const need = () => { if (!sql) throw new Error("DATABASE_URL is not set"); return sql; };

export async function getPostById(id: string): Promise<Post | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = need(); await ensure();
  const rows = (await db`
    select id, slug, title, summary, body, to_char(date, 'YYYY-MM-DD') as date, published,
           (extract(epoch from updated_at) * 1000)::bigint as updated_ms
    from posts where id = ${id}`) as Row[];
  return rows[0] ? toPost(rows[0]) : null;
}

export async function slugTaken(slug: string, exceptId?: string) {
  const db = need(); await ensure();
  const rows = (await db`select 1 from posts where slug = ${slug} and id <> coalesce(${exceptId ?? null}::uuid, '00000000-0000-0000-0000-000000000000'::uuid) limit 1`) as unknown[];
  return rows.length > 0;
}

export async function createDraft(): Promise<string> {
  const db = need(); await ensure();
  const slug = `untitled-${Date.now().toString(36)}`;
  const [{ id }] = (await db`insert into posts (slug) values (${slug}) returning id`) as { id: string }[];
  return id;
}

export type PostInput = { slug: string; title: string; summary: string; body: string; date: string };

export async function updatePost(id: string, input: PostInput, published?: boolean) {
  const db = need(); await ensure();
  const rows = (await db`
    update posts set slug = ${input.slug}, title = ${input.title}, summary = ${input.summary}, body = ${input.body},
      date = ${input.date}::date, published = coalesce(${published ?? null}::boolean, published), updated_at = now()
    where id = ${id}
    returning (extract(epoch from updated_at) * 1000)::bigint as updated_ms, published`) as { updated_ms: string; published: boolean }[];
  if (!rows[0]) throw new Error("Post not found");
  return { updatedAt: Number(rows[0].updated_ms), published: rows[0].published };
}

export async function setPublished(id: string, published: boolean) {
  const db = need(); await ensure();
  await db`update posts set published = ${published}, updated_at = now() where id = ${id}`;
}

export async function deletePost(id: string) {
  const db = need(); await ensure();
  const rows = (await db`delete from posts where id = ${id} returning slug`) as { slug: string }[];
  return rows[0]?.slug ?? null;
}
