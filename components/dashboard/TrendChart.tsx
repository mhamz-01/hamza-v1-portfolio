"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Point = { t: number; y: number };

/**
 * Visitors and page views over time: one shared count axis (both are counts), 2px lines,
 * a legend, direct labels at the line ends, and a crosshair + tooltip on hover.
 * Colours (validated for colour-blind separation on the dark surface): visitors #ff5a1f, page views #7b93ff.
 */
const SERIES = [
  { key: "visitors", name: "Visitors", color: "#ff5a1f" },
  { key: "pageviews", name: "Page views", color: "#7b93ff" },
] as const;

const H = 260;

function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

export default function TrendChart({ visitors, pageviews, unit }: { visitors: Point[]; pageviews: Point[]; unit: "hour" | "day" }) {
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const box = useRef<HTMLDivElement>(null);
  // draw at the real width, so text stays 11px on every screen instead of scaling with the box
  const [W, setW] = useState(760);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const narrow = W < 520;
  const PAD = { l: 40, r: narrow ? 12 : 104, t: 16, b: 30 };
  const data = { visitors, pageviews };
  const n = visitors.length;

  const { max, x, y, ticks } = useMemo(() => {
    const m = niceMax(Math.max(1, ...pageviews.map((p) => p.y), ...visitors.map((p) => p.y)));
    const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
    return {
      max: m,
      x: (i: number) => PAD.l + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw),
      y: (v: number) => PAD.t + ih - (v / m) * ih,
      ticks: [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(m * f)),
    };
  }, [visitors, pageviews, n, W, PAD.l, PAD.r]);

  const fmt = (t: number, long = false) =>
    new Date(t).toLocaleString("en-US", unit === "hour"
      ? { hour: "numeric", ...(long ? { month: "short", day: "numeric" } : {}), timeZone: "UTC" }
      : { month: "short", day: "numeric", ...(long ? { weekday: "short" } : {}), timeZone: "UTC" });
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((W - PAD.l - PAD.r) / 80))));

  const onMove = (e: React.PointerEvent) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r || n === 0) return;
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  if (n === 0) return <p className="dash-empty">No visits in this period yet.</p>;
  const last = n - 1;

  return (
    <figure className="trend">
      <div className="trend-legend" aria-hidden="true">
        {SERIES.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.name}</span>)}
      </div>
      <div className="trend-plot" ref={box}>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Visitors and page views per ${unit}`} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          {/* recessive grid + count axis */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="trend-grid" />
              <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="trend-axis">{t}</text>
            </g>
          ))}
          {/* date labels: evenly spaced, the last always shown, never two crowding each other */}
          {visitors.map((p, i) => ((i % every === 0 && (i === 0 || last - i >= every * 0.75)) || i === last) && (
            <text key={p.t} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"} className="trend-axis">{fmt(p.t)}</text>
          ))}
          {/* the two series */}
          {SERIES.map((s) => (
            <polyline key={s.key} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round"
              points={data[s.key].map((p, i) => `${x(i)},${y(p.y)}`).join(" ")} />
          ))}
          {/* direct labels at the line ends (nudged apart if they'd collide) */}
          {!narrow && (() => {
            const a = y(visitors[last].y), b = y(pageviews[last].y);
            const gap = 14, [ya, yb] = Math.abs(a - b) < gap ? (a < b ? [a - gap / 2, b + gap / 2] : [a + gap / 2, b - gap / 2]) : [a, b];
            return (
              <>
                <text x={x(last) + 10} y={ya + 4} className="trend-end">Visitors {visitors[last].y}</text>
                <text x={x(last) + 10} y={yb + 4} className="trend-end">Page views {pageviews[last].y}</text>
              </>
            );
          })()}
          {/* crosshair + markers */}
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} className="trend-cross" />
              {SERIES.map((s) => (
                <circle key={s.key} cx={x(hover)} cy={y(data[s.key][hover].y)} r={5} fill={s.color} stroke="#121212" strokeWidth={2} />
              ))}
            </g>
          )}
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} fill="transparent" />
        </svg>
        {hover !== null && (
          <div className="trend-tip" style={{ left: `${Math.min(W - 90, Math.max(90, x(hover)))}px` }}>
            <strong>{fmt(visitors[hover].t, true)}</strong>
            {SERIES.map((s) => (
              <span key={s.key}><i style={{ background: s.color }} />{s.name}<b>{data[s.key][hover].y}</b></span>
            ))}
          </div>
        )}
      </div>
      <figcaption className="sr-only">Peak: {max} on the scale.</figcaption>
      {/* the same numbers as a table */}
      <details className="trend-table">
        <summary className="label">Show as table</summary>
        <table>
          <thead><tr><th>{unit === "hour" ? "Hour (UTC)" : "Day"}</th><th>Visitors</th><th>Page views</th></tr></thead>
          <tbody>
            {visitors.map((p, i) => <tr key={p.t}><td>{fmt(p.t, true)}</td><td>{p.y}</td><td>{pageviews[i].y}</td></tr>)}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
