import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PostBody from "@/components/PostBody";
import ReadProgress from "@/components/ReadProgress";
import { person } from "@/content/site";
import { formatDate, readingTime } from "@/lib/post-format";
import { getPublishedPost, listPosts, neighbours } from "@/lib/posts";
import { articleGraph, toJsonLd } from "@/lib/structured-data";

// Published posts only. Drafts stay private in the dashboard (it has its own live preview).
// Pages are built ahead of time and refreshed the moment you publish or update in the dashboard;
// a post published after the last deploy is built on its first visit.
export async function generateStaticParams() {
  const params = (await listPosts({ publishedOnly: true })).map((p) => ({ slug: p.slug }));
  // The static export refuses an empty list, so while nothing is published it gets one
  // placeholder address that just shows "not found". Server hosts (Vercel) don't need it.
  if (!params.length && process.env.STATIC_EXPORT === "1") return [{ slug: "coming-soon" }];
  return params;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const w = await getPublishedPost((await params).slug);
  if (!w) return {};
  return {
    title: w.title,
    description: w.summary,
    alternates: { canonical: `/writing/${w.slug}/` },
    openGraph: { type: "article", title: w.title, description: w.summary, publishedTime: w.date, authors: [person.name] },
  };
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const w = await getPublishedPost((await params).slug);
  if (!w) notFound();
  const ld = articleGraph(w);
  const { newer, older } = await neighbours(w.slug);

  return (
    <main id="main" className="article">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(ld) }} />
      <ReadProgress />
      <article className="post-wrap">
        <header className="post-head">
          <Link className="back" href="/writing/">← Writing</Link>
          <p className="post-meta label">
            <time dateTime={w.date}>{formatDate(w.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{readingTime(w.body)} min read</span>
          </p>
          <h1>{w.title}</h1>
          <p className="post-lede">{w.summary}</p>
          <p className="post-byline">
            <span className="post-avatar" aria-hidden="true">H</span>
            <span>
              <Link href="/about/">{person.name}</Link>
              <span className="post-role">{person.jobTitle}</span>
            </span>
          </p>
        </header>

        <PostBody body={w.body} />

        <footer className="post-foot">
          <div className="post-author">
            <span className="post-avatar" aria-hidden="true">H</span>
            <div>
              <p className="label">Written by</p>
              <p className="post-author-name">{person.name}</p>
              <p className="post-author-bio">{person.jobTitle}. {person.tagline}</p>
              <Link href="/about/" className="post-link">Read his story →</Link>
            </div>
          </div>

          {(newer || older) && (
            <nav className="post-nav" aria-label="More writing">
              {older ? (
                <Link href={`/writing/${older.slug}/`} className="post-nav-item">
                  <span className="label">← Older</span>
                  <span className="post-nav-title">{older.title}</span>
                </Link>
              ) : <span />}
              {newer && (
                <Link href={`/writing/${newer.slug}/`} className="post-nav-item is-next">
                  <span className="label">Newer →</span>
                  <span className="post-nav-title">{newer.title}</span>
                </Link>
              )}
            </nav>
          )}

          <div className="post-cta">
            <p>Have something that needs building?</p>
            <div>
              <Link href="/#book" className="btn btn-signal" data-umami-event="book-call-click" data-umami-event-from="post-end">Book a call</Link>
              <Link href="/writing/" className="btn">All writing</Link>
            </div>
          </div>
        </footer>
      </article>
    </main>
  );
}
