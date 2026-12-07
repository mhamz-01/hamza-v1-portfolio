import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReadProgress from "@/components/ReadProgress";
import { person, writings } from "@/content/site";
import { articleGraph, toJsonLd } from "@/lib/structured-data";
import { formatDate, neighbours, readingTime, toBlocks } from "@/lib/writing";

// Every post gets its own page. Drafts are noindexed (below) and left out of the sitemap.
export const dynamicParams = false;

export function generateStaticParams() {
  return writings.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const w = writings.find((x) => x.slug === slug);
  if (!w) return {};
  return {
    title: w.title,
    description: w.summary,
    alternates: { canonical: `/writing/${w.slug}/` },
    openGraph: { type: "article", title: w.title, description: w.summary, publishedTime: w.date, authors: [person.name] },
    robots: w.published ? undefined : { index: false, follow: true },
  };
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = writings.find((x) => x.slug === slug);
  if (!w) notFound();
  const ld = articleGraph(w.slug);
  const blocks = toBlocks(w.body);
  const minutes = readingTime(w.body);
  const { newer, older } = neighbours(w.slug, w.published);

  return (
    <main id="main" className="article">
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(ld) }} />}
      <ReadProgress />
      <article className="post-wrap">
        <header className="post-head">
          <Link className="back" href="/writing/">← Writing</Link>
          <p className="post-meta label">
            <time dateTime={w.date}>{formatDate(w.date)}</time>
            <span aria-hidden="true">·</span>
            <span>{minutes} min read</span>
            {!w.published && <><span aria-hidden="true">·</span><span className="c-signal">Draft</span></>}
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

        {!w.published && (
          <p className="post-draft-note">
            <span className="label c-signal">Draft</span> This post isn’t published yet. It’s hidden from search engines until it is.
          </p>
        )}

        <div className="post-body">
          {blocks.map((b, i) =>
            b.type === "h2" ? <h2 key={i} id={b.id}>{b.text}</h2>
            : b.type === "quote" ? <blockquote key={i}><p>{b.text}</p></blockquote>
            : <p key={i}>{b.text}</p>,
          )}
        </div>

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
