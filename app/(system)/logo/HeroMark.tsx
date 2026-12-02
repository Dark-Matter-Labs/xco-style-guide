import { logoGeometry as g, inkBounds, cPath, oPath, xPaths, X_COLOUR } from "@/lib/logo";
import { lockupLayout, HALF_X } from "@/lib/logo-lockups";
import { patternGeometry } from "./PatternFigure";

// The logo page opens on xCO, centred. On hover (or keyboard focus) the logo
// slides left, the full name unfolds beside it, and the lattice grows out of
// the x: line segments draw outward from the x along its own strokes, and each
// time a line reaches a crossing, an x appears there and sends out the next
// lines. Every segment takes its own time, so the growth spreads unevenly
// across the grid. The lattice never crosses the name. Plain CSS (timings are
// computed here, once), so it also runs where scripts do not.

const layout = lockupLayout("horizontal", "light");
const [x1, x2] = xPaths();
const { period: P, row: R } = patternGeometry;

/** The x's centre: where the lattice grows from. */
const XC = { x: g.xLeft + g.xWidth / 2, y: g.xBase - g.xHeight / 2 };

const X_SCALE = 0.42;
/** Half the x's ink, from its centre: half its width plus the butt-cap overhang. */
const X_HALF = XC.x - inkBounds.left;
/** The least space between a shrunk x and the name. */
const X_GAP = 3;

/**
 * In this animation only, the name sits a little closer to the CO, so the
 * lattice crossing just past the "L" of CIVILIZATIONAL takes a full-size x
 * with clear space around it, like every other crossing.
 */
const NAME_CLEAR = 6;
const nameLines = layout.parts.filter((p) => p.name.startsWith("Name, line"));
const CROSSING_X = XC.x + 4 * (P / 2);
const NAME_SHIFT = Math.max(0, Math.max(...nameLines.map((p) => p.ink.r)) + NAME_CLEAR - (CROSSING_X - X_HALF * X_SCALE));
const lines = nameLines.map((p) => ({ ...p, ink: { ...p.ink, l: p.ink.l - NAME_SHIFT, r: p.ink.r - NAME_SHIFT } }));


/**
 * The stage: whole lattice steps (half a period) out from the x, so every edge of
 * the box lies on the lattice and the lines meet the edges at crossings. Three
 * steps left of the x, seven right (room for the name), two above and below.
 */
const STEP = { x: P / 2, y: R / 2 };
const STAGE = { l: XC.x - 3 * STEP.x, t: XC.y - 2 * STEP.y, r: XC.x + 7 * STEP.x, b: XC.y + 2 * STEP.y };
const SW = STAGE.r - STAGE.l;
const SH = STAGE.b - STAGE.t;
/** Shift that centres xCO alone on the stage while the name is hidden. */
const CENTRE_SHIFT = (STAGE.l + STAGE.r) / 2 - (inkBounds.left + inkBounds.right) / 2;
/** About 1 pt at the stage's usual on-screen width. */
const HAIRLINE = SW / 860;

/**
 * The name's three lines, each its own box with a little room around it. A
 * lattice line runs on unless it would cross a line of the name; then it stops
 * at that line's box. So the lines that meet just past the "L" are drawn whole.
 */
const LINE_PAD = 4;
const nameBoxes = lines.map((p) => ({ l: p.ink.l - LINE_PAD, t: p.ink.t - LINE_PAD, r: p.ink.r + LINE_PAD, b: p.ink.b + LINE_PAD }));
type Box = (typeof nameBoxes)[number];
const inBox = (x: number, y: number, k: Box) => x > k.l && x < k.r && y > k.t && y < k.b;

// ── The growth: a lattice graph, timed outward from the x ─────────────
// Nodes are the lattice's crossings, (i·P/2, j·R/2) from the x with i + j even.
// Each edge joins diagonal neighbours. Edge durations are seeded-random, and a
// node's arrival time is its quickest path from the x (Dijkstra), so the
// growth fronts arrive unevenly.

type Node = { i: number; j: number; x: number; y: number };
const key = (i: number, j: number) => `${i},${j}`;

const nodes = new Map<string, Node>();
const margin = { x: P / 2, y: R / 2 };
for (let j = -8; j <= 8; j++) {
  for (let i = -12; i <= 12; i++) {
    if ((i + j) % 2 !== 0) continue;
    const x = XC.x + (i * P) / 2;
    const y = XC.y + (j * R) / 2;
    if (x < STAGE.l - margin.x || x > STAGE.r + margin.x || y < STAGE.t - margin.y || y > STAGE.b + margin.y) continue;
    nodes.set(key(i, j), { i, j, x, y });
  }
}

