import Link from "next/link";
import DotField from "@/components/DotField";
import ScrollFX from "@/components/ScrollFX";
import StreamLine from "@/components/StreamLine";
import RotatingWords from "@/components/RotatingWords";
import ReasonVisual from "@/components/ReasonVisual";
import ContactCTA from "@/components/ContactCTA";
import SystemBuild from "@/components/SystemBuild";
import LaptopMockup from "@/components/LaptopMockup";
import PhoneMockup from "@/components/PhoneMockup";
import StackIcon from "@/components/StackIcon";
import Deck from "@/components/Deck";
import MobileNav from "@/components/MobileNav";
import Faq from "@/components/Faq";
import {
  ossStory,
  projectHref,
  person,
  whyIntro,
  whyHire,
  aboutTeaser,
  story,
  stack,
  products,
  libraries,
  experience,
  faqs,
  sections,
  certifications,
  isPlaceholder,
} from "@/content/site";
import { homeGraph, toJsonLd } from "@/lib/structured-data";
import { formatDate } from "@/lib/post-format";
import { listPosts } from "@/lib/posts";


/** Splits a line into words (for the scroll light-up); phrases in `marks` get a colour class. */
function Words({ text, marks }: { text: string; marks: [string, string][] }) {
  const words = text.split(" ");
  const cls: string[] = new Array(words.length).fill("");
  marks.forEach(([phrase, c]) => {
    const p = phrase.split(" ");
    for (let i = 0; i <= words.length - p.length; i++) {
      if (p.every((w, j) => words[i + j] === w)) p.forEach((_, j) => (cls[i + j] = c));
    }
  });
  return <>{words.map((w, i) => <span key={i} className={`w ${cls[i]}`}>{w}{" "}</span>)}</>;
}
/** A screenshot in a small browser frame, for the overview cards. */
/** "Four", not "4", at the start of a heading. */
const countWord = (n: number) => ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][n] ?? String(n);

function MiniShot({ src, alt, w, h }: { src: string; alt: string; w: number; h: number }) {
  return (
    <div className="mini-shot">
      <span className="mini-bar" aria-hidden="true"><i /><i /><i /></span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
    </div>
  );
}

