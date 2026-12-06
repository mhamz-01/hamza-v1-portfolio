"use client";

import { useEffect } from "react";

/**
 * Story page motion: each chapter comes in as it reaches the reading line,
 * and the thin line on the left fills with reading progress.
 * Without JS (or with reduced motion) every chapter is simply shown.
 */
export default function StoryFX() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.classList.add("story-js");

    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-story]"));
    // cards with a diagram render finished (for no-JS / reduced motion); hold them until they're seen
    items.forEach((el) => { if (el.hasAttribute("data-play")) el.classList.remove("is-active"); });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        if (e.target.hasAttribute("data-play")) window.setTimeout(() => e.target.classList.add("is-active"), 250);
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -18% 0px", threshold: 0.15 },
    );
    items.forEach((el) => io.observe(el));

    const fill = document.querySelector<HTMLElement>(".story-line span");
    const track = document.querySelector<HTMLElement>(".chapters");
    const onScroll = () => {
      if (!fill || !track) return;
      const r = track.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - r.top) / Math.max(1, r.height);
      fill.style.transform = `scaleY(${Math.max(0, Math.min(1, p))})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      root.classList.remove("story-js");
    };
  }, []);

  return null;
}
