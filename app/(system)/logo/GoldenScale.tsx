import { logoGeometry as g, inkBounds, cPath, oPath, xPaths, X_COLOUR, LOCKUP_FONT } from "@/lib/logo";

// Scale as a golden rectangle: a φ : 1 rectangle cut into squares, each square
// the next one's φ times, so one square's height is the next one's width and
// the sizes keep shrinking round a spiral. The logo sits in each square at the
// square's own scale, so every step is the last one divided by φ: 120, 74, 46,
// 28 and 18 px tall. Below 24 px the C's aperture closes, so the last is marked
// as too small.

const PHI = (1 + Math.sqrt(5)) / 2;
const H = 1000;
const W = H * PHI;
const STEPS = 5;
/** The logo's ink height, in px, at the largest step. */
const TOP_PX = 120;
const MIN_PX = 24;

type Sq = { x: number; y: number; s: number; dir: number };

/** Squares cut from the rectangle in turn: left, top, right, bottom, and round again. */
const squares: Sq[] = (() => {
  const out: Sq[] = [];
  let x = 0, y = 0, w = W, h = H;
  for (let i = 0; i < STEPS; i++) {
    const dir = i % 4;
    if (dir === 0) { out.push({ x, y, s: h, dir }); x += h; w -= h; }
    else if (dir === 1) { out.push({ x, y, s: w, dir }); y += w; h -= w; }
    else if (dir === 2) { out.push({ x: x + w - h, y, s: h, dir }); w -= h; }
    else { out.push({ x, y: y + h - w, s: w, dir }); h -= w; }
  }
  return out;
})();

/** The quarter arc of the golden spiral through each square. */
function arc(q: Sq): string {
  const { x, y, s, dir } = q;
  // Each arc runs from one corner of the square to the opposite, centred on the corner that turns inward.
  if (dir === 0) return `M ${x} ${y + s} A ${s} ${s} 0 0 1 ${x + s} ${y}`;
  if (dir === 1) return `M ${x} ${y} A ${s} ${s} 0 0 1 ${x + s} ${y + s}`;
  if (dir === 2) return `M ${x + s} ${y} A ${s} ${s} 0 0 1 ${x} ${y + s}`;
  return `M ${x + s} ${y + s} A ${s} ${s} 0 0 1 ${x} ${y}`;
}

const INK_W = inkBounds.right - inkBounds.left;
const INK_H = inkBounds.bottom - inkBounds.top;
const [x1, x2] = xPaths();

export function GoldenScale() {
  return (
    <svg
      viewBox={`-2 -2 ${W + 4} ${H + 4}`}
      className="w-full h-auto"
      role="img"
      aria-label={`The logo at five sizes in a golden rectangle, each square the next one's ${PHI.toFixed(3)} times: ${squares
        .map((_, i) => Math.round(TOP_PX / PHI ** i))
        .join(", ")} px tall. Below ${MIN_PX} px is too small.`}
    >
      <g fill="none" stroke="var(--border-default)" strokeWidth={2}>
        <rect x={0} y={0} width={W} height={H} />
        {squares.map((q, i) => (
          <rect key={i} x={q.x} y={q.y} width={q.s} height={q.s} />
        ))}
      </g>
      <g fill="none" stroke={X_COLOUR} strokeOpacity={0.45} strokeWidth={2}>
        {squares.map((q, i) => (
          <path key={i} d={arc(q)} />
        ))}
      </g>
      {squares.map((q, i) => {
        const px = Math.round(TOP_PX / PHI ** i);
        const small = px < MIN_PX;
        // The logo fills 70% of its square's width, centred.
        const k = (q.s * 0.7) / INK_W;
        const cx = q.x + q.s / 2;
        const cy = q.y + q.s / 2;
        return (
          <g key={i} opacity={small ? 0.4 : 1}>
            <g
              transform={`translate(${cx - (inkBounds.left + INK_W / 2) * k} ${cy - (inkBounds.top + INK_H / 2) * k}) scale(${k})`}
              fill="none"
              strokeWidth={g.stroke}
              strokeLinecap="butt"
            >
              <g stroke={X_COLOUR}>
                <path d={x1} />
                <path d={x2} />
              </g>
              <g stroke="currentColor">
                <path d={cPath()} />
                <path d={oPath()} />
              </g>
            </g>
            <text
              x={q.x + q.s * 0.06}
              y={q.y + q.s - q.s * 0.06}
              fontFamily={LOCKUP_FONT}
              fontSize={Math.max(24, q.s * 0.05)}
              fill={small ? "var(--xco-dusk-ink)" : "var(--xco-ink-muted)"}
            >
              {px}px{small ? " · too small" : ""}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
