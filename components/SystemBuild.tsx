"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import ReasonVisual from "@/components/ReasonVisual";

type Reason = { k: string; title: string; body: string };

/**
 * Why hire, as one system being built while you scroll (the section pins; four stages):
 *  0 TAILORED     the requirement is an outline on the ground; modules drop in to fill exactly that shape
 *  1 COST         surplus modules sprawl and stack on top (overbuilt), then get trimmed back
 *  2 NOT BREAK    connections light up, traffic flows, a load spike hits, the system holds
 *  3 MATURES      new floors grow on top: v2, then v3, as the engineer learns and implements
 * Reduced motion gets the plain card grid (children). No WebGL: the same steps with the SVG diagrams.
 */

const STAGES = [
  { tag: "Tailored", chip: "Fits the requirement", color: "#5ec4c4" },
  { tag: "Cost-efficient", chip: "Only what’s needed", color: "#f2c14e" },
  { tag: "Doesn’t break", chip: "Under load: holding", color: "#7b93ff" },
  { tag: "Matures", chip: "v1 → v2 → v3", color: "#ff5a1f" },
];

// the shape of the client's need, on a 6 x 6 grid
const NEED = ["..##..", ".####.", "######", "##.###", ".####.", "..##.."];
const CELL = 1;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
const span = (p: number, a: number, b: number) => ease((p - a) / (b - a));
const hash = (i: number) => { const x = Math.sin(i * 91.7 + 13.1) * 43758.5453; return x - Math.floor(x); };

type Block = { g: THREE.Group; face: THREE.MeshStandardMaterial; edge: THREE.LineBasicMaterial; x: number; z: number; y: number; h: number; d: number };

function makeBlock(x: number, z: number, h: number, edgeColor: string, faceColor = 0x151515): Block {
  const geo = new THREE.BoxGeometry(CELL * 0.84, h, CELL * 0.84);
  geo.translate(0, h / 2, 0);
  const face = new THREE.MeshStandardMaterial({ color: faceColor, roughness: 0.85, metalness: 0.1, transparent: true, opacity: 0.92 });
  const edge = new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.8 });
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, face));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge));
  g.position.set(x, 0, z);
  return { g, face, edge, x, z, y: 0, h, d: 0 };
}

