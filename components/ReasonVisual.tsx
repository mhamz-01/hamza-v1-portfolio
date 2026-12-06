/** A small animated diagram per Why-hire reason (CSS in globals.css; plays when an ancestor has .is-active). */
export default function ReasonVisual({ i }: { i: number }) {
  const common = { className: `rv rv-${i}`, viewBox: "0 0 240 200", focusable: "false" as const };
  if (i === 0) {
    // what is written vs what is actually needed
    return (
      <svg {...common}>
        <circle className="rv-needed" cx="120" cy="100" r="82" fill="none" stroke="var(--signal)" strokeWidth="2" strokeDasharray="3 7" strokeLinecap="round" />
        <circle className="rv-needed-fill" cx="120" cy="100" r="82" fill="var(--signal)" fillOpacity="0.07" />
        <circle className="rv-written" cx="120" cy="100" r="34" fill="var(--text)" fillOpacity="0.1" stroke="var(--text)" strokeWidth="2" />
        <text className="rv-t" x="120" y="104" textAnchor="middle">WRITTEN</text>
        <text className="rv-t rv-needed-label" x="120" y="9" textAnchor="middle" fill="var(--signal)">WHAT YOU NEED</text>
      </svg>
    );
  }
  if (i === 1) {
    // cost over time: overbuilt climbs, right-sized stays low
    return (
      <svg {...common}>
        <line x1="24" y1="160" x2="220" y2="160" stroke="var(--hair-2)" strokeWidth="2" />
        <line x1="24" y1="20" x2="24" y2="160" stroke="var(--hair-2)" strokeWidth="2" />
        <path className="rv-draw rv-over" pathLength={1} d="M24 120 C 80 110, 120 70, 216 30" fill="none" stroke="var(--text-3)" strokeWidth="2" strokeDasharray="4 6" />
        <path className="rv-draw rv-fit" pathLength={1} d="M24 140 C 80 136, 140 128, 216 118" fill="none" stroke="var(--signal)" strokeWidth="3" strokeLinecap="round" />
        <text className="rv-t" x="214" y="22" textAnchor="end" fill="var(--text-3)">OVERBUILT</text>
        <text className="rv-t rv-fit-label" x="214" y="110" textAnchor="end" fill="var(--signal)">RIGHT-SIZED</text>
        <text className="rv-t" x="120" y="186" textAnchor="middle">COST OVER TIME</text>
      </svg>
    );
  }
  if (i === 2) {
    // a steady pulse: tested, deployed, still running
    return (
      <svg {...common}>
        <path className="rv-pulse" pathLength={1} d="M10 100 H70 L84 70 L100 132 L114 52 L128 116 L140 100 H230" fill="none" stroke="var(--build)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5, 6].map((k) => (
          <rect key={k} className={`rv-up u${k}`} x={36 + k * 25} y="150" width="18" height="10" rx="2" fill="var(--build)" />
        ))}
        <text className="rv-t" x="120" y="186" textAnchor="middle">TESTED. DEPLOYED. STILL RUNNING.</text>
      </svg>
    );
  }
  // learning -> growth: steps
  const bars = [
    { x: 34, h: 36, c: "var(--discover)" },
    { x: 80, h: 68, c: "var(--design)" },
    { x: 126, h: 100, c: "var(--build)" },
    { x: 172, h: 132, c: "var(--signal)" },
  ];
  return (
    <svg {...common}>
      {bars.map((b, k) => (
        <rect key={k} className={`rv-bar b${k}`} x={b.x} y={170 - b.h} width="34" height={b.h} rx="3" fill={b.c} />
      ))}
      <line x1="20" y1="172" x2="220" y2="172" stroke="var(--hair-2)" strokeWidth="2" />
      <text className="rv-t" x="120" y="192" textAnchor="middle">LEARN. BUILD. REPEAT.</text>
    </svg>
  );
}