export default async function Home() {
  const featuredProducts = products.filter((p) => p.featured);
  const latestPosts = (await listPosts({ publishedOnly: true })).slice(0, 3);
  const email = isPlaceholder(person.email) ? null : person.email;
  const calendly = !isPlaceholder(person.calendly) && /^https:\/\/calendly\.com\//.test(person.calendly) ? person.calendly : null;

  // each tool shown once (first area wins), real entries only
  const seenTools = new Set<string>();
  const stackRows = stack
    .map((g) => ({
      group: g.group,
      items: g.items.filter((it) => {
        if (isPlaceholder(it) || seenTools.has(it)) return false;
        seenTools.add(it);
        return true;
      }),
    }))
    .filter((g) => g.items.length);
  const stackTools = stackRows.flatMap((g) => g.items);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(homeGraph()) }} />
      <DotField />
      <ScrollFX />

      <header className="topbar">
        <a href="#top" className="wordmark" aria-label={`${person.name}, home`}>HAMZA</a>
        {/* phones/tablets: current section + jump menu (desktop has the top nav and side rail) */}
        <MobileNav sections={sections} />
        <nav aria-label="Primary" className="topnav">
          <a href="#why">Why hire</a>
          <Link href="/about/" data-umami-event="read-story" data-umami-event-from="home-nav">About</Link>
          <a href="#work">Products</a>
          <a href="#oss">Open source</a>
          <a href="#experience">Experience</a>
          <Link href="/writing/">Writing</Link>
        </nav>
        {/* data-book: glides to the booking calendar */}
        <a href="#book" className="btn btn-signal" data-book="topbar">Book a call</a>
      </header>

      <nav className="rail" aria-label="Sections">
        <div className="rail-track" aria-hidden="true"><span className="rail-fill" /></div>
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}><span className="rail-n">{s.n}</span><span className="rail-label">{s.label}</span></a>
            </li>
          ))}
        </ol>
      </nav>

      <main id="main">
        {/* 00 HERO */}
        <section id="top" className="hero" data-scene="0" aria-labelledby="hero-title">
          <div className="wrap">
            <p className="label" data-hero-in>{person.jobTitle}{isPlaceholder(person.location) ? "" : ` / ${person.location}`}</p>
            <h1 id="hero-title" className="hero-name">
              <span className="line">Muhammad</span>
              <span className="line">Hamza</span>
            </h1>
            <p className="hero-lede" data-hero-in>
              <span className="hero-lede-lead">{person.taglineLead}</span>{" "}
              <RotatingWords words={person.taglineRotate} colors={["c-discover", "c-design", "c-ship"]} />
            </p>
            <div className="hero-meta" data-hero-in>
              <p className="pill"><span className="dot dot-live" aria-hidden="true" />{person.jobTitle} at {person.employer.name}</p>
              <StreamLine lines={["understanding the requirement", "designing the system", "writing the code", "testing it", "deploying to production"]} />
            </div>
          </div>
          <a href="#why" className="scroll-cue" data-hero-in>Scroll</a>
        </section>

        {/* 01 WHY HIRE: process, the four reasons, and a pointer to the story, in one section */}
        <section id="why" className="why" data-scene="1" aria-labelledby="why-title">
          {/* the focused statement: words light up as it scrolls through */}
          <div className="wrap why-focus">
            <h2 id="why-title" className="label">01 / Why hire Hamza</h2>
            <div className="focus-text">
              {whyIntro.lines.map((line, i) => (
                <p key={i}><Words text={line} marks={whyIntro.highlights} /></p>
              ))}
            </div>
          </div>

          <div className="wrap">
            {/* one system, built while you scroll: tailored, cost-efficient, doesn't break, matures.
                The cards are the server render and the reduced-motion version. */}
            <SystemBuild reasons={whyHire}>
              <ul className="rcards">
                {whyHire.map((r, i) => (
                  <li key={r.k} className="rcard is-active" data-reveal data-delay={(i % 2) * 0.08} data-play>
                    <div className="rcard-visual" aria-hidden="true"><ReasonVisual i={i} /></div>
                    <span className="label c-signal">{r.k}</span>
                    <h3>{r.title}</h3>
                    <p>{r.body}</p>
                  </li>
                ))}
              </ul>
            </SystemBuild>
          </div>
        </section>
        {/* 02 STACK */}
        <section id="stack" className="stack" data-scene="2" aria-labelledby="stack-title">
          <div className="wrap">
            <p className="label">02 / Stack</p>
            <h2 id="stack-title" className="h2" data-reveal>Frontend to backend to AI, and the judgment to pick the right tool.</h2>
          </div>
          <div className="marquee" aria-hidden="true">
            {[0, 1].map((r) => (
              <div className="marquee-row" key={r}>
                {[...stackTools, ...stackTools].map((it, i) => (
                  <span key={`${r}-${i}`} className={r ? "outline" : ""}><StackIcon name={it} />{it}</span>
                ))}
              </div>
            ))}
          </div>
          <div className="wrap">
            {/* tools grouped by area, each with its mark (placeholders and repeats left out) */}
            <dl className="stack-grid">
              {stackRows.map((g, i) => (
                <div key={g.group} className="stack-group" data-reveal data-delay={i * 0.05}>
                  <dt className="label">{g.group}</dt>
                  {g.items.map((it) => (
                    <dd key={it}><StackIcon name={it} />{it}</dd>
                  ))}
                </div>
              ))}
            </dl>
            <p className="certs" data-reveal>
              <span className="label">Certified</span>
              {certifications.map((c) => (
                <span key={c.name} className="chip">{c.name}</span>
              ))}
            </p>
          </div>
        </section>

        {/* 03 PRODUCTS: a short overview; each project has its own page */}
        <section id="work" className="work" data-scene="3" aria-labelledby="work-title">
          <div className="wrap">
            <p className="label">03 / Products</p>
            <h2 id="work-title" className="h2 ov-h2" data-reveal>{countWord(featuredProducts.length)} products I built end to end, from the first idea to a working app.</h2>
            <p className="ov-lede" data-reveal>Platforms for clients, a final-year team project and my own mobile app. Open any of them for the full case study.</p>

            {/* one project at a time on every screen: swipe, arrows or the progress bar */}
            <Deck label="Products" names={featuredProducts.map((p) => p.name)} all>
            <ul className="ov-grid">
              {featuredProducts.map((p, i) => {
                const f = p.featured!;
                const href = projectHref(p.slug);
                return (
                  <li key={p.slug} className="ov-feature" data-reveal data-delay={(i % 2) * 0.08}>
                    <div className="ov-stage">
                      {f.device === "phone"
                        ? <PhoneMockup intro={f.intro} screen={f.cover ?? f.images[0]} accent={f.accent} />
                        : <LaptopMockup intro={f.intro} screen={f.cover ?? f.images[0]} accent={f.accent} />}
                    </div>
                    <div className="ov-feature-body">
                      <p className="label ov-meta">
                        <span className="c-signal">CASE_{String(i + 1).padStart(2, "0")}</span>
                        <span className="users"><span className={/^(Live|In production)/.test(p.users) ? "dot dot-live" : "dot"} aria-hidden="true" />{p.users}</span>
                      </p>
                      <h3 className="ov-name" style={{ "--len": p.name.length } as React.CSSProperties}>
                        {href ? <Link className="ov-link" href={href}>{p.name}</Link> : p.name}
                      </h3>
                      <p className="ov-tag">{f.tagline}</p>
                      <p className="label ov-stack">{p.stack.slice(0, 3).join(" · ")}</p>
                      <div className="ov-actions label">
                        {href && <span className="ov-go" aria-hidden="true">Read the case study →</span>}
                        {p.url
                          ? <a className="ov-visit" href={p.url} rel="noopener">Visit site ↗</a>
                          : <span className="ov-private">{p.linkNote ?? "Private app"}</span>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            </Deck>
          </div>

        </section>

        {/* 04 OPEN SOURCE: one card per package; the full story is on each package's page */}
        <section id="oss" className="oss" aria-labelledby="oss-title">
          <div className="wrap">
            <p className="label">04 / Open source</p>
            <h2 id="oss-title" className="h2 ov-h2" data-reveal>{ossStory.title}</h2>
            <p className="ov-lede" data-reveal>A whiteboard and a text editor. Both came out of building EasyFlow, and both are open source under MIT, so you can drop them into your own app.</p>
            <Deck label="Open source packages" names={libraries.map((l) => l.product)}>
            <ul className="ov-pkgs">
              {libraries.map((l, i) => (
                <li key={l.slug} className="ov-pkg" data-reveal data-delay={i * 0.08}>
                  {l.images?.[0] && <MiniShot {...l.images[0]} />}
                  <p className="label ov-meta"><span className="c-signal">npm package</span><span>{l.stack.slice(0, 3).join(" · ")}</span></p>
                  <h3><Link className="ov-link" href={projectHref(l.slug) || l.npmUrl}>{l.product}</Link></h3>
                  <p className="ov-tag">{l.tagline}</p>
                  <code className="oss-install"><span aria-hidden="true">$ </span>{l.install}</code>
                  <span className="ov-go label" aria-hidden="true">See the package →</span>
                </li>
              ))}
            </ul>
            </Deck>
          </div>
        </section>

        {/* 05 EXPERIENCE */}
        <section id="experience" className="experience" data-scene="4" aria-labelledby="exp-title">
          <div className="wrap">
            <p className="label">05 / Experience</p>
            <h2 id="exp-title" className="h2" data-reveal>From intern to full-stack engineer in two years.</h2>
            <div className="timeline">
            <span className="timeline-line" aria-hidden="true"><span className="timeline-fill" /></span>
            <ol>
              {experience.map((e, i) => (
                <li key={e.start} className={i === 0 ? "current" : ""}>
                  <span className="node" aria-hidden="true" />
                  <p className="label"><time dateTime={e.start}>{e.when}</time></p>
                  <h3>{e.role}</h3>
                  <p className="org">{e.org}</p>
                  <p className="note">{e.note}</p>
                </li>
              ))}
            </ol>
            </div>

            {/* About Hamza: the short story, with the chapters as a path */}
            <Link href="/about/" className="about-cta" data-reveal data-umami-event="read-story" data-umami-event-from="home-experience">
              <span className="about-cta-text">
                <span className="label c-signal">About Hamza · the short story</span>
                <span className="about-cta-title">{aboutTeaser.title}</span>
                <span className="about-cta-body">{aboutTeaser.body}</span>
                <span className="about-cta-path" aria-hidden="true">
                  {story.map((c) => (
                    <span key={c.k} className="about-cta-step"><b>{c.k}</b>{c.tag}</span>
                  ))}
                </span>
              </span>
              <span className="about-cta-go">
                Read his story <span className="cta-arrow" aria-hidden="true">→</span>
              </span>
            </Link>
          </div>
        </section>

        {/* 06 WRITING */}
        <section id="writing" className="writing" data-scene="5" aria-labelledby="writing-title">
          <div className="wrap">
            <p className="label">06 / Writing</p>
            <h2 id="writing-title" className="h2" data-reveal>Notes on building for clients, shipping fast and working with AI.</h2>
            {latestPosts.length === 0 && <p className="post-sum" data-reveal>The first notes are on their way.</p>}
            <ul className="posts">
              {latestPosts.map((w) => (
                <li key={w.slug} data-reveal>
                  <Link href={`/writing/${w.slug}/`} className="post">
                    <time className="label" dateTime={w.date}>{formatDate(w.date)}</time>
                    <span className="post-title">{w.title}</span>
                    <span className="post-sum">{w.summary}</span>
                    <span className="arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className="btn" href="/writing/">All writing</Link>
          </div>
        </section>

        {/* 07 CONTACT + ANSWERS */}
        <section id="contact" className="contact" data-scene="6" aria-labelledby="contact-title">
          <div className="wrap">
            <p className="label">07 / Contact</p>
            <h2 id="contact-title" className="cta-big">Let’s build<br />it.</h2>
            <p className="contact-lede">{isPlaceholder(person.availability) ? "Book a 30-minute call, or email Hamza directly. Whichever is easier for you." : person.availability}</p>
            <ContactCTA calendly={calendly} email={email} name={person.shortName} />
            {(!isPlaceholder(person.links.linkedin) || !isPlaceholder(person.links.github)) && (
              <p className="contact-elsewhere label">
                Also on{" "}
                {!isPlaceholder(person.links.linkedin) && <a href={person.links.linkedin} rel="me">LinkedIn</a>}
                {!isPlaceholder(person.links.linkedin) && !isPlaceholder(person.links.github) && " · "}
                {!isPlaceholder(person.links.github) && <a href={person.links.github} rel="me">GitHub</a>}
              </p>
            )}

            <div className="faq" aria-labelledby="faq-title">
              <h2 id="faq-title" className="label">Quick answers</h2>
              <Faq items={faqs} />
            </div>
          </div>
          <footer className="footer wrap">
            <p className="label">© {new Date().getFullYear()} {person.name}</p>
            <p className="label"><a href="/llms.txt">llms.txt</a> · <a href="/sitemap.xml">Sitemap</a></p>
          </footer>
        </section>
      </main>
    </>
  );
}
