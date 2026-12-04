import { logoVariants, logoGeometry as g, xPaths, LOCKUP_FONT, type LogoVariant } from "@/lib/logo";
import { CLEAR, lockupLayout, lockupMarkup, type Guide, type Lockup } from "@/lib/logo-lockups";
import type { XStyle, Holder } from "@/lib/logo-lockups";
import { ConstructionUnder, ConstructionOver } from "./ConstructionDiagram";

// A lockup drawn with its logic exposed: the clear-space margin shaded, the
// ink box dashed, a shadow of the x on every side, and the lockup's own measured gaps
// and alignments. Everything comes from lib/logo-lockups.ts, the module the
// downloads are built from, so the figure cannot drift from the files.


// The x's centre. Its shadow is drawn at full size: the clear space is its ink
// width at the sides and its ink height above and below, so it fits exactly.
const X_MID = { x: g.xLeft + g.xWidth / 2, y: g.xBase - g.xHeight / 2 }; // room around the frame for guide labels

export function LockupFigure({
  lockup,
  variant = "light",
  logic = true,
  xStyle = "mono",
  holder = "none",
  minWidth,
  construction = false,
  className = "",
}: {
  lockup: Lockup;
  variant?: LogoVariant;
  /** Draw clear space and guides. Off shows the lockup as it ships. */
  logic?: boolean;
  /** Which x to draw. "italic" and "serif" are proposals. */
  xStyle?: XStyle;
  /** Proposal: the x knocked out of a disc (OCO) or a square. */
  holder?: Holder;
  /** Widen the canvas, evenly on both sides, to at least this many logo units, so a set of canvases can share one size. */
  minWidth?: number;
  /** Also draw the logotype's construction (rules, circles, measures) inside the clear space. */
  construction?: boolean;
  className?: string;
}) {
  const v = logoVariants.find((x) => x.id === variant)!;
  const layout = lockupLayout(lockup, variant, { xStyle, holder });
  const extra = minWidth ? Math.max(0, minWidth - (layout.frame.r - layout.frame.l)) / 2 : 0;
  const f = { ...layout.frame, l: layout.frame.l - extra, r: layout.frame.r + extra };
  const ink = layout.ink;
  // No room outside the frame: every guide and label sits inside the clear space, so the figure starts where the title says it does.
  const pad = 0;
  // Flush left and right: the frame is the figure's full width; guide labels sit inside it.
  const vb = { x: f.l - 1, y: f.t - pad, w: f.r - f.l + 2, h: f.b - f.t + pad * 2 };

  const guide = v.mode === "light" ? "#335D76" : "#9EC3D6";
  const zone = v.mode === "light" ? "rgba(51, 93, 118, 0.12)" : "rgba(158, 195, 214, 0.16)";
  const text = { fontFamily: LOCKUP_FONT, fontSize: 8, fill: guide } as const;

  // The margin only: the frame with the ink box cut out (even-odd).
  const margin = `M ${f.l} ${f.t} H ${f.r} V ${f.b} H ${f.l} Z M ${ink.l} ${ink.t} V ${ink.b} H ${ink.r} V ${ink.t} Z`;
  // Parts whose own clear space is larger than 1x (Dark Matter Labs' logo).
  const ownRule = layout.parts.filter((p) => p.clear.x > CLEAR.x);

  // The x shadows travel round the clear space on hover: a loop along the
  // margin's centreline, each shadow starting from its own resting place.
  const L = f.l + CLEAR.x / 2, Rr = f.r - CLEAR.x / 2, T = f.t + CLEAR.y / 2, B = f.b - CLEAR.y / 2;
  const midX = (ink.l + ink.r) / 2, midY = (ink.t + ink.b) / 2;
  // Clockwise: left-mid, top-left, top-mid, top-right, right-mid, bottom-right, bottom-mid, bottom-left.
  const ring = [
    { x: L, y: midY }, { x: L, y: T }, { x: midX, y: T }, { x: Rr, y: T },
    { x: Rr, y: midY }, { x: Rr, y: B }, { x: midX, y: B }, { x: L, y: B },
  ];
  const figId = `lf-${lockup}-${variant}-${holder}-${xStyle}`;
  /** CSS keyframes taking a shadow round the loop from its own place, at an even speed. */
  const orbit = (start: number, n: number) => {
    const pts = [...ring.slice(start), ...ring.slice(0, start), ring[start]];
    const o = pts[0];
    const seg = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i].x, q.y - pts[i].y));
    const total = seg.reduce((a, b) => a + b, 0);
    let run = 0;
    const frames = pts.map((q, i) => {
      if (i) run += seg[i - 1];
      return `${((run / total) * 100).toFixed(2)}% { transform: translate(${(q.x - o.x).toFixed(2)}px, ${(q.y - o.y).toFixed(2)}px); }`;
    });
    return `@keyframes ${figId}-o${n} { ${frames.join(" ")} } #${figId}:hover .${figId}-o${n} { animation: ${figId}-o${n} 8s linear infinite; }`;
  };
  const orbitCss = [0, 2, 4, 6].map((st, n) => orbit(st, n)).join("\n") + `\n@media (prefers-reduced-motion: reduce) { #${figId}:hover g { animation: none !important; } }`;

  return (
    <svg
      id={figId}
      viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
      className={`w-full h-auto ${className}`}
      role="img"
      aria-label={`${layout.label}, ${v.label.toLowerCase()} mode${logic ? ", with its clear space and spacing guides" : ""}`}
    >
      {logic && <style dangerouslySetInnerHTML={{ __html: orbitCss }} />}
      {/* With the logic drawn, the ground is the file alone, its clear space; without, the whole canvas. */}
      <rect x={logic ? f.l : vb.x} y={logic ? f.t : vb.y} width={logic ? f.r - f.l : vb.w} height={logic ? f.b - f.t : vb.h} fill={v.bg} />
      {logic && (
        <g>
          <path d={margin} fill={zone} fillRule="evenodd" />
          <rect
            x={f.l}
            y={f.t}
            width={f.r - f.l}
            height={f.b - f.t}
            fill="none"
            stroke={guide}
            strokeWidth={0.75}
          />
          <rect
            x={ink.l}
            y={ink.t}
            width={ink.r - ink.l}
            height={ink.b - ink.t}
            fill="none"
            stroke={guide}
            strokeWidth={0.5}
            strokeDasharray="3 3"
          />
          {ownRule.map((p) => (
            <g key={p.name}>
              <rect
                x={p.ink.l - p.clear.x}
                y={p.ink.t - p.clear.y}
                width={p.ink.r - p.ink.l + p.clear.x * 2}
                height={p.ink.b - p.ink.t + p.clear.y * 2}
                fill="none"
                stroke={guide}
                strokeWidth={0.5}
                strokeDasharray="1 3"
              />
              <text {...text} x={p.ink.r + p.clear.x - 4} y={p.ink.t - p.clear.y + 10} textAnchor="end">
                {p.name}: 1 stamp
              </text>
            </g>
          ))}
          {/* The unit made visible: a shadow of the logotype's own x on every side,
              at full size, so its width fills the sides and its height the top and bottom. */}
          {[0, 2, 4, 6].map((start, i) => {
            const c = ring[start];
            return (
              <g key={i} transform={`translate(${c.x} ${c.y})`} opacity={0.22}>
                <g className={`${figId}-o${i}`}>
                  <g transform={`translate(${-X_MID.x} ${-X_MID.y})`}>
                    {xPaths().map((d) => (
                      <path key={d} d={d} fill="none" stroke={v.fg} strokeWidth={g.stroke} strokeLinecap="butt" />
                    ))}
                  </g>
                </g>
              </g>
            );
          })}
          <text {...text} x={f.l + CLEAR.x / 2} y={(ink.t + ink.b) / 2 - CLEAR.y / 2 - 4} textAnchor="middle">
            1x
          </text>
          {layout.guides.map((gd, i) => (
            <GuideMark key={i} g={gd} color={guide} />
          ))}
        </g>
      )}
      {construction && <ConstructionUnder />}
      <g dangerouslySetInnerHTML={{ __html: lockupMarkup(layout) }} />
      {construction && <ConstructionOver bg={v.bg} />}
    </svg>
  );
}

