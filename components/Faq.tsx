"use client";

import { useEffect, useRef } from "react";

/**
 * Quick answers. Desktop: every answer open (as before). Phones: an accordion, tap a question
 * to open it, so seven answers don't fill three screens. Answers are always in the HTML
 * (they render open), so search engines and the FAQPage data see all of them.
 */
const MOBILE = "(max-width: 760px)";

export default function Faq({ items }: { items: { q: string; a: string }[] }) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE);
    const sync = () => list.current?.querySelectorAll("details").forEach((d) => { d.open = !mq.matches; });
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  return (
    <div className="faq-list" ref={list}>
      {items.map((f) => (
        <details key={f.q} className="faq-item" open data-reveal
          onClick={(e) => { if (!window.matchMedia(MOBILE).matches && (e.target as HTMLElement).closest("summary")) e.preventDefault(); }}>
          <summary>{f.q}</summary>
          <p className="faq-a">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