export default function SystemBuild({ reasons, children }: { reasons: Reason[]; children: React.ReactNode }) {
  const section = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "static" | "3d" | "flat">("pending");
  const [active, setActive] = useState(0);
  const prog = useRef(0);

  // pick the mode once on the client
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setMode("static"); return; }
    try {
      const c = document.createElement("canvas");
      setMode(c.getContext("webgl2") || c.getContext("webgl") ? "3d" : "flat");
    } catch { setMode("flat"); }
  }, []);

  // the section just got much taller than the cards it replaced: let ScrollTrigger re-measure
  useEffect(() => {
    if (mode === "3d" || mode === "flat") window.dispatchEvent(new Event("resize"));
  }, [mode]);

  // scroll progress through the pinned section -> 0..4
  useEffect(() => {
    if (mode !== "3d" && mode !== "flat") return;
    const el = section.current;
    if (!el) return;
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight)) * 4;
      prog.current = p;
      setActive(Math.min(3, Math.floor(p)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [mode]);

  // the three.js build
  useEffect(() => {
    if (mode !== "3d") return;
    const host = stage.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setMode("flat"); return; }
    const pr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pr);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(6, 10, 4);
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);

    // cells of the need
    const cells: [number, number][] = [];
    NEED.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "#") cells.push([c - 2.5, r - 2.5]); }));
    const centre = cells.reduce((best, c) => (Math.hypot(c[0], c[1]) < Math.hypot(best[0], best[1]) ? c : best), cells[0]);

    // 0. the requirement: an outline on the ground
    const outlineMat = new THREE.LineBasicMaterial({ color: STAGES[0].color, transparent: true, opacity: 0.9 });
    const tile = new THREE.EdgesGeometry(new THREE.BoxGeometry(CELL * 0.92, 0.001, CELL * 0.92));
    cells.forEach(([x, z]) => { const l = new THREE.LineSegments(tile, outlineMat); l.position.set(x, 0, z); world.add(l); });

    // base modules: fill the outline
    const base: Block[] = cells.map(([x, z], i) => {
      const isCore = x === centre[0] && z === centre[1];
      const h = isCore ? 1.6 : 0.45 + hash(i) * 0.75;
      const b = makeBlock(x, z, h, "#fafaf7");
      b.d = (Math.hypot(x, z) / 3.6) * 0.6 + hash(i + 7) * 0.25;
      world.add(b.g);
      return b;
    });

    // 1. surplus: sprawl around the need, and floors stacked on top
    const surplus: Block[] = [];
    const ring: [number, number][] = [[-3.5, -1.5], [-3.5, 0.5], [3.5, -0.5], [3.5, 1.5], [-1.5, -3.5], [0.5, -3.5], [1.5, 3.5], [-0.5, 3.5], [3.5, -2.5], [-3.5, 2.5]];
    ring.forEach(([x, z], i) => { const b = makeBlock(x, z, 0.5 + hash(i + 40) * 0.9, "#6b6b6b", 0x101010); b.d = hash(i + 50); surplus.push(b); world.add(b.g); });
    base.forEach((bb, i) => {
      if (hash(i + 90) > 0.62) {
        const b = makeBlock(bb.x, bb.z, 0.4 + hash(i + 60) * 0.6, "#6b6b6b", 0x101010);
        b.y = bb.h; b.d = hash(i + 70); surplus.push(b); world.add(b.g);
      }
    });

    // 2. connections from the core to every module, with traffic
    const coreTop = new THREE.Vector3(centre[0], 1.6, centre[1]);
    const curves = base.filter((b) => !(b.x === centre[0] && b.z === centre[1])).map((b) => {
      const end = new THREE.Vector3(b.x, b.h, b.z);
      const mid = coreTop.clone().lerp(end, 0.5); mid.y = Math.max(coreTop.y, end.y) + 0.6 + coreTop.distanceTo(end) * 0.12;
      return new THREE.QuadraticBezierCurve3(coreTop, mid, end);
    });
    const linkMat = new THREE.LineBasicMaterial({ color: STAGES[2].color, transparent: true, opacity: 0 });
    curves.forEach((c) => world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(24)), linkMat)));
    const PER = 3;
    const pPos = new Float32Array(curves.length * PER * 3);
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0, depthWrite: false });
    world.add(new THREE.Points(pGeo, pMat));

    // 3. growth: v2 floors on some modules, v3 on a few of those
    const v2: Block[] = [], v3: Block[] = [];
    base.forEach((bb, i) => {
      if (hash(i + 120) > 0.45) {
        const b = makeBlock(bb.x, bb.z, 0.35 + hash(i + 130) * 0.45, STAGES[3].color);
        b.y = bb.h; b.d = hash(i + 140); v2.push(b); world.add(b.g);
        if (hash(i + 150) > 0.55) {
          const c = makeBlock(bb.x, bb.z, 0.3 + hash(i + 160) * 0.4, STAGES[3].color);
          c.y = bb.h + b.h; c.d = hash(i + 170); v3.push(c); world.add(c.g);
        }
      }
    });

    const white = new THREE.Color("#fafaf7");
    const tints = STAGES.map((s) => new THREE.Color(s.color));
    const tmp = new THREE.Color();

    const fit = () => {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver((en) => { visible = en.some((e) => e.isIntersecting); });
    io.observe(host);

    let smooth = prog.current;
    const t0 = performance.now();
    let raf = 0;

    // place a block: rises from below the ground (k = 0..1), with an optional shrink-away (out = 0..1)
    const place = (b: Block, k: number, out = 0, jitter = 0) => {
      const s = Math.max(0.0001, k * (1 - out));
      b.g.visible = s > 0.002;
      b.g.scale.set(1, s, 1);
      b.g.position.set(b.x + jitter, b.y + (1 - k) * 2.2, b.z);
      b.face.opacity = 0.92 * k * (1 - out);
      b.edge.opacity = 0.85 * k * (1 - out);
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const time = (performance.now() - t0) / 1000;
      smooth += (prog.current - smooth) * 0.08;
      const p = smooth;
      const st = Math.min(3, Math.floor(p));

      // 0 tailored: modules drop into the outline
      outlineMat.opacity = 0.9 - span(p, 0.3, 1.0) * 0.6;
      const spike = span(p, 2.2, 2.5) * (1 - span(p, 2.6, 2.95));
      base.forEach((b, i) => {
        const k = span(p, b.d * 0.7, b.d * 0.7 + 0.35);
        const jit = spike * Math.sin(time * 38 + i) * 0.025;
        place(b, k, 0, jit);
        // edge tint follows the stage
        const goal = p < 1 ? white : tints[st];
        tmp.copy(white).lerp(goal, p < 1 ? 0 : 0.55);
        if (st === 2) tmp.lerp(tints[2], spike * 0.5);
        b.edge.color.lerp(tmp, 0.12);
      });

      // 1 cost: surplus rises (overbuilt), then gets trimmed away
      surplus.forEach((b) => place(b, span(p, 1.0 + b.d * 0.2, 1.25 + b.d * 0.2), span(p, 1.5 + b.d * 0.25, 1.75 + b.d * 0.25)));

      // 2 not break: links and traffic
      const links = span(p, 1.9, 2.15) * (1 - span(p, 3.1, 3.4) * 0.6);
      linkMat.opacity = links * 0.55;
      pMat.opacity = links;
      const speed = 0.25 + spike * 1.4;
      curves.forEach((c, ci) => {
        for (let j = 0; j < PER; j++) {
          const v = c.getPoint(((time * speed) + j / PER + hash(ci) ) % 1);
          pPos.set([v.x, v.y, v.z], (ci * PER + j) * 3);
        }
      });
      pGeo.attributes.position.needsUpdate = true;

      // 3 matures: v2 then v3
      v2.forEach((b) => place(b, span(p, 3.0 + b.d * 0.3, 3.3 + b.d * 0.3)));
      v3.forEach((b) => place(b, span(p, 3.45 + b.d * 0.25, 3.75 + b.d * 0.25)));

      // camera: slow orbit, lifts a little as the system grows
      const ang = 0.75 + time * 0.06 + p * 0.25;
      // pulled back enough that the surplus sprawl (radius ~3.8) stays in frame on a square-ish stage
      const r = (camera.aspect < 0.9 ? 15 : 13) + span(p, 3, 4) * 1.2;
      camera.position.set(Math.cos(ang) * r, 8.4 + span(p, 3, 4) * 1.4, Math.sin(ang) * r);
      camera.lookAt(0, 0.8 + span(p, 3, 4) * 0.5, 0);
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [mode]);

  // reduced motion (and the server render): the plain card grid
  if (mode === "static" || mode === "pending") return <>{children}</>;

  return (
    <div ref={section} className="sysb" style={{ "--steps": reasons.length } as React.CSSProperties}>
      <div className="sysb-sticky">
        <div className="sysb-text">
          <div className="sysb-top" aria-hidden="true">
            <span className="label"><span className="c-signal">{String(active + 1).padStart(2, "0")}</span> / {String(reasons.length).padStart(2, "0")}</span>
            <span className="sysb-bar">{reasons.map((r, i) => <span key={r.k} className={i <= active ? "on" : ""} />)}</span>
          </div>
          <ol className="sysb-steps">
            {reasons.map((r, i) => (
              <li key={r.k} className={`sysb-step${i === active ? " is-active" : ""}`} aria-current={i === active ? "step" : undefined}>
                <span className="sysb-tag label" style={{ color: STAGES[i].color }}>{STAGES[i].tag}</span>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="sysb-stage">
          <span className="sysb-chip label" style={{ borderColor: STAGES[active].color, color: STAGES[active].color }}>
            <span className="sysb-chip-dot" style={{ background: STAGES[active].color }} />
            {STAGES[active].chip}
          </span>
          {mode === "3d" ? (
            <div ref={stage} className="sysb-canvas" aria-hidden="true" />
          ) : (
            <div className="sysb-flat is-active" aria-hidden="true"><ReasonVisual i={active} key={active} /></div>
          )}
        </div>
      </div>
    </div>
  );
}
