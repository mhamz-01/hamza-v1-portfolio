"use client";

import { useEffect, useRef, useState } from "react";

type Section = { id: string; n: string; label: string };

/**
 * Phones and tablets (no side rail): the top bar shows which section you're in, with a thin
 * progress line under it. Tap it for a menu that jumps to any section.
 */
export default function MobileNav({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLSpanElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id));
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.scrollY + window.innerHeight * 0.4;
      let a = 0;
      els.forEach((el, i) => { if (el && el.getBoundingClientRect().top + window.scrollY <= mid) a = i; });
      setActive(a);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [sections]);

  // close on Escape or a tap outside
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const s = sections[active];
  return (
    <div ref={wrap} className={`mnav${open ? " is-open" : ""}`}>
      <button type="button" className="mnav-btn" aria-expanded={open} aria-controls="mnav-menu" onClick={() => setOpen((o) => !o)}>
        <span className="mnav-n">{s.n}</span>
        <span className="mnav-label">{s.label}</span>
        <span className="mnav-caret" aria-hidden="true" />
      </button>
      <nav id="mnav-menu" className="mnav-menu" aria-label="Sections" hidden={!open}>
        <ol>
          {sections.map((x, i) => (
            <li key={x.id}>
              <a href={`#${x.id}`} className={i === active ? "is-on" : ""} aria-current={i === active ? "true" : undefined} onClick={() => setOpen(false)}>
                <span className="mnav-n">{x.n}</span>{x.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <span className="mnav-progress" aria-hidden="true"><span ref={bar} /></span>
    </div>
  );
}
