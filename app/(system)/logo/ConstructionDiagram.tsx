import { logoGeometry, cPath, oPath, xPaths, inkBounds } from "@/lib/logo";
import { typography } from "@/lib/design-tokens";

const TEXTURE = 0.75;    // texture weight — guides, per the two-weight system
const STRUCTURAL = 1.5;  // structural weight — measured extents

/**
 * The mark with its construction grid exposed: shared radius, cap and x-height
 * rules, and the aperture angle. Guides use the texture weight, measured
 * extents the structural weight — the same two-weight rule as every xCO diagram.
 */
export function ConstructionDiagram() {
  const g = logoGeometry;
  const [x1, x2] = xPaths();
  const guide = "var(--xco-ocean)";
  const [xTop] = [g.xBase - g.xHeight];

  // The x's furthest tip (its butt-cap corner, right side) and the end of the
  // C (the outer corner of its cut terminals). Ink, not centreline.
  const xTip = g.xLeft + g.xWidth + (inkBounds.left < g.xLeft ? g.xLeft - inkBounds.left : 0);
  const half = ((g.aperture / 2) * Math.PI) / 180;
  const cEnd = g.cCx + (g.radius + g.stroke / 2) * Math.cos(half);
  const r1 = (n: number) => Math.round(n * 10) / 10;

  return (
    <svg
      viewBox={`0 0 ${g.width} ${g.height}`}
      className="w-full h-auto"
      role="img"
      aria-label="Construction grid for the xCO logotype, showing shared circle radius, cap height, x-height and aperture angle"
    >
      {/* Horizontal rules: cap top, the x's top and bottom, baseline */}
      <g stroke={guide} strokeWidth={TEXTURE} opacity={0.55}>
        <line x1={0} y1={g.capTop} x2={g.width} y2={g.capTop} />
        <line x1={0} y1={xTop} x2={g.width} y2={xTop} strokeDasharray="3 3" />
        <line x1={0} y1={g.xBase} x2={g.width} y2={g.xBase} strokeDasharray="3 3" />
        <line x1={0} y1={g.baseline} x2={g.width} y2={g.baseline} />
      </g>

      {/* The centre line: through the middle of the x, the C and the O. */}
      <line x1={0} y1={g.midY} x2={g.width} y2={g.midY} stroke="var(--xco-dusk)" strokeWidth={STRUCTURAL} />

      {/* Shared construction circles — same radius for C and O */}
      <g stroke={guide} strokeWidth={TEXTURE} fill="none" opacity={0.5}>
        <circle cx={g.cCx} cy={g.midY} r={g.radius} strokeDasharray="4 3" />
        <circle cx={g.oCx} cy={g.midY} r={g.radius} strokeDasharray="4 3" />
        <line x1={g.cCx} y1={g.midY} x2={g.cCx + g.radius} y2={g.midY} />
        <line x1={g.oCx} y1={g.midY} x2={g.oCx + g.radius} y2={g.midY} />
      </g>

      {/* The mark itself */}
      <g fill="none" strokeWidth={g.stroke} stroke="var(--xco-ink)" strokeLinecap="butt">
        <path d={x1} />
        <path d={x2} />
        <path d={cPath()} />
        <path d={oPath()} />
      </g>

      {/* x tip → C end */}
      <g stroke="var(--xco-dusk)" strokeWidth={TEXTURE} fill="none">
        <line x1={xTip} y1={g.capTop - 14} x2={xTip} y2={g.baseline + 4} strokeDasharray="3 2" />
        <line x1={cEnd} y1={g.capTop - 14} x2={cEnd} y2={g.baseline + 4} strokeDasharray="3 2" />
        <line x1={xTip} y1={g.capTop - 10} x2={cEnd} y2={g.capTop - 10} />
      </g>

      {/* Equal space above and below the x: cap line → x top, x bottom → baseline. */}
      <g stroke="var(--xco-dusk)" strokeWidth={STRUCTURAL} fill="none">
        {[
          [g.capTop, xTop],
          [g.xBase, g.baseline],
        ].map(([a, b]) => (
          <g key={a}>
            <line x1={g.xLeft + g.xWidth / 2} y1={a} x2={g.xLeft + g.xWidth / 2} y2={b} />
            <line x1={g.xLeft + g.xWidth / 2 - 4} y1={a} x2={g.xLeft + g.xWidth / 2 + 4} y2={a} />
            <line x1={g.xLeft + g.xWidth / 2 - 4} y1={b} x2={g.xLeft + g.xWidth / 2 + 4} y2={b} />
          </g>
        ))}
      </g>

      {/* Measured extents */}
      <g stroke="var(--xco-dusk)" strokeWidth={STRUCTURAL} fill="none">
        <line x1={12} y1={g.capTop} x2={12} y2={g.baseline} />
        <line x1={8} y1={g.capTop} x2={16} y2={g.capTop} />
        <line x1={8} y1={g.baseline} x2={16} y2={g.baseline} />
      </g>

      <g
        fill="var(--xco-ink-muted)"
        // A halo in the ground colour keeps labels legible where they cross a glyph.
        stroke="var(--xco-paper)"
        strokeWidth={2.5}
        strokeLinejoin="round"
        paintOrder="stroke"
        fontFamily={typography.faces.mono.stack}
        fontSize={7}
      >
        {/* Labels sit in the margins and counters — never over a stroke. */}
        <text x={20} y={g.capTop - 4}>cap {g.cap}</text>
        <text x={g.xLeft + g.xWidth / 2 + 6} y={(g.capTop + xTop) / 2 + 2.5}>{r1(xTop - g.capTop)}</text>
        <text x={g.xLeft + g.xWidth / 2 + 6} y={(g.xBase + g.baseline) / 2 + 2.5}>{r1(g.baseline - g.xBase)}</text>
        <text x={g.width - 4} y={g.midY - 4} textAnchor="end">centre</text>
        <text x={g.width - 4} y={xTop - 3} textAnchor="end">x-height {g.xHeight}</text>
        <text x={g.cCx + 6} y={g.midY - 6}>r {g.radius}</text>
        <text x={g.oCx + 6} y={g.midY - 6}>r {g.radius}</text>
        <text x={(xTip + cEnd) / 2} y={g.capTop - 13} textAnchor="middle">
          x tip → C end {r1(cEnd - xTip)}
        </text>
        <text x={20} y={g.baseline + 12}>
          baseline · x centred: equal space above and below · stroke {g.stroke} · aperture {g.aperture}°
        </text>
      </g>
    </svg>
  );
}
