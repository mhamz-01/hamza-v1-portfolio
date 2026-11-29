type Layer = { label: string; host: string; src: string; alt: string };

/**
 * A whole product at a glance: each part of the system as its own window, stacked back to front.
 * Plain server markup (every image and label is in the HTML). The spread is one CSS variable, --fan:
 * 1 by default, nudged on hover, and scrubbed from 0 on the project page by ProjectFX ([data-fan]).
 */
export default function SystemStack({ layers, fan = false, eager = false }: { layers: Layer[]; fan?: boolean; eager?: boolean }) {
  return (
    <div className="sys" data-fan={fan || undefined}>
      <div className="sys-stage">
        {layers.map((l, i) => (
          <div key={l.src} className="sys-layer" style={{ "--i": i } as React.CSSProperties}>
            <span className="sys-bar">
              <span className="sys-dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="sys-host">{l.host}</span>
              <span className="sys-label">{l.label}</span>
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={l.src} alt={l.alt} width={1728} height={1080} loading={eager ? "eager" : "lazy"} decoding="async" />
          </div>
        ))}
      </div>
    </div>
  );
}
