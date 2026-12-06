"use client";

import { useEffect, useRef } from "react";

/** Thin bar under the top bar that fills as you read the article. */
export default function ReadProgress({ target = ".post-body" }: { target?: string }) {
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = document.querySelector<HTMLElement>(target);
    if (!el || !bar.current) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.5 - r.top) / Math.max(1, r.height);
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0, Math.min(1, p))})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [target]);

  return <div className="read-progress" aria-hidden="true"><span ref={bar} /></div>;
}
