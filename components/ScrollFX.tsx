"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * All scroll choreography lives here and runs on the server-rendered DOM,
 * so every word stays in the HTML for search engines and LLM crawlers.
 */
export default function ScrollFX() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("js");
    if (reduce) {
      document.documentElement.classList.add("reduce");
      setupRail();
      return;
    }

    // the dot-field intro (idea -> ship) runs first; the hero content arrives after it
    const introPending = document.documentElement.classList.contains("intro");
    let onReveal: (() => void) | null = null;
    let onDone: (() => void) | null = null;

    const ctx = gsap.context(() => {
      const flyItems = ".hero .line, .hero [data-hero-in]:not(.scroll-cue)";

      const playClassic = () => {
        const dots = document.documentElement.classList.contains("dotname-plan");
        const showCopy = () => gsap.fromTo(".hero [data-hero-in]", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.14, ease: "power3.out" });
        if (dots) {
          // the name is written in dots first; the title and the line under it arrive once it is complete
          gsap.set(".hero [data-hero-in]", { opacity: 0 });
          let shown = false;
          const go = () => { if (shown) return; shown = true; window.clearTimeout(failsafe); showCopy(); };
          const failsafe = window.setTimeout(go, 7000);
          window.addEventListener("name:written", () => window.setTimeout(go, 250), { once: true });
        } else {
          gsap.fromTo(".hero-name .line", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: "power3.out", delay: 0.15 });
          gsap.delayedCall(0.6, showCopy);
        }
      };

      // every hero piece starts at the centre of the screen and flies to its place
      const playFromCenter = () => {
        const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
        const offset = (axis: "x" | "y") => (_: number, el: Element) => {
          const r = el.getBoundingClientRect();
          return axis === "x" ? cx - (r.left + r.width / 2) : cy - (r.top + r.height / 2);
        };
        gsap.fromTo(flyItems,
          { opacity: 0, scale: 0.3, filter: "blur(14px)", x: offset("x"), y: offset("y") },
          { opacity: 1, scale: 1, filter: "blur(0px)", x: 0, y: 0, duration: 1.4, stagger: 0.1, ease: "expo.out", clearProps: "filter,transform" });
        gsap.fromTo(".hero .scroll-cue", { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 1.2, ease: "power2.out" });
      };

      if (introPending) {
        gsap.set(`${flyItems}, .hero .scroll-cue`, { opacity: 0 });
        onReveal = () => ctx.add(playFromCenter);
        onDone = () => ScrollTrigger.refresh();
        window.addEventListener("intro:reveal", onReveal, { once: true });
        window.addEventListener("intro:done", onDone, { once: true });
      } else {
        playClassic();
      }

      // 01 Why hire: the focused statement lights up word by word as it scrolls through (no pin)
      const focus = document.querySelector<HTMLElement>(".focus-text");
      if (focus) {
        gsap.to(focus.querySelectorAll(".w"), {
          opacity: 1, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: focus, start: "top 78%", end: "bottom 42%", scrub: 0.5 },
        });
      }

      // 01 Why hire: each card's diagram plays as the card scrolls in
      // (cards render finished for no-JS / reduced motion, so hold them until seen)
      gsap.utils.toArray<HTMLElement>("[data-play]").forEach((el) => {
        el.classList.remove("is-active");
        ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => window.setTimeout(() => el.classList.add("is-active"), 300) });
      });

      // Generic reveals (not for cards inside an active deck: the deck moves those itself)
      const phone = window.matchMedia("(max-width: 760px)").matches;
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.closest('.deck[data-deck="all"]') || (phone && el.closest(".deck"))) return;
        gsap.fromTo(el, { opacity: 0, y: 36 }, {
          opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
          delay: Number(el.dataset.delay || 0),
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      // 02 Stack: rows drift opposite ways with scroll
      gsap.utils.toArray<HTMLElement>(".marquee-row").forEach((row, i) => {
        gsap.fromTo(row, { xPercent: i % 2 ? -18 : 0 }, {
          xPercent: i % 2 ? 0 : -18, ease: "none",
          scrollTrigger: { trigger: "#stack", start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      // 04 Experience: the line draws, each role lights up as it passes
      const tlist = document.querySelector<HTMLElement>(".timeline");
      if (tlist) {
        gsap.fromTo(".timeline-fill", { scaleY: 0 }, {
          scaleY: 1, ease: "none",
          scrollTrigger: { trigger: tlist, start: "top 70%", end: "bottom 60%", scrub: true },
        });
        gsap.utils.toArray<HTMLElement>(".timeline li").forEach((li) => {
          ScrollTrigger.create({ trigger: li, start: "top 65%", onEnter: () => li.classList.add("is-on"), onLeaveBack: () => li.classList.remove("is-on") });
        });
      }

      // Contact: big line powers on
      gsap.fromTo(".cta-big", { opacity: 0.08 }, {
        opacity: 1, ease: "none",
        scrollTrigger: { trigger: ".cta-big", start: "top 90%", end: "top 45%", scrub: true },
      });
    });

    setupRail();
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => {
      window.clearTimeout(t);
      if (onReveal) window.removeEventListener("intro:reveal", onReveal);
      if (onDone) window.removeEventListener("intro:done", onDone);
      ctx.revert();
    };
  }, []);

  return null;
}

function setupRail() {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".rail a"));
  const fill = document.querySelector<HTMLElement>(".rail-fill");
  const ids = links.map((a) => a.getAttribute("href")!.slice(1));
  const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
  const update = () => {
    const mid = window.scrollY + window.innerHeight * 0.45;
    let active = 0;
    els.forEach((el, i) => { if (el.getBoundingClientRect().top + window.scrollY <= mid) active = i; });
    links.forEach((a, i) => {
      a.classList.toggle("is-active", i === active);
      if (i === active) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (fill) fill.style.transform = `scaleY(${max > 0 ? window.scrollY / max : 0})`;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}
