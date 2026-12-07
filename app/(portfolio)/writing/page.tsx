import type { Metadata } from "next";
import Link from "next/link";
import { person, writings } from "@/content/site";
import { formatDate, readingTime } from "@/lib/writing";

export const metadata: Metadata = {
  title: "Writing",
  description: `Notes by ${person.name} on building for clients, shipping fast and working with AI.`,
  alternates: { canonical: "/writing/" },
};

export default function WritingIndex() {
  const sorted = [...writings].sort((a, b) => Number(b.published) - Number(a.published) || b.date.localeCompare(a.date));
  return (
    <main id="main" className="article">
      <div className="post-wrap is-wide">
        <header className="post-head">
          <Link className="back" href="/">← {person.name}</Link>
          <p className="label post-meta">Writing</p>
          <h1>Notes from building.</h1>
          <p className="post-lede">On understanding what clients need, designing systems that hold up, and working with AI without losing judgment.</p>
        </header>
        <ul className="posts">
          {sorted.map((w) => (
            <li key={w.slug}>
              <Link href={`/writing/${w.slug}/`} className={`post${w.published ? "" : " is-draft"}`}>
                {w.published
                  ? <time className="label" dateTime={w.date}>{formatDate(w.date)}</time>
                  : <span className="label">Draft</span>}
                <span className="post-title">{w.title}</span>
                <span className="post-sum">{w.summary} {w.published && <span className="post-time">· {readingTime(w.body)} min read</span>}</span>
                <span className="arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