/** Seeded random in [0, 1): the same growth on every render, server and client. */
let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

const segHits = (a: Node, b: Node) => {
  // Does the segment touch a line of the name? Sample along it.
  for (let t = 0; t <= 1; t += 0.01) {
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    if (nameBoxes.some((k) => inBox(x, y, k))) return true;
  }
  return false;
};

type Edge = { a: Node; b: Node; dur: number };
type Pt = { x: number; y: number };
const lerp = (a: Pt, b: Pt, t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
/** Where a line first enters and last leaves the name's boxes, as fractions along it (Liang-Barsky per box). */
const clipToBox = (a: Pt, b: Pt): [number, number] => {
  const dx = b.x - a.x, dy = b.y - a.y;
  let first = 1, last = 0;
  for (const k of nameBoxes) {
    let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, a.x - k.l], [dx, k.r - a.x], [-dy, a.y - k.t], [dy, k.b - a.y]]) {
      if (p === 0) { if (q < 0) { t0 = 1; t1 = 0; } continue; }
      const t = q / p;
      if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    }
    if (t0 < t1) { first = Math.min(first, t0); last = Math.max(last, t1); }
  }
  return [first, last];
};
/** Part-lines that stop at the name's box: they grow from their crossing, and go no further. */
const stubs: { from: Node; to: Pt; dur: number }[] = [];
const edges: Edge[] = [];
const adj = new Map<string, { to: string; e: Edge }[]>();
for (const n of Array.from(nodes.values())) {
  for (const [di, dj] of [[1, 1], [1, -1]] as const) {
    const m = nodes.get(key(n.i + di, n.j + dj));
    if (!m) continue;
    if (segHits(n, m)) {
      // Close the lattice against the name: keep the parts of the line outside its box.
      const [t0, t1] = clipToBox(n, m);
      const dur = 0.22 + rand() * 0.38;
      if (t0 > 0.02) stubs.push({ from: n, to: lerp(n, m, t0), dur: dur * t0 });
      if (t1 < 0.98) stubs.push({ from: m, to: lerp(n, m, t1), dur: dur * (1 - t1) });
      continue;
    }
    const e: Edge = { a: n, b: m, dur: 0.22 + rand() * 0.38 };
    edges.push(e);
    const ka = key(n.i, n.j), kb = key(m.i, m.j);
    adj.set(ka, [...(adj.get(ka) ?? []), { to: kb, e }]);
    adj.set(kb, [...(adj.get(kb) ?? []), { to: ka, e }]);
  }
}

// Dijkstra from the x, with a small pause at each crossing before it sends out lines.
const START = 0.35; // after the slide begins
const arrive = new Map<string, number>([[key(0, 0), START]]);
const done = new Set<string>();
while (true) {
  let best: string | null = null;
  for (const [k, t] of Array.from(arrive)) if (!done.has(k) && (best === null || t < arrive.get(best)!)) best = k;
  if (best === null) break;
  done.add(best);
  const t0 = arrive.get(best)!;
  for (const { to, e } of adj.get(best) ?? []) {
    const t = t0 + e.dur + 0.04 + rand() * 0.12;
    if (!done.has(to) && t < (arrive.get(to) ?? Infinity)) arrive.set(to, t);
  }
}

/** Each edge, drawn from whichever end the growth reaches first. */
const drawn = edges
  .map((e) => {
    const ta = arrive.get(key(e.a.i, e.a.j));
    const tb = arrive.get(key(e.b.i, e.b.j));
    if (ta === undefined && tb === undefined) return null;
    const [from, to, t] = (ta ?? Infinity) <= (tb ?? Infinity) ? [e.a, e.b, ta!] : [e.b, e.a, tb!];
    return { d: `M ${from.x} ${from.y} L ${to.x} ${to.y}`, len: Math.hypot(to.x - from.x, to.y - from.y), delay: t, dur: e.dur };
  })
  .filter((x): x is NonNullable<typeof x> => x !== null)
  .concat(
    stubs
      .filter((st) => arrive.has(key(st.from.i, st.from.j)))
      .map((st) => ({
        d: `M ${st.from.x} ${st.from.y} L ${st.to.x} ${st.to.y}`,
        len: Math.hypot(st.to.x - st.from.x, st.to.y - st.from.y),
        delay: arrive.get(key(st.from.i, st.from.j))!,
        dur: st.dur,
      })),
  );

/** The x's that appear at each crossing as the lines reach it (not the logo's own). */

