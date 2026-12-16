"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Turns a list of cards into a deck: one card in focus, swipe or use the arrows for the next.
 * Phones only by default (desktop keeps its grid); with `all`, on every screen size.
 * - Native horizontal scrolling with snap points, so swiping feels like the phone itself.
 * - Each card slides OVER the previous one; the card being covered stays back, shrinks and dims,
 *   like dealing from a deck. The card in focus gets `is-current` (its device mockup opens).
 * - Counter, project name, previous/next buttons and tappable progress segments.
 * The cards are the server-rendered list (children), so all content stays in the HTML.
 */
const MOBILE = "(max-width: 760px)";

export default function Deck({ label, names, all = false, children }: { label: string; names: string[]; all?: boolean; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [active, setActive] = useState(0);
  const count = names.length;

  useEffect(() => {
    const mq = window.matchMedia(all ? "all" : MOBILE);
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [all]);

  useEffect(() => {
    const track = root.current?.querySelector<HTMLElement>(":scope > ul");
    if (!track) return;
    const cards = Array.from(track.children).filter((c) => !c.classList.contains("deck-snap")) as HTMLElement[];
    if (!on) {
      cards.forEach((c) => { c.style.transform = ""; c.style.opacity = ""; c.style.zIndex = ""; c.classList.remove("is-current"); });
      track.removeAttribute("tabindex");
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.setAttribute("tabindex", "0");
    track.setAttribute("aria-label", `${label}: swipe or use the arrow keys`);

    // Snap points live on fixed, invisible markers, not on the cards: the browser measures a snap
    // point from the card's *moved* box, so a transformed card would drag its own snap point along.
    const marks = cards.map(() => {
      const m = document.createElement("li");
      m.className = "deck-snap";
      m.setAttribute("aria-hidden", "true");
      track.appendChild(m);
      return m;
    });
    const place = () => marks.forEach((m, i) => { m.style.left = `${cards[i].offsetLeft}px`; });
    place();

    let raf = 0;
    let last = -1;
    const paint = () => {
      raf = 0;
      const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
      const pos = track.scrollLeft / Math.max(1, step);
      cards.forEach((c, i) => {
        const d = Math.max(-1, Math.min(1, i - pos)); // <0: being covered, >0: coming in
        c.style.zIndex = String(i + 1);
        if (still) { c.style.transform = ""; c.style.opacity = ""; return; }
        if (d < 0) {
          // stays nearly in place while the next card slides over it
          c.style.transform = `translateX(${(-d * step * 0.86).toFixed(1)}px) scale(${(1 + d * 0.08).toFixed(3)})`;
          c.style.opacity = (1 + d * 0.55).toFixed(3);
        } else {
          c.style.transform = `scale(${(1 - d * 0.04).toFixed(3)})`;
          c.style.opacity = "";
        }
      });
      const now = Math.max(0, Math.min(cards.length - 1, Math.round(pos)));
      if (now !== last) {
        last = now;
        cards.forEach((c, i) => c.classList.toggle("is-current", i === now));
        setActive(now);
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const onResize = () => { place(); onScroll(); };
    paint();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      marks.forEach((m) => m.remove());
    };
  }, [on, label]);

  // the card in focus opens its device only while the deck is on screen, so the cover is seen first
  useEffect(() => {
    const el = root.current;
    if (!el || !on) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-in-view", e.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    io.observe(el);
    return () => { io.disconnect(); el.removeAttribute("data-in-view"); };
  }, [on]);

  const go = (i: number) => {
    const track = root.current?.querySelector<HTMLElement>(":scope > ul");
    const card = track?.children[Math.max(0, Math.min(count - 1, i))] as HTMLElement | undefined; // markers come after the cards
    if (!track || !card) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: card.offsetLeft - (track.children[0] as HTMLElement).offsetLeft, behavior: still ? "auto" : "smooth" });
  };

  return (
    <div ref={root} className={`deck${on ? " is-on" : ""}`} data-deck={all ? "all" : "phone"}>
      <div className="deck-head" aria-hidden={!on}>
        <span className="deck-count label"><b>{String(active + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}</span>
        <span className="deck-name label" aria-live="polite">{names[active]}</span>
        <span className="deck-arrows">
          <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous" tabIndex={on ? 0 : -1}>←</button>
          <button type="button" onClick={() => go(active + 1)} disabled={active === count - 1} aria-label="Next" tabIndex={on ? 0 : -1}>→</button>
        </span>
      </div>
      {children}
      <div className="deck-dots" aria-hidden={!on}>
        {names.map((n, i) => (
          <button key={n} type="button" className={i === active ? "is-on" : i < active ? "is-past" : ""} onClick={() => go(i)} aria-label={`Show ${n}`} tabIndex={on ? 0 : -1}>
            <span />
          </button>
        ))}
        {active === 0 && <span className="deck-hint label">{all ? "Next →" : "Swipe"}</span>}
      </div>
    </div>
  );
}
