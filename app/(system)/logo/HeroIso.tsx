import { logoGeometry as g, inkBounds, cPath, oPath, xPaths, X_COLOUR } from "@/lib/logo";
import { lockupLayout } from "@/lib/logo-lockups";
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

const frame = lockupLayout("horizontal", "light").frame;
const [x1, x2] = xPaths();
const { period: P, row: R } = patternGeometry;

/** The x's centre: where the ground grows from. */
const XC = { x: g.xLeft + g.xWidth / 2, y: g.xBase - g.xHeight / 2 };
/** The mark's ink centre: the pivot it lies down around. */
const MC = { x: (inkBounds.left + inkBounds.right) / 2, y: (inkBounds.top + inkBounds.bottom) / 2 };

/** The window: the same proportions as the first animation's stage. */
const SW = frame.r - frame.l + P * 0.95;
const SH = frame.b - frame.t + R * 0.9;
/** The ground: a square plane, SCALE times the window's width, centred on the mark. */
const SCALE = 3;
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
for (let j = -20; j <= 20; j++) {
  for (let i = -20; i <= 20; i++) {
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

/** The ground starts once the mark has mostly lain down. */
const START = 0.75;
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

const drawn = edges
  .map((e) => {
    const ta = arrive.get(key(e.a.i, e.a.j));
    const tb = arrive.get(key(e.b.i, e.b.j));
    if (ta === undefined && tb === undefined) return null;
    const [from, to, t] = (ta ?? Infinity) <= (tb ?? Infinity) ? [e.a, e.b, ta!] : [e.b, e.a, tb!];
    return { d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`, len: Math.hypot(to.x - from.x, to.y - from.y), delay: t, dur: e.dur };
  })
  .filter((x): x is NonNullable<typeof x> => x !== null);

const X_SCALE = 0.42;
const crossings = Array.from(nodes.values())
  .filter((n) => !(n.i === 0 && n.j === 0) && arrive.has(key(n.i, n.j)))
  .map((n) => ({ ...n, delay: arrive.get(key(n.i, n.j))! }));

// ── The mark, in layers: the strokes' depth, then the face on top ──
const DEPTH_LAYERS = 9;
/** Depth between layers, in px. */
const DEPTH_STEP = 1.4;
const PAD = g.stroke;
const MARK = { l: inkBounds.left - PAD, t: inkBounds.top - PAD, w: inkBounds.right - inkBounds.left + PAD * 2, h: inkBounds.bottom - inkBounds.top + PAD * 2 };

const CSS = `
.hi { position: relative; display: block; width: 100%; aspect-ratio: ${SW.toFixed(1)} / ${SH.toFixed(1)}; overflow: hidden; outline: none; perspective: 2200px; perspective-origin: 50% 0%; }
.hi:focus-visible { outline: 2px solid var(--focus-ring, #335D76); outline-offset: 8px; }
.hi-plane { position: absolute; left: ${50 - SCALE * 50}%; top: 50%; width: ${SCALE * 100}%; aspect-ratio: 1; translate: 0 -50%; transform-style: preserve-3d; transform: rotateX(0deg) rotateZ(0deg); transition: transform 0.9s cubic-bezier(0.3, 0.6, 0.2, 1); }
.hi-ground { position: absolute; inset: 0; width: 100%; height: 100%; -webkit-mask-image: radial-gradient(closest-side, #000 35%, transparent 100%); mask-image: radial-gradient(closest-side, #000 35%, transparent 100%); }
.hi-layer { position: absolute; display: block; }
.hi-side { opacity: 0; transition: opacity 0.3s ease; }
.hi-e { transition: stroke-dashoffset 0.25s ease; }
.hi-n { opacity: 0; transform-box: fill-box; transform-origin: center; transform: scale(0.4); transition: opacity 0.2s ease, transform 0.2s ease; }
.hi:hover .hi-plane, .hi:focus-visible .hi-plane { transform: rotateX(56deg); }
.hi:hover .hi-side, .hi:focus-visible .hi-side { opacity: 1; transition-delay: 0.1s; }
.hi:hover .hi-e, .hi:focus-visible .hi-e { stroke-dashoffset: 0 !important; transition: stroke-dashoffset var(--dur) linear var(--d); }
.hi:hover .hi-n, .hi:focus-visible .hi-n { opacity: 1; transform: scale(1); transition: opacity 0.25s ease var(--d), transform 0.35s cubic-bezier(0.3, 1.4, 0.5, 1) var(--d); }
@media (prefers-reduced-motion: reduce) {
  .hi-plane, .hi-side, .hi-e, .hi-n { transition: none !important; }
}
`;

function MarkLayer({ z, side }: { z: number; side: boolean }) {
  const ink = side ? "color-mix(in srgb, currentColor 55%, transparent)" : "currentColor";
  const x = side ? "color-mix(in srgb, " + X_COLOUR + " 70%, #000)" : X_COLOUR;
  return (
    <svg
      className={`hi-layer${side ? " hi-side" : ""}`}
      viewBox={`${MARK.l} ${MARK.t} ${MARK.w} ${MARK.h}`}
      style={{ ...pct(MARK.l, MARK.t, MARK.w, MARK.h), transform: `translateZ(${z.toFixed(1)}px)` }}
      aria-hidden="true"
    >
      <g fill="none" stroke={x} strokeWidth={g.stroke} strokeLinecap="butt">
        <path d={x1} />
        <path d={x2} />
      </g>
      <g fill="none" stroke={ink} strokeWidth={g.stroke} strokeLinecap="butt">
        <path d={cPath()} />
        <path d={oPath()} />
      </g>
    </svg>
  );
}

export function HeroIso() {
  return (
    <div className="py-8 text-xco-ink">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div
        className="hi"
        role="img"
        tabIndex={0}
        aria-label="xCO. Hover or focus to see the mark lie down into an isometric view while the ground beneath it is drawn in perspective: lines grow out of the x into a lattice, an x appearing at each crossing as the lines reach it."
      >
        <div className="hi-plane">
          <svg className="hi-ground" viewBox={`${G.l} ${G.t} ${GW} ${GW}`} aria-hidden="true">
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
          {Array.from({ length: DEPTH_LAYERS }, (_, k) => (
            <MarkLayer key={k} z={k * DEPTH_STEP} side />
          ))}
          <MarkLayer z={DEPTH_LAYERS * DEPTH_STEP} side={false} />
        </div>
      </div>
    </div>
  );
}
