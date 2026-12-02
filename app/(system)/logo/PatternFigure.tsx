import { logoGeometry as g, logoVariants, inkBounds, cPath, oPath, xPaths, LOCKUP_FONT, type LogoVariant } from "@/lib/logo";

// PROPOSAL (30 November 2026): a pattern grown from the x.
//
// The x's two strokes keep going. Repeat the x at the rhythm of xCOx, the next
// x as far after the O as the first x is before the C, and the strokes of
// neighbouring x's meet: the lines make a lattice of diamonds. Every diamond is
// a cell that holds a CO. Every crossing of the lattice is an x.
//
// All of it comes from the logotype's geometry: the stroke, the x's slope
// (its height over its width), the x→C gap and the C and O themselves.

const STROKE = g.stroke;
/** The x's slope: rise over run of one stroke. */
const SLOPE = g.xHeight / g.xWidth;
const X_CX = g.xLeft + g.xWidth / 2;
const X_CY = g.xBase - g.xHeight / 2;
/** The ink gap from the x to the C, used again from the O to the next x. */
const X_CAP_DX = inkBounds.left < g.xLeft ? g.xLeft - inkBounds.left : 0;
const X_TO_C = g.cCx - g.radius - g.stroke / 2 - (g.xLeft + g.xWidth + X_CAP_DX);
/** One period: from an x's centre to the next x's centre, as in xCOx. */
const PERIOD = inkBounds.right + X_TO_C + (g.xWidth / 2 + X_CAP_DX) - X_CX;
/** One row: the height of a diamond. */
const ROW = PERIOD * SLOPE;
/** The CO's own centre, to place it in the middle of a diamond. */
const CO_CX = (g.cCx - g.radius - g.stroke / 2 + inkBounds.right) / 2;
const CO_CY = g.midY;

export const patternGeometry = { period: PERIOD, row: ROW, slope: SLOPE } as const;

