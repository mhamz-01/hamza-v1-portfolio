"use client";

import { useEffect, useLayoutEffect } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Hides the text hero (name, copy) and the nav before the first paint, so only the dots show while they load
 * and write the name. A fresh page load is covered by the inline script in app/layout.tsx; this covers
 * arriving on the home page through a link (client navigation), where that script does not run again.
 */
export default function HeroPlan() {
  useIsoLayoutEffect(() => {
    const d = document.documentElement;
    d.classList.add("dotname-plan");
    d.classList.remove("name-fallback");
    // never leave the page hidden if the dots don't take over
    const t = window.setTimeout(() => { if (!d.classList.contains("dotname")) { d.classList.remove("dotname-plan"); d.classList.add("name-fallback"); } }, 8000);
    return () => window.clearTimeout(t);
  }, []);
  return null;
}
