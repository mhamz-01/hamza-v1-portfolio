import type { Metadata } from "next";
import Link from "next/link";
import StoryFX from "@/components/StoryFX";
import ReasonVisual from "@/components/ReasonVisual";
import { person, story, workflow, whyHire, whyIntro } from "@/content/site";
import "./about.css";

export const metadata: Metadata = {
  title: "About",
  description: `The story of ${person.name}: a student curious about how systems work, who stepped in to build them and keeps reading concepts so he can judge what AI agents build.`,
  alternates: { canonical: "/about/" },
};

export default function About() {
  return (
    <>
      <header className="topbar">
        <Link href="/" className="wordmark" aria-label={`${person.name}, home`}>HAMZA</Link>
        <nav aria-label="Primary" className="topnav">
          <Link href="/about/#why">Why hire</Link>
          <Link href="/#work">Products</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/writing/">Writing</Link>
        </nav>
        <Link href="/#book" className="btn btn-signal" data-umami-event="book-call-click" data-umami-event-from="about-topbar">Book a call</Link>
      </header>
      <StoryFX />

      <main id="main" className="story-page">
        {/* opening */}
        <section className="wrap story-open" aria-labelledby="story-title">
          <Link className="back" href="/">← {person.name}</Link>
          <p className="label">About Hamza</p>
          <h1 id="story-title">The short story.</h1>
          <p className="story-open-lede">From curious about how systems work, to building them, to judging what AI agents build.</p>
          <p className="story-cue label" aria-hidden="true">Scroll to read</p>
        </section>

        {/* chapters */}
        <div className="wrap chapters">
          <div className="story-line" aria-hidden="true"><span /></div>
          <ol className="chapter-list">
            {story.map((c) => (
              <li key={c.k} className="chapter" data-story>
                <p className="chapter-meta label"><span className="chapter-n">{c.k}</span> {c.tag}</p>
                <h2>{c.title}</h2>
                {c.body.map((p, i) => <p key={i} className="chapter-body">{p}</p>)}
              </li>
            ))}
          </ol>
        </div>

        {/* where the story lands: why hire him (moved here from the home page) */}
        <section id="why" className="wrap story-close" aria-labelledby="close-title">
          <div data-story>
            <p className="label c-signal">Why hire Hamza</p>
            <h2 id="close-title">Every step, from requirement to production.</h2>
            <p className="story-why-lede">{whyIntro.lines[0]} {whyIntro.lines[2]}</p>
            <p className="story-flow">
              {workflow.map((s, i) => (
                <span key={i}>{s.split(/[:,.]/)[0]}</span>
              ))}
            </p>
          </div>

          {/* the four Why-hire reasons, composed as cards; each diagram plays as its card comes in */}
          <ul className="rcards story-cards">
            {whyHire.map((r, i) => (
              <li key={r.k} className="rcard is-active" data-story data-play>
                <div className="rcard-visual" aria-hidden="true"><ReasonVisual i={i} /></div>
                <span className="label c-signal">{r.k}</span>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </li>
            ))}
          </ul>

          <div className="story-cta" data-story>
            <p>Have something that needs building?</p>
            <div>
              <Link href="/#book" className="btn btn-signal" data-umami-event="book-call-click" data-umami-event-from="about-end">Book a call</Link>
              <Link href="/#work" className="btn">See the work</Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