export function PatternFigure({
  variant = "light",
  cols = 3,
  rows = 2,
  withCO = true,
  brick = false,
}: {
  variant?: LogoVariant;
  cols?: number;
  rows?: number;
  /** Off: the grid alone, the x's and their lines, with the cells left open. */
  withCO?: boolean;
  /** Red bricks: the cells filled in the x's red, the x's and lines in ink, the CO in white. */
  brick?: boolean;
}) {
  const base = logoVariants.find((x) => x.id === variant)!;
  const v = brick ? { ...base, bg: base.xFg, xFg: "#101F2D", fg: "#FFFFFF", label: "Red brick" } : base;
  const W = cols * PERIOD;
  const H = rows * ROW;
  // Nodes (x crossings) sit at (k·P, j·R) and (k·P + P/2, j·R + R/2).
  // Lines run through every node at slopes +m and −m, across the whole figure.
  const lines: string[] = [];
  const reach = H / SLOPE;
  for (let k = -Math.ceil(rows) - 1; k <= cols + Math.ceil(rows) + 1; k++) {
    const x0 = k * PERIOD;
    lines.push(`M ${x0 - reach} ${-H} L ${x0 + reach * 2} ${2 * H}`);
    lines.push(`M ${x0 + reach * 2} ${-H} L ${x0 - reach} ${2 * H}`);
  }
  // Fix both families so each passes through (k·P, 0): slope ±m.
  const fam = (dir: 1 | -1, k: number) => {
    const x0 = k * PERIOD;
    const dx = (2 * H) / SLOPE;
    return `M ${x0 - dx} ${-dir * 2 * H} L ${x0 + dx} ${dir * 2 * H}`;
  };
  const strokes: string[] = [];
  for (let k = -2 * rows - 2; k <= cols + 2 * rows + 2; k++) {
    strokes.push(fam(1, k), fam(-1, k));
  }
  // Diamond centres: (k·P + P/2, j·R) and (k·P, j·R + R/2).
  const cells: { x: number; y: number }[] = [];
  for (let j = -1; j <= rows + 1; j++) {
    for (let k = -1; k <= cols + 1; k++) {
      cells.push({ x: k * PERIOD + PERIOD / 2, y: j * ROW });
      cells.push({ x: k * PERIOD, y: j * ROW + ROW / 2 });
    }
  }
  void lines;
  // The crossings: (k·P, j·R) and (k·P + P/2, j·R + R/2). Each is the logo's own x,
  // at full size and stroke; the hairlines run on from its centrelines.
  const nodes: { x: number; y: number }[] = [];
  for (let j = -1; j <= rows + 1; j++) {
    for (let k = -1; k <= cols + 1; k++) {
      nodes.push({ x: k * PERIOD, y: j * ROW });
      nodes.push({ x: k * PERIOD + PERIOD / 2, y: j * ROW + ROW / 2 });
    }
  }
  const [xa, xb] = xPaths();
  const co = `${cPath()} ${oPath()}`;
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto"
      role="img"
      aria-label={`Pattern proposal, ${v.label.toLowerCase()}: the x's strokes continue into a lattice${withCO ? ", a CO in each cell" : " with the cells left open"}, an x at every crossing`}
    >
      <rect width={W} height={H} fill={v.bg} />
      {/* The lattice is a 1 pt hairline at any size: 1 pt is 4/3 CSS px, held by a non-scaling stroke. */}
      <g fill="none" stroke={v.xFg} strokeWidth={4 / 3} strokeLinecap="butt">
        {strokes.map((d, i) => (
          <path key={i} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
      <g fill="none" stroke={v.xFg} strokeWidth={STROKE} strokeLinecap="butt">
        {nodes.map((n, i) => (
          <g key={i} transform={`translate(${n.x - X_CX} ${n.y - X_CY})`}>
            <path d={xa} />
            <path d={xb} />
          </g>
        ))}
      </g>
      <g fill="none" stroke={v.fg} strokeWidth={STROKE} strokeLinecap="butt" display={withCO ? undefined : "none"}>
        {cells.map((c, i) => (
          <path key={i} d={co} transform={`translate(${c.x - CO_CX} ${c.y - CO_CY})`} />
        ))}
      </g>
    </svg>
  );
}

/** Where the x's centre sits in the pattern's first period: a crossing. */
export const patternOrigin = { x: X_CX, y: X_CY };

// ── The same grid as an ASCII field (proposal) ───────────────────────
// Follows the ASCII rules on /ascii: the site's ramp only, Untitled Sans on a
// square cell, glyphs in the surface's own colour, density carrying the image,
// and the field only, never the wordmark. The field is the x-lattice: each cell
// is as dense as it is close to a lattice line, densest where two lines cross,
// where the x sits. A faint swell keeps it from reading as a hard rule.

const RAMP = " .·,:;irsxnvuoχ#%@";

/**
 * A ramp built only from the name, Expanding Civilizational Optionality: its
 * letters in lower and upper case, plus punctuation, ordered light to dense
 * by ink coverage measured in Untitled Sans 400 (canvas, 30 Nov 2026).
 */
export const NAME_RAMP = " .-',:–;\"*i—!lI/()tvcxz?LnYyToeaVCpXdPZAEgOGDN&";

export function AsciiPatternFigure({
  variant = "light",
  cols = 3,
  rows = 2,
  cellsAcross = 48,
  ramp = RAMP,
  brick = false,
}: {
  /** The glyphs, light to dense. */
  ramp?: string;
  /** Red ground, glyphs in the deep blue. */
  brick?: boolean;
  variant?: LogoVariant;
  cols?: number;
  rows?: number;
  /** How many glyph cells across the figure. */
  cellsAcross?: number;
}) {
  const base = logoVariants.find((x) => x.id === variant)!;
  const v = brick ? { ...base, bg: base.xFg, fg: "#101F2D", label: "Red brick" } : base;
  const glyph = (t: number) => ramp[Math.min(ramp.length - 1, Math.max(0, Math.floor(t * (ramp.length - 1))))];
  const W = cols * PERIOD;
  const H = rows * ROW;
  const cell = W / cellsAcross;
  const nRows = Math.ceil(H / cell);
  const norm = Math.hypot(1, SLOPE);
  // Perpendicular distance to the nearest line of each family, in logo units.
  const dist = (x: number, y: number, sign: 1 | -1) => {
    const u = y - sign * SLOPE * x;
    const r = ((u % ROW) + ROW) % ROW;
    return Math.min(r, ROW - r) / norm;
  };
  const reach = cell * 1.3;
  const rowsText: { y: number; xs: string; text: string }[] = [];
  for (let j = 0; j < nRows; j++) {
    const cy = (j + 0.5) * cell;
    let text = "";
    const xs: string[] = [];
    for (let i = 0; i < cellsAcross; i++) {
      const cx = (i + 0.5) * cell;
      const a = Math.exp(-dist(cx, cy, 1) / reach);
      const b = Math.exp(-dist(cx, cy, -1) / reach);
      // Lines carry the field; crossings (both near) are densest.
      const val = Math.min(1, Math.max(a, b) * 0.78 + a * b * 0.5);
      const g = glyph(val);
      text += g === " " ? " " : g;
      xs.push((i * cell + cell * 0.18).toFixed(1));
    }
    rowsText.push({ y: cy + cell * 0.32, xs: xs.join(" "), text });
  }
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto"
      role="img"
      aria-label={`Pattern proposal, ${v.label.toLowerCase()}: a generated ASCII field drawn from the x-lattice, densest where the lines cross`}
    >
      <rect width={W} height={H} fill={v.bg} />
      <g fill={v.fg} fontFamily={LOCKUP_FONT} fontSize={cell * 0.9} aria-hidden="true">
        {rowsText.map((r, j) => (
          <text key={j} x={r.xs} y={r.y.toFixed(1)}>
            {r.text}
          </text>
        ))}
      </g>
    </svg>
  );
}