const crossings = Array.from(nodes.values())
  .filter((n) => !(n.i === 0 && n.j === 0))
  .filter((n) => arrive.has(key(n.i, n.j)))
  .map((n) => {
    // Each x is as big as the others unless it sits close to the name; then it
    // shrinks to clear the nearest line of the name by a small gap.
    const room = Math.min(
      ...lines.map((p) => {
        const dx = Math.max(p.ink.l - n.x, 0, n.x - p.ink.r);
        const dy = Math.max(p.ink.t - n.y, 0, n.y - p.ink.b);
        return Math.max(dx, dy);
      }),
    ) - X_GAP;
    return { ...n, scale: Math.min(X_SCALE, room / X_HALF), delay: arrive.get(key(n.i, n.j))! };
  })
  .filter((n) => n.scale >= 0.25 && !nameBoxes.some((k) => inBox(n.x, n.y, k)));

const CSS = `
.hm { display: block; width: 100%; margin: 0 auto; outline: none; cursor: default; }
.hm:focus-visible { outline: 2px solid var(--focus-ring, #335D76); outline-offset: 8px; }
.hm-slide { transform: translateX(${CENTRE_SHIFT}px); transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
.hm-line { opacity: 0; transition: opacity 0.35s ease; }
.hm-e { transition: stroke-dashoffset 0.2s ease; }
.hm-n { opacity: 0; transform-box: fill-box; transform-origin: center; transform: scale(0.4); transition: opacity 0.2s ease, transform 0.2s ease; }
.hm:hover .hm-slide, .hm:focus-visible .hm-slide { transform: translateX(0); }
.hm:hover .hm-e, .hm:focus-visible .hm-e { stroke-dashoffset: 0 !important; transition: stroke-dashoffset var(--dur) linear var(--d); }
.hm:hover .hm-n, .hm:focus-visible .hm-n { opacity: 1; transform: scale(1); transition: opacity 0.25s ease var(--d), transform 0.35s cubic-bezier(0.3, 1.4, 0.5, 1) var(--d); }
.hm:hover .hm-line-1, .hm:focus-visible .hm-line-1 { opacity: 1; transition-delay: 0.35s; }
.hm:hover .hm-line-2, .hm:focus-visible .hm-line-2 { opacity: 1; transition-delay: 0.45s; }
.hm:hover .hm-line-3, .hm:focus-visible .hm-line-3 { opacity: 1; transition-delay: 0.55s; }
@media (prefers-reduced-motion: reduce) {
  .hm-slide, .hm-line, .hm-e, .hm-n { transition: none !important; }
}
`;

export function HeroMark() {
  return (
    <div className="text-xco-ink">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <svg
        className="hm"
        viewBox={`${STAGE.l} ${STAGE.t} ${SW} ${SH}`}
        role="img"
        tabIndex={0}
        aria-label="xCO. Hover or focus to see the full name Expanding Civilizational Optionality unfold beside it, and lines grow out of the x into a lattice, an x appearing at each crossing as the lines reach it."
      >
        <g className="hm-slide">
          <g fill="none" stroke={X_COLOUR} strokeWidth={HAIRLINE} aria-hidden="true">
            {drawn.map((e, i) => (
              <path
                key={i}
                className="hm-e"
                d={e.d}
                strokeDasharray={e.len}
                strokeDashoffset={e.len}
                style={{ ["--d" as string]: `${e.delay.toFixed(2)}s`, ["--dur" as string]: `${e.dur.toFixed(2)}s` }}
              />
            ))}
          </g>
          <g fill="none" stroke={X_COLOUR} strokeWidth={g.stroke} strokeLinecap="butt" aria-hidden="true">
            {crossings.map((n, i) => (
              <g key={i} transform={`translate(${n.x} ${n.y}) scale(${n.scale}) translate(${-XC.x} ${-XC.y})`}>
                <g className="hm-n" style={{ ["--d" as string]: `${n.delay.toFixed(2)}s` }}>
                  <path d={x1} />
                  <path d={x2} />
                </g>
              </g>
            ))}
          </g>
          <g fill="none" stroke={X_COLOUR} strokeWidth={g.stroke} strokeLinecap="butt">
            <path d={x1} />
            <path d={x2} />
          </g>
          <g fill="none" stroke="currentColor" strokeWidth={g.stroke} strokeLinecap="butt">
            <path d={cPath()} />
            <path d={oPath()} />
          </g>
          {lines.map((l, i) => (
            <g
              key={l.name}
              transform={`translate(${-NAME_SHIFT} 0)`}
              className={`hm-line hm-line-${i + 1}`}
              fill="currentColor"
              dangerouslySetInnerHTML={{ __html: l.markup.replace(/fill="[^"]*"/, 'fill="currentColor"') }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
