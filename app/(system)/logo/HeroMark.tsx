import { logoGeometry as g, inkBounds, cPath, oPath, xPaths, X_COLOUR } from "@/lib/logo";
import { lockupLayout, HALF_X } from "@/lib/logo-lockups";
import { patternGeometry } from "./PatternFigure";

// The logo page opens on xCO, centred. On hover (or keyboard focus) the logo
// slides left, the full name unfolds beside it as the extended logo's three
// stacked lines, and the x's strokes grow out of the x into the pattern's
// lattice: 1 pt lines at the x's own slope and the rhythm of xCOx, spreading
// from the x's centre. The lattice never crosses the name. Plain CSS, so it
// also runs where scripts do not.

const layout = lockupLayout("horizontal", "light");
const lines = layout.parts.filter((p) => p.name.startsWith("Name, line"));
const frame = layout.frame;
const [x1, x2] = xPaths();
const { period: P, row: R, slope: M } = patternGeometry;

/** The x's centre: where the lattice grows from. */
const XC = { x: g.xLeft + g.xWidth / 2, y: g.xBase - g.xHeight / 2 };

/** The stage: the lockup with room around it for the lattice to spread into. */
const STAGE = { l: frame.l - P * 0.6, t: frame.t - R * 0.45, r: frame.r + P * 0.35, b: frame.b + R * 0.45 };
const SW = STAGE.r - STAGE.l;
const SH = STAGE.b - STAGE.t;
/** Shift that centres xCO alone on the stage while the name is hidden. */
const CENTRE_SHIFT = (STAGE.l + STAGE.r) / 2 - (inkBounds.left + inkBounds.right) / 2;

/** The name's block, with ½x around it: the lattice is masked out of it. */
const nameBox = (() => {
  const l = Math.min(...lines.map((p) => p.ink.l)) - HALF_X;
  const t = Math.min(...lines.map((p) => p.ink.t)) - HALF_X;
  const r = Math.max(...lines.map((p) => p.ink.r)) + HALF_X;
  const b = Math.max(...lines.map((p) => p.ink.b)) + HALF_X;
  return { l, t, w: r - l, h: b - t };
})();

/** Every lattice line crossing the stage: both slopes, through the x and each repeat of it. */
const latticePaths = (() => {
  const out: string[] = [];
  const span = Math.max(SW, SH) * 2;
  for (let k = -6; k <= 6; k++) {
    const cx = XC.x + k * P;
    for (const dir of [1, -1] as const) {
      const dx = span / Math.hypot(1, M);
      out.push(`M ${cx - dx} ${XC.y - dir * M * dx} L ${cx + dx} ${XC.y + dir * M * dx}`);
    }
  }
  return out;
})();
/** The reveal circle's full radius: far enough to reach every corner of the stage. */
const REACH = Math.hypot(SW, SH);

const CSS = `
.hm { display: block; width: 100%; margin: 0 auto; outline: none; cursor: default; }
.hm:focus-visible { outline: 2px solid var(--focus-ring, #335D76); outline-offset: 8px; }
.hm-slide { transform: translateX(${CENTRE_SHIFT}px); transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
.hm-line { opacity: 0; transition: opacity 0.35s ease; }
.hm-grow { transform-box: view-box; transform-origin: ${XC.x - STAGE.l}px ${XC.y - STAGE.t}px; transform: scale(0); transition: transform 0.25s ease; }
.hm:hover .hm-slide, .hm:focus-visible .hm-slide { transform: translateX(0); }
.hm:hover .hm-grow, .hm:focus-visible .hm-grow { transform: scale(1); transition: transform 1.6s cubic-bezier(0.3, 0.6, 0.2, 1) 0.15s; }
.hm:hover .hm-line-1, .hm:focus-visible .hm-line-1 { opacity: 1; transition-delay: 0.35s; }
.hm:hover .hm-line-2, .hm:focus-visible .hm-line-2 { opacity: 1; transition-delay: 0.45s; }
.hm:hover .hm-line-3, .hm:focus-visible .hm-line-3 { opacity: 1; transition-delay: 0.55s; }
@media (prefers-reduced-motion: reduce) {
  .hm-slide, .hm-line, .hm-grow { transition: none !important; }
}
`;

export function HeroMark() {
  return (
    <div className="py-8 text-xco-ink">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <svg
        className="hm"
        viewBox={`${STAGE.l} ${STAGE.t} ${SW} ${SH}`}
        role="img"
        tabIndex={0}
        aria-label="xCO. Hover or focus to see the full name Expanding Civilizational Optionality unfold beside it, and the x's strokes grow out into a lattice around it."
      >
        <defs>
          <mask id="hm-grid-mask" maskUnits="userSpaceOnUse" x={STAGE.l - P} y={STAGE.t - R} width={SW + 2 * P} height={SH + 2 * R}>
            {/* A circle that grows from the x's centre, less the name's block. */}
            <g className="hm-grow">
              <circle cx={XC.x} cy={XC.y} r={REACH} fill="#fff" />
            </g>
            <rect x={nameBox.l} y={nameBox.t} width={nameBox.w} height={nameBox.h} fill="#000" />
          </mask>
        </defs>
        <g className="hm-slide">
          <g mask="url(#hm-grid-mask)" fill="none" stroke={X_COLOUR} strokeWidth={4 / 3} aria-hidden="true">
            {latticePaths.map((d, i) => (
              <path key={i} d={d} vectorEffect="non-scaling-stroke" />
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
