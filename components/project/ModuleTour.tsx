"use client";

import { useState } from "react";

export type Module = {
  id: string;
  k: string; // module name
  line: string; // what it does, one sentence
  detail: string; // the one thing worth noticing
  shot: { src: string; alt: string };
  color: "discover" | "design" | "build" | "ship" | "signal";
};

/**
 * A taste of each module: pick one on the left, see its real screen on the right.
 * Every screen is in the server HTML (crawlable); the buttons only change which one is visible.
 */
export default function ModuleTour({ modules, host }: { modules: Module[]; host: string }) {
  const [id, setId] = useState(modules[0].id);
  const m = modules.find((x) => x.id === id)!;

  return (
    <div className="mt">
      <ol className="mt-list" role="tablist" aria-label="EasyFlow modules" aria-orientation="vertical">
        {modules.map((x, i) => (
          <li key={x.id}>
            <button
              type="button"
              role="tab"
              id={`mt-tab-${x.id}`}
              aria-selected={x.id === id}
              aria-controls="mt-view"
              className={`mt-tab c-${x.color}${x.id === id ? " on" : ""}`}
              onClick={() => setId(x.id)}
            >
              <span className="mt-n label">{String(i + 1).padStart(2, "0")}</span>
              <span className="mt-k">{x.k}</span>
              <span className="mt-line">{x.line}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-view" id="mt-view" role="tabpanel" aria-labelledby={`mt-tab-${m.id}`}>
        <div className="browser">
          <div className="browser-bar">
            <span className="browser-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="browser-url">{host} · {m.k.toLowerCase()}</span>
          </div>
          <div className="browser-view" style={{ aspectRatio: "1728 / 1080" }}>
            {modules.map((x) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={x.id}
                src={x.shot.src}
                alt={x.shot.alt}
                width={1728}
                height={1080}
                loading="lazy"
                decoding="async"
                className={x.id === id ? "on" : ""}
                aria-hidden={x.id === id ? undefined : true}
              />
            ))}
          </div>
        </div>
        <p className={`mt-detail c-${m.color}`} aria-live="polite">
          <span className="sq" aria-hidden="true" />
          {m.detail}
        </p>
      </div>
    </div>
  );
}
