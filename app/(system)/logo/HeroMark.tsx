import { logoGeometry as g, inkBounds, cPath, oPath, xPaths, X_COLOUR } from "@/lib/logo";
import { lockupLayout, lockupMarkup } from "@/lib/logo-lockups";

// The logo page opens on xCO, centred. On hover (or keyboard focus) the x turns
// a quarter-ish turn into a +, the full name unfolds beside it as the extended
// logo's three stacked lines, and the + turns back into the x, which stays.
// Plain CSS, so it also runs where scripts do not.

const layout = lockupLayout("horizontal", "light");
const lines = layout.parts.filter((p) => p.name.startsWith("Name, line"));
const frame = layout.frame;
const W = frame.r - frame.l;
const H = frame.b - frame.t;
/** Shift that centres xCO alone in the frame while the name is hidden. */
const CENTRE_SHIFT = (frame.l + frame.r) / 2 - (inkBounds.left + inkBounds.right) / 2;
const [x1, x2] = xPaths();

const CSS = `
.hm { display: block; width: 100%; max-width: 46rem; margin: 0 auto; outline: none; cursor: default; }
.hm:focus-visible { outline: 2px solid var(--focus-ring, #335D76); outline-offset: 8px; }
.hm-slide { transform: translateX(${CENTRE_SHIFT}px); transition: transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1); }
.hm-x { transform-box: fill-box; transform-origin: center; }
.hm-line { opacity: 0; transition: opacity 0.35s ease; }
.hm:hover .hm-slide, .hm:focus-visible .hm-slide { transform: translateX(0); transition-delay: 0.3s; }
.hm:hover .hm-x, .hm:focus-visible .hm-x { animation: hm-plus 1.3s ease both; }
.hm:hover .hm-line-1, .hm:focus-visible .hm-line-1 { opacity: 1; transition-delay: 0.45s; }
.hm:hover .hm-line-2, .hm:focus-visible .hm-line-2 { opacity: 1; transition-delay: 0.55s; }
.hm:hover .hm-line-3, .hm:focus-visible .hm-line-3 { opacity: 1; transition-delay: 0.65s; }
@keyframes hm-plus {
  0% { transform: rotate(0deg); }
  25% { transform: rotate(45deg); }
  70% { transform: rotate(45deg); }
  100% { transform: rotate(0deg); }
}
@media (prefers-reduced-motion: reduce) {
  .hm-slide, .hm-line { transition: none !important; }
  .hm:hover .hm-x, .hm:focus-visible .hm-x { animation: none; }
}
`;

export function HeroMark() {
  return (
    <div className="py-16 text-xco-ink">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <svg
        className="hm"
        viewBox={`${frame.l} ${frame.t} ${W} ${H}`}
        role="img"
        tabIndex={0}
        aria-label="xCO. Hover or focus to see the x turn into a plus, the full name Expanding Civilizational Optionality appear beside it, and the plus turn back into the x."
      >
        <g className="hm-slide">
          <g className="hm-x">
            <g fill="none" stroke={X_COLOUR} strokeWidth={g.stroke} strokeLinecap="butt">
              <path d={x1} />
              <path d={x2} />
            </g>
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

void lockupMarkup;
