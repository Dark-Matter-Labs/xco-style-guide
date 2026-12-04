"use client";

import { useEffect, useRef } from "react";
import { logoGeometry as g, inkBounds, cPath, oPath, xPaths, X_COLOUR } from "@/lib/logo";
import { patternGeometry } from "./PatternFigure";

// PROPOSAL (2 December 2026): the second landing animation.
//
// xCO sits centred, face on. On hover (or keyboard focus) it lies down: the
// mark tips back into an isometric view with a little depth to its strokes,
// and the ground beneath it is drawn in perspective. The lattice grows out of
// the x along its own strokes, crossing by crossing, an x appearing at each
// crossing as the lines reach it, until it fades into the distance.
// The lattice is the pattern's own (period and row from the logotype), so the
// C and O sit in a diamond of it. Plain CSS 3D; timings computed here, once.

const [x1, x2] = xPaths();
const { period: P, row: R } = patternGeometry;

/** The x's centre: where the ground grows from. */
const XC = { x: g.xLeft + g.xWidth / 2, y: g.xBase - g.xHeight / 2 };
/** The mark's ink centre: the pivot it lies down around. */
const MC = { x: (inkBounds.left + inkBounds.right) / 2, y: (inkBounds.top + inkBounds.bottom) / 2 };

/** The window: the first animation's stage, ten lattice steps by four, so both boxes are the same size. */
const SW = 10 * (P / 2);
const SH = 4 * (R / 2);
/** The ground: a square plane, SCALE times the window's width, centred on the mark; big enough to fill the window when tilted. */
const SCALE = 4;
const GW = SW * SCALE;
const G = { l: MC.x - GW / 2, t: MC.y - GW / 2 };
/** About 1 pt at the window's usual on-screen width. */
const HAIRLINE = SW / 860;

/** A box in the ground's units, as percentages of the plane, for absolute placement. */
const pct = (l: number, t: number, w: number, h: number) => ({
  left: `${((l - G.l) / GW) * 100}%`,
  top: `${((t - G.t) / GW) * 100}%`,
  width: `${(w / GW) * 100}%`,
  height: `${(h / GW) * 100}%`,
});

// ── The growth: lattice crossings, timed outward from the x (Dijkstra) ──
type Node = { i: number; j: number; x: number; y: number };
const key = (i: number, j: number) => `${i},${j}`;
const nodes = new Map<string, Node>();
const reach = GW / 2;
for (let j = -24; j <= 24; j++) {
  for (let i = -24; i <= 24; i++) {
    if ((i + j) % 2 !== 0) continue;
    const x = XC.x + (i * P) / 2;
    const y = XC.y + (j * R) / 2;
    // A disc of ground: the lattice ends on a circle, faded out by the mask.
    if (Math.hypot(x - MC.x, y - MC.y) > reach) continue;
    nodes.set(key(i, j), { i, j, x, y });
  }
}

let seed = 11;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

type Edge = { a: Node; b: Node; dur: number };
const edges: Edge[] = [];
const adj = new Map<string, { to: string; e: Edge }[]>();
for (const n of Array.from(nodes.values())) {
  for (const [di, dj] of [[1, 1], [1, -1]] as const) {
    const m = nodes.get(key(n.i + di, n.j + dj));
    if (!m) continue;
    const e: Edge = { a: n, b: m, dur: 0.2 + rand() * 0.34 };
    edges.push(e);
    const ka = key(n.i, n.j), kb = key(m.i, m.j);
    adj.set(ka, [...(adj.get(ka) ?? []), { to: kb, e }]);
    adj.set(kb, [...(adj.get(kb) ?? []), { to: ka, e }]);
  }
}

/** The ground starts building the moment the mark starts to lie down: tilt and growth run together. */
const START = 0.05;
const arrive = new Map<string, number>([[key(0, 0), START]]);
const done = new Set<string>();
while (true) {
  let best: string | null = null;
  for (const [k, t] of Array.from(arrive)) if (!done.has(k) && (best === null || t < arrive.get(best)!)) best = k;
  if (best === null) break;
  done.add(best);
  const t0 = arrive.get(best)!;
  for (const { to, e } of adj.get(best) ?? []) {
    const t = t0 + e.dur + 0.03 + rand() * 0.1;
    if (!done.has(to) && t < (arrive.get(to) ?? Infinity)) arrive.set(to, t);
  }
}

