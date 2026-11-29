"use client";

import { useEffect, useRef, useState } from "react";

type Shot = { src: string; alt: string; label: string; w: number; h: number; srcDark?: string };

/**
 * A browser-window mockup holding real screenshots of a package.
 * Every image is in the server HTML (crawlable); the tabs only change which one is visible.
 * While in view it steps through the shots on its own, and stops for good once someone picks one.
 * Shots with a `srcDark` get a light/dark switch in the bar (the product ships both themes).
 */
export default function BrowserShots({ shots, url, name, dark: startDark = false }: { shots: Shot[]; url: string; name: string; dark?: boolean }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [cycling, setCycling] = useState(false);
  const [dark, setDark] = useState(startDark);
  const ref = useRef<HTMLDivElement>(null);
  const host = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const ratio = `${shots[0].w} / ${shots[0].h}`;
  const themed = shots.some((s) => s.srcDark);

  useEffect(() => {
    if (!auto || shots.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      setCycling(e.isIntersecting);
      if (e.isIntersecting) timer = window.setInterval(() => setI((n) => (n + 1) % shots.length), 4200);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); window.clearInterval(timer); setCycling(false); };
  }, [auto, shots.length]);

  return (
    <div className="browser" ref={ref}>
      <div className="browser-bar">
        <span className="browser-dots" aria-hidden="true"><i /><i /><i /></span>
        {/^https?:\/\//.test(url) ? (
          <a className="browser-url" href={url} rel="noopener">
            <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v7h-9z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
            {host}
          </a>
        ) : (
          // A private app with no public address: show where it lives, without a link
          <span className="browser-url">
            <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M4.5 7V5a3.5 3.5 0 0 1 7 0v2M3.5 7h9v7h-9z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
            {host}
          </span>
        )}
        {shots.length > 1 && (
          <div className="browser-tabs" role="tablist" aria-label={`${name} screenshots`}>
            {shots.map((s, k) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-selected={k === i}
                className={k === i ? "on" : ""}
                onClick={() => { setAuto(false); setI(k); }}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
        {themed && <ThemeSwitch dark={dark} onToggle={() => setDark((d) => !d)} />}
      </div>
      <div className="browser-view" style={{ aspectRatio: ratio }}>
        {shots.map((s, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.src}
            src={dark && s.srcDark ? s.srcDark : s.src}
            alt={s.alt}
            width={s.w}
            height={s.h}
            loading="lazy"
            decoding="async"
            className={k === i ? "on" : ""}
            aria-hidden={k === i ? undefined : true}
          />
        ))}
        {auto && cycling && <span className="browser-progress" key={i} aria-hidden="true" />}
      </div>
    </div>
  );
}

/** Sun/moon switch: shows the same screens in the product's light or dark theme. */
export function ThemeSwitch({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="theme-switch" aria-pressed={dark} onClick={onToggle} title={dark ? "Show light mode" : "Show dark mode"}>
      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
        {dark
          ? <path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5z" fill="currentColor" />
          : <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><circle cx="8" cy="8" r="3" /><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1" /></g>}
      </svg>
      <span>{dark ? "Dark" : "Light"}</span>
    </button>
  );
}
