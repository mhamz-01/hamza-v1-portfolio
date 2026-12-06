"use client";

import { useEffect, useState } from "react";

/**
 * Shows one phrase at a time and swaps to the next on a timer.
 * Every phrase stays in the HTML (stacked in one grid cell), so the full line is crawlable;
 * screen readers get the joined sentence once instead of the animation.
 */
export default function RotatingWords({ words, colors = [], every = 2200 }: { words: string[]; colors?: string[]; every?: number }) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % words.length), every);
    return () => window.clearInterval(t);
  }, [words.length, every]);

  return (
    <span className="rotator">
      <span className="sr-only">{words.join(" ")}</span>
      <span className="rotator-stack" aria-hidden="true">
        {words.map((w, k) => (
          <span key={w} className={`rotator-word ${colors[k] ?? ""}${k === i ? " is-on" : ""}${k === (i - 1 + words.length) % words.length ? " is-out" : ""}`}>
            {w}
          </span>
        ))}
      </span>
    </span>
  );
}