/** When each line has finished drawing, by its two crossings. */
const finished = new Map<string, number>();
const pairKey = (a: { i: number; j: number }, b: { i: number; j: number }) => [key(a.i, a.j), key(b.i, b.j)].sort().join("|");
const drawn = edges
  .map((e) => {
    const ta = arrive.get(key(e.a.i, e.a.j));
    const tb = arrive.get(key(e.b.i, e.b.j));
    if (ta === undefined && tb === undefined) return null;
    const [from, to, t] = (ta ?? Infinity) <= (tb ?? Infinity) ? [e.a, e.b, ta!] : [e.b, e.a, tb!];
    finished.set(pairKey(e.a, e.b), t + e.dur);
    return { d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`, len: Math.hypot(to.x - from.x, to.y - from.y), delay: t, dur: e.dur };
  })
  .filter((x): x is NonNullable<typeof x> => x !== null);

/** Light brick: the x's red, lightened toward the ground (a CSS variable, so dark mode can darken it). */
const TILE_COLOUR = "var(--hi-tile)";
const X_SCALE = 0.42;

// -- Tiles blink as they are built --
// A tile is a lattice diamond, centred half a step from the crossings (i + j odd).
// The moment its fourth side finishes drawing, it flashes light brick red once.
const H = P / 2;
const tiles: { d: string; delay: number; cx: number; cy: number }[] = [];
for (let j = -24; j <= 24; j++) {
  for (let i = -24; i <= 24; i++) {
    if (Math.abs(i + j) % 2 !== 1) continue;
    if (i === 1 && j === 0) continue; // the CO's own diamond stays clear
    const cx = XC.x + i * H;
    const cy = XC.y + j * H;
    const corners = [{ i: i - 1, j }, { i, j: j - 1 }, { i: i + 1, j }, { i, j: j + 1 }];
    const sides = corners.map((c, k) => finished.get(pairKey(c, corners[(k + 1) % 4])));
    if (sides.some((t) => t === undefined)) continue;
    tiles.push({
      d: `M ${cx - H} ${cy} L ${cx} ${cy - H} L ${cx + H} ${cy} L ${cx} ${cy + H} Z`,
      delay: Math.max(...(sides as number[])),
      cx,
      cy,
    });
  }
}
/** When the ground is finished: the last line drawn and the last tile's blink over (seconds after the start). */
const BUILT = Math.max(...drawn.map((e) => e.delay + e.dur), ...tiles.map((t) => t.delay + 1.1));
/** Once it is built, the mouse turns the ground: across the window turns it a quarter turn about its upright (almost half a turn), up and down tilts it. Left alone, it settles back to its main position. */
const TURN = 160;
/**
 * Up and down moves the camera: mouse at the top looks down from high above
 * (the ground tilted to 25°), at the bottom it drops low toward the horizon (80°).
 */
const TILT_UP = 35;
const TILT_DOWN = 20;
/** With the mouse still (or gone) this long, the view eases back to its main position, xCO centred. */
const IDLE_MS = 1500;

const crossings = Array.from(nodes.values())
  .filter((n) => !(n.i === 0 && n.j === 0) && arrive.has(key(n.i, n.j)))
  .map((n) => ({ ...n, delay: arrive.get(key(n.i, n.j))! }));

// ── The y axis: cubes ──────────────────────────────────────────────────
// Each x also gets an upright arm, and from each crossing a line runs up and
// down, one lattice side each way, to a copy of the lattice above the ground
// and one below. The diamonds become the faces of cubes. Only near the middle,
// faded out by the edge of a smaller disc, so the page stays light.
/** One cube side: a diamond's edge. */
const SIDE = Math.hypot(P / 2, R / 2);
/** How far out the cubes reach, and where they start to fade. */
const CUBE_REACH = reach * 0.5;
const nearMid = (x: number, y: number) => Math.hypot(x - MC.x, y - MC.y) <= CUBE_REACH;
const fade = (x: number, y: number) => {
  const d = Math.hypot(x - MC.x, y - MC.y) / CUBE_REACH;
  return d <= 0.6 ? 1 : Math.max(0, (1 - d) / 0.4);
};
/** Time for an upright to grow to full height. */
const RISE = 0.3;
const uprights = Array.from(nodes.values())
  .filter((n) => arrive.has(key(n.i, n.j)) && nearMid(n.x, n.y))
  .map((n) => ({ x: n.x, y: n.y, delay: arrive.get(key(n.i, n.j))!, o: fade(n.x, n.y), main: n.i === 0 && n.j === 0 }))
  .filter((u) => u.o > 0.02);
/** The lattice copies above and below: lines near the middle, drawn once the uprights at their ends have risen. */
const cubeEdges = drawn.filter((e) => {
  const [, ax, ay, , bx, by] = e.d.split(" ").map(Number);
  return nearMid(ax, ay) && nearMid(bx, by);
});
/**
 * The blink spreads through the cubes, not only the ground: some tiles of the
 * layers above and below, and some upright faces between two crossings, flash
 * once as they are closed. Chosen by seeded chance, so the light jumps between
 * planes as the growth passes. Only well inside the cubes, where nothing fades.
 */
const inCore = (x: number, y: number) => Math.hypot(x - MC.x, y - MC.y) <= CUBE_REACH * 0.6;
const layerTiles = (["up", "down"] as const).map((layer) =>
  tiles
    .filter((t) => inCore(t.cx, t.cy) && rand() < 0.3)
    .map((t) => ({ d: t.d, delay: t.delay + RISE + 0.1 + rand() * 0.2, layer })),
);
/** Upright faces: the wall standing on one lattice line, half above the ground or half below. */
const faces = cubeEdges
  .map((e) => {
    const [, ax, ay, , bx, by] = e.d.split(" ").map(Number);
    return { ax, ay, bx, by, e };
  })
  .filter((f) => inCore((f.ax + f.bx) / 2, (f.ay + f.by) / 2) && rand() < 0.35)
  .map((f) => ({
    x: (f.ax + f.bx) / 2,
    y: (f.ay + f.by) / 2,
    len: Math.hypot(f.bx - f.ax, f.by - f.ay),
    angle: (Math.atan2(f.by - f.ay, f.bx - f.ax) * 180) / Math.PI,
    up: rand() < 0.5,
    delay: f.e.delay + RISE + f.e.dur + rand() * 0.25,
  }));

/** The x's upright arm: as long as its diagonal arms. */
const ARM = Math.hypot(g.xWidth, g.xHeight) / 2;

// ── The mark: the x lies on the ground, the CO stands up from it ──
// On hover the x lies flat with the lattice (the ground, the x axis) while the
// C and O rise to stand upright on their baseline, perpendicular to it (the y axis), their base on the x's centre line.
const PAD = g.stroke;
const X_BOX = { l: inkBounds.left - PAD, t: inkBounds.top - PAD, r: g.xLeft + g.xWidth + (g.xLeft - inkBounds.left) + PAD, b: inkBounds.bottom + PAD };
const CO_BOX = { l: g.cCx - g.radius - g.stroke / 2 - PAD, t: g.capTop - PAD, r: inkBounds.right + PAD, b: g.baseline };
/** The C and O stand on the x's centre line, not their own baseline: slide their base up to it, as a share of the box height. */
const CO_RISE = (g.baseline - XC.y) / (CO_BOX.b - CO_BOX.t);

const CSS = `
.hi { position: relative; display: block; width: 100%; height: 100svh; min-height: 480px; overflow: hidden; outline: none; perspective: 2200px; perspective-origin: 50% 0%; }
.hi { --hi-tile: #F6CDBE; }
.dark .hi, [data-mode="dark"] .hi { --hi-tile: #6E3423; }
.hi:focus-visible { outline: 2px solid var(--focus-ring, #335D76); outline-offset: 8px; }
.hi-plane { position: absolute; left: ${50 - SCALE * 50}%; top: 50%; width: ${SCALE * 100}%; aspect-ratio: 1; translate: 0 -50%; transform-style: preserve-3d; transform: rotateX(0deg) rotateZ(0deg); transition: transform 0.9s cubic-bezier(0.3, 0.6, 0.2, 1); }
.hi-ground { position: absolute; inset: 0; width: 100%; height: 100%; -webkit-mask-image: radial-gradient(closest-side, #000 70%, transparent 100%); mask-image: radial-gradient(closest-side, #000 70%, transparent 100%); }
.hi-layer { position: absolute; display: block; overflow: visible; }
.hi-co { transform-origin: 50% 100%; transform: rotateX(0deg); transition: transform 0.9s cubic-bezier(0.3, 0.6, 0.2, 1); }
.hi.is-on .hi-co, .hi:focus-visible .hi-co { transform: translateY(${(-CO_RISE * 100).toFixed(3)}%) rotateX(-90deg); }
.hi-side { opacity: 0; transition: opacity 0.3s ease; }
.hi-e { transition: stroke-dashoffset 0.25s ease; }
.hi-n { opacity: 0; transform-box: fill-box; transform-origin: center; transform: scale(0.4); transition: opacity 0.2s ease, transform 0.2s ease; }
.hi.is-on .hi-plane, .hi:focus-visible .hi-plane { transform: rotateX(60deg) rotateZ(-22.5deg); }
.hi.is-live .hi-plane { transform: rotateX(calc(60deg + var(--rx, 0deg))) rotateZ(calc(-22.5deg + var(--rz, 0deg))); transition: none; }
.hi.is-on .hi-side, .hi:focus-visible .hi-side { opacity: 1; transition-delay: 0.1s; }
.hi.is-on .hi-e, .hi:focus-visible .hi-e { stroke-dashoffset: 0 !important; transition: stroke-dashoffset var(--dur) linear var(--d); }
.hi.is-on .hi-n, .hi:focus-visible .hi-n { opacity: 1; transform: scale(1); transition: opacity 0.25s ease var(--d), transform 0.35s cubic-bezier(0.3, 1.4, 0.5, 1) var(--d); }
.hi-t { opacity: 0; }
.hi-v, .hi-va { position: absolute; display: block; pointer-events: none; transform-origin: 50% 50%; transform: rotateZ(calc(22.5deg - var(--rz, 0deg))) rotateX(90deg) scaleY(0); transition: transform 0.2s ease; }
.hi-v { width: 1.5px; margin-left: -0.75px; height: calc(${(2 * SIDE).toFixed(2)} * var(--u, 0px)); margin-top: calc(${(-SIDE).toFixed(2)} * var(--u, 0px)); background: ${X_COLOUR}; }
.hi-va { width: calc(var(--w) * var(--u, 0px)); margin-left: calc(var(--w) * var(--u, 0px) / -2); height: calc(var(--h) * var(--u, 0px)); margin-top: calc(var(--h) * var(--u, 0px) / -2); background: ${X_COLOUR}; }
.hi.is-on .hi-v, .hi:focus-visible .hi-v { transform: rotateZ(calc(22.5deg - var(--rz, 0deg))) rotateX(90deg) scaleY(1); transition: transform ${RISE}s ease-out var(--d); }
.hi.is-on .hi-va, .hi:focus-visible .hi-va { transform: rotateZ(calc(22.5deg - var(--rz, 0deg))) rotateX(90deg) scaleY(1); transition: transform 0.35s cubic-bezier(0.3, 1.4, 0.5, 1) var(--d); }
.hi-f { position: absolute; display: block; pointer-events: none; background: var(--hi-tile); opacity: 0; width: calc(var(--l) * var(--u, 0px)); height: calc(${SIDE.toFixed(2)} * var(--u, 0px)); margin-left: calc(var(--l) * var(--u, 0px) / -2); margin-top: calc(${(SIDE / 2).toFixed(2)} * var(--u, 0px) * -1); transform-origin: 50% 50%; transform: rotateZ(var(--a)) rotateX(90deg) translateY(calc(var(--s) * ${(SIDE / 2).toFixed(2)} * var(--u, 0px))); }
.hi.is-on .hi-f, .hi:focus-visible .hi-f { animation: hi-blink 1.1s ease-in-out var(--bl) 1 both; }
.hi-up, .hi-down { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; -webkit-mask-image: radial-gradient(circle at 50% 50%, #000 ${(CUBE_REACH / GW * 100 * 0.6).toFixed(2)}%, transparent ${(CUBE_REACH / GW * 100).toFixed(2)}%); mask-image: radial-gradient(circle at 50% 50%, #000 ${(CUBE_REACH / GW * 100 * 0.6).toFixed(2)}%, transparent ${(CUBE_REACH / GW * 100).toFixed(2)}%); }
.hi-up { transform: translateZ(calc(${SIDE.toFixed(2)} * var(--u, 0px))); }
.hi-down { transform: translateZ(calc(${(-SIDE).toFixed(2)} * var(--u, 0px))); }
@keyframes hi-blink { 0%, 100% { opacity: 0; } 20%, 40% { opacity: 1; } }
.hi.is-on .hi-t, .hi:focus-visible .hi-t { animation: hi-blink 1.1s ease-in-out var(--bl) 1 both; }
@media (prefers-reduced-motion: reduce) {
  .hi-plane, .hi-side, .hi-e, .hi-n, .hi-co, .hi-v, .hi-va { transition: none !important; }
  .hi-t, .hi-f { animation: none !important; }
}
`;

type Box = { l: number; t: number; r: number; b: number };
function Layer({ box, className, children }: { box: Box; className: string; children: React.ReactNode }) {
  return (
    <svg
      className={`hi-layer ${className}`}
      viewBox={`${box.l} ${box.t} ${box.r - box.l} ${box.b - box.t}`}
      style={pct(box.l, box.t, box.r - box.l, box.b - box.t)}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/**
 * The opening of the brand guide: full bleed. xCO sits face on; the first move
 * of the mouse (or a touch, or a few seconds' wait) sets it lying down and the
 * ground growing. Once the ground is built, the mouse turns it: left to right
 * a quarter turn about its upright, up and down a small tilt.
 */
export function HeroIso() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Pixels per ground unit, for heights off the ground (CSS can't turn % into depth).
    const setUnit = () => el.style.setProperty("--u", `${((el.clientWidth * SCALE) / GW).toFixed(5)}px`);
    setUnit();
    const ro = new ResizeObserver(setUnit);
    ro.observe(el);
    // Where the mouse points (target) and where the view is (now), eased toward it each frame.
    const target = { rz: 0, rx: 0 };
    const now = { rz: 0, rx: 0 };
    let frame = 0;
    let live = false;
    let liveTimer = 0;
    const step = () => {
      now.rz += (target.rz - now.rz) * 0.06;
      now.rx += (target.rx - now.rx) * 0.06;
      el.style.setProperty("--rz", `${now.rz.toFixed(2)}deg`);
      el.style.setProperty("--rx", `${now.rx.toFixed(2)}deg`);
      const settled = Math.abs(target.rz - now.rz) < 0.01 && Math.abs(target.rx - now.rx) < 0.01;
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const follow = () => {
      if (live && !frame) frame = requestAnimationFrame(step);
    };
    const start = () => {
      if (el.classList.contains("is-on")) return;
      el.classList.add("is-on");
      if (still) return;
      // The view holds still while the ground is built, then follows the mouse.
      liveTimer = window.setTimeout(() => {
        live = true;
        el.classList.add("is-live");
        follow();
      }, (BUILT + RISE + 0.9) * 1000);
    };
    const timer = window.setTimeout(start, 4000);
    let idle = 0;
    const home = () => {
      target.rz = 0;
      target.rx = 0;
      follow();
    };
    const onMove = (e: PointerEvent) => {
      start();
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      target.rz = nx * TURN;
      target.rx = ny < 0 ? ny * 2 * TILT_UP : ny * 2 * TILT_DOWN;
      follow();
      window.clearTimeout(idle);
      idle = window.setTimeout(home, IDLE_MS);
    };
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) home();
    };
    document.addEventListener("mouseout", onLeave);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("keydown", start);
    return () => {
      ro.disconnect();
      window.clearTimeout(idle);
      document.removeEventListener("mouseout", onLeave);
      window.clearTimeout(timer);
      window.clearTimeout(liveTimer);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchstart", start);
      window.removeEventListener("keydown", start);
    };
  }, []);
  return (
    <div className="text-xco-ink">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div
        ref={ref}
        className="hi"
        data-built={(BUILT + RISE).toFixed(2)}
        data-unit={(SCALE / GW).toFixed(8)}
        role="img"
        tabIndex={0}
        aria-label="xCO. Move the mouse to see the x turn 22.5 degrees and lie down into an isometric view while the C and O stand upright on it while the ground beneath it is drawn in perspective: lines grow out of the x into a lattice, an x appearing at each crossing as the lines reach it."
      >
        <div className="hi-plane">
          <svg className="hi-ground" viewBox={`${G.l} ${G.t} ${GW} ${GW}`} aria-hidden="true">
            <g fill={TILE_COLOUR}>
              {tiles.map((t, i) => (
                <path key={i} className="hi-t" d={t.d} style={{ ["--bl" as string]: `${t.delay.toFixed(2)}s` }} />
              ))}
            </g>
            <g fill="none" stroke={X_COLOUR} strokeWidth={HAIRLINE}>
              {drawn.map((e, i) => (
                <path
                  key={i}
                  className="hi-e"
                  d={e.d}
                  strokeDasharray={e.len}
                  strokeDashoffset={e.len}
                  style={{ ["--d" as string]: `${e.delay.toFixed(2)}s`, ["--dur" as string]: `${e.dur.toFixed(2)}s` }}
                />
              ))}
            </g>
            <g fill="none" stroke={X_COLOUR} strokeWidth={g.stroke} strokeLinecap="butt">
              {crossings.map((n, i) => (
                <g key={i} transform={`translate(${n.x} ${n.y}) scale(${X_SCALE}) translate(${-XC.x} ${-XC.y})`}>
                  <g className="hi-n" style={{ ["--d" as string]: `${n.delay.toFixed(2)}s` }}>
                    <path d={x1} />
                    <path d={x2} />
                  </g>
                </g>
              ))}
            </g>
          </svg>
          {(["hi-up", "hi-down"] as const).map((c) => (
            <svg key={c} className={c} viewBox={`${G.l} ${G.t} ${GW} ${GW}`} aria-hidden="true">
              <g fill={TILE_COLOUR}>
                {layerTiles[c === "hi-up" ? 0 : 1].map((t, i) => (
                  <path key={i} className="hi-t" d={t.d} style={{ ["--bl" as string]: `${t.delay.toFixed(2)}s` }} />
                ))}
              </g>
              <g fill="none" stroke={X_COLOUR} strokeWidth={HAIRLINE}>
                {cubeEdges.map((e, i) => (
                  <path
                    key={i}
                    className="hi-e"
                    d={e.d}
                    strokeDasharray={e.len}
                    strokeDashoffset={e.len}
                    style={{ ["--d" as string]: `${(e.delay + RISE).toFixed(2)}s`, ["--dur" as string]: `${e.dur.toFixed(2)}s` }}
                  />
                ))}
              </g>
            </svg>
          ))}
          {faces.map((f, i) => (
            <span
              key={`f${i}`}
              className="hi-f"
              style={{
                left: pct(f.x, 0, 0, 0).left,
                top: pct(0, f.y, 0, 0).top,
                ["--l" as string]: f.len.toFixed(2),
                ["--a" as string]: `${f.angle.toFixed(2)}deg`,
                ["--s" as string]: f.up ? -1 : 1,
                ["--bl" as string]: `${f.delay.toFixed(2)}s`,
              }}
            />
          ))}
          {uprights.map((u, i) => (
            <span
              key={`v${i}`}
              className="hi-v"
              style={{ left: pct(u.x, 0, 0, 0).left, top: pct(0, u.y, 0, 0).top, opacity: u.o, ["--d" as string]: `${u.delay.toFixed(2)}s` }}
            />
          ))}
          {uprights.map((u, i) => {
            const k = u.main ? 1 : X_SCALE;
            return (
              <span
                key={`a${i}`}
                className="hi-va"
                style={{
                  left: pct(u.x, 0, 0, 0).left,
                  top: pct(0, u.y, 0, 0).top,
                  opacity: u.o,
                  ["--w" as string]: (g.stroke * k).toFixed(2),
                  ["--h" as string]: (2 * ARM * k).toFixed(2),
                  ["--d" as string]: `${(u.main ? START : u.delay).toFixed(2)}s`,
                }}
              />
            );
          })}
          <Layer box={X_BOX} className="hi-x">
            <g fill="none" stroke={X_COLOUR} strokeWidth={g.stroke} strokeLinecap="butt">
              <path d={x1} />
              <path d={x2} />
            </g>
          </Layer>
          <Layer box={CO_BOX} className="hi-co">
            <g fill="none" stroke="currentColor" strokeWidth={g.stroke} strokeLinecap="butt">
              <path d={cPath()} />
              <path d={oPath()} />
            </g>
          </Layer>
        </div>
      </div>
    </div>
  );
}
