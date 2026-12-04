import { logoGeometry as g, inkBounds, cPath, oPath, xPaths, X_COLOUR } from "@/lib/logo";
import { lockupLayout } from "@/lib/logo-lockups";
import { patternGeometry } from "./PatternFigure";

// The short and long forms of the logo. xCO sits centred; on hover (or keyboard
// focus) it slides left and the full name unfolds beside it, the whole extended
// logo centred. Plain CSS, so it also runs where scripts do not.

const layout = lockupLayout("horizontal", "light");
const [x1, x2] = xPaths();

/** The x's centre: the stage is measured from it. */
const XC = { x: g.xLeft + g.xWidth / 2, y: g.xBase - g.xHeight / 2 };

const lines = layout.parts.filter((p) => p.name.startsWith("Name, line"));
const P = patternGeometry.period;
const R = patternGeometry.row;

/**
 * The stage: the same size as before (ten half-periods by four half-rows), so the
 * box keeps its shape on the page.
 */
const STEP = { x: P / 2, y: R / 2 };
const STAGE = { l: XC.x - 3 * STEP.x, t: XC.y - 2 * STEP.y, r: XC.x + 7 * STEP.x, b: XC.y + 2 * STEP.y };
const SW = STAGE.r - STAGE.l;
const SH = STAGE.b - STAGE.t;
/** Shift that centres xCO alone on the stage while the name is hidden. */
const CENTRE_SHIFT = (STAGE.l + STAGE.r) / 2 - (inkBounds.left + inkBounds.right) / 2;
/** Shift that centres the whole extended logo once the name is shown. */
const NAME_R = Math.max(...lines.map((p) => p.ink.r));
const OPEN_SHIFT = (STAGE.l + STAGE.r) / 2 - (inkBounds.left + NAME_R) / 2;

const CSS = `
.hm { display: block; width: 100%; margin: 0 auto; outline: none; cursor: default; }
.hm:focus-visible { outline: 2px solid var(--focus-ring, #335D76); outline-offset: 8px; }
.hm-slide { transform: translateX(${CENTRE_SHIFT}px); transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1); }
.hm-line { opacity: 0; transition: opacity 0.35s ease; }
.hm:hover .hm-slide, .hm:focus-visible .hm-slide { transform: translateX(${OPEN_SHIFT}px); }
.hm:hover .hm-line-1, .hm:focus-visible .hm-line-1 { opacity: 1; transition-delay: 0.35s; }
.hm:hover .hm-line-2, .hm:focus-visible .hm-line-2 { opacity: 1; transition-delay: 0.45s; }
.hm:hover .hm-line-3, .hm:focus-visible .hm-line-3 { opacity: 1; transition-delay: 0.55s; }
@media (prefers-reduced-motion: reduce) {
  .hm-slide, .hm-line { transition: none !important; }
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
        aria-label="xCO. Hover or focus to see the full name Expanding Civilizational Optionality unfold beside it."
      >
        <g className="hm-slide">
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