function GuideMark({ g, color }: { g: Guide; color: string }) {
  const t = { fontFamily: LOCKUP_FONT, fontSize: 8, fill: color } as const;
  const s = { stroke: color, strokeWidth: 0.75 } as const;
  switch (g.kind) {
    case "gapX":
      return (
        <g>
          <line x1={g.from} y1={g.y} x2={g.to} y2={g.y} {...s} />
          <line x1={g.from} y1={g.y - 3} x2={g.from} y2={g.y + 3} {...s} />
          <line x1={g.to} y1={g.y - 3} x2={g.to} y2={g.y + 3} {...s} />
          <text {...t} x={(g.from + g.to) / 2} y={g.y - 5} textAnchor="middle">
            {g.label}
          </text>
        </g>
      );
    case "gapY":
      return (
        <g>
          <line x1={g.x} y1={g.from} x2={g.x} y2={g.to} {...s} />
          <line x1={g.x - 3} y1={g.from} x2={g.x + 3} y2={g.from} {...s} />
          <line x1={g.x - 3} y1={g.to} x2={g.x + 3} y2={g.to} {...s} />
          <text {...t} x={g.x + 5} y={(g.from + g.to) / 2 + 3}>
            {g.label}
          </text>
        </g>
      );
    case "lineY":
      return (
        <g>
          <line x1={g.from} y1={g.y} x2={g.to} y2={g.y} {...s} strokeDasharray="2 2" />
          <text {...t} x={g.to} y={g.y - 3} textAnchor="end">
            {g.label}
          </text>
        </g>
      );
    case "lineX":
      return (
        <g>
          <line x1={g.x} y1={g.from} x2={g.x} y2={g.to} {...s} strokeDasharray="2 2" />
          <text {...t} x={g.x} y={g.from - 3} textAnchor="middle">
            {g.label}
          </text>
        </g>
      );
  }
}
