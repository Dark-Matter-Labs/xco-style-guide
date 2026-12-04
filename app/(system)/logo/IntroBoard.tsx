import { logoVariants, LOCKUP_FONT, type LogoVariant } from "@/lib/logo";
import { lockupLayout, lockupMarkup, type Lockup } from "@/lib/logo-lockups";

// The logo page opens on the logo in use: a slide, an A4 letterhead, a phone,
// all drawn at one scale in millimetres, so their
// sizes are true to each other. Each logo is placed by its file frame, flush
// in the top-right corner, so the edge is exactly one x from the logo. Every
// lockup comes from lib/logo-lockups.ts, the module the downloads use.

interface Format {
  id: string;
  name: string;
  size: string;
  /** Width and height in millimetres. */
  w: number;
  h: number;
  variant: LogoVariant;
  lockup: Lockup;
}

const FORMATS: Format[] = [
  {
    // PowerPoint and Keynote's default 16:9 page, 13.33 × 7.5 in.
    id: "slide",
    name: "Slide",
    size: "16:9, 338.7 × 190.5 mm",
    w: 338.7,
    h: 190.5,
    variant: "dark",
    lockup: "horizontal",
  },
  {
    // A phone with a 390 × 844 pt screen, at its physical size.
    id: "mobile",
    name: "Mobile",
    size: "390 × 844 pt, 71.5 × 147.5 mm",
    w: 71.5,
    h: 147.5,
    variant: "dark",
    lockup: "mark",
  },
];

/** The gap between formats, in millimetres at the board's scale. */
const GAP = 14;
/** One row in millimetres, gaps included: screen formats then the print scene. It fills the content width, and sets the scale. */
const ROW_MM_LATE = () => FORMATS.reduce((t, f) => t + f.w, 0) + GAP * FORMATS.length + SCENE.w;
const pct = (mm: number) => `${(mm / ROW_MM_LATE()) * 100}%`;

/**
 * One size for xCO everywhere: millimetres per logo unit, set so the logotype's
 * file is 24 mm wide (its size on the phone). Every placement uses it, so xCO is
 * the same size on the slide, the phone and the letterhead.
 */
const MM_PER_UNIT = (() => {
  const f = lockupLayout("mark").frame;
  return 24 / (f.r - f.l);
})();

/** A lockup's file at the shared size, with its top-right corner at (right, top). */
function LogoAt({ lockup, variant, right, top }: { lockup: Lockup; variant: LogoVariant; right: number; top: number }) {
  const layout = lockupLayout(lockup, variant);
  const fr = layout.frame;
  const fw = fr.r - fr.l;
  const fh = fr.b - fr.t;
  const w = fw * MM_PER_UNIT;
  return (
    <svg x={right - w} y={top} width={w} height={fh * MM_PER_UNIT} viewBox={`${fr.l} ${fr.t} ${fw} ${fh}`} overflow="visible">
      <g dangerouslySetInnerHTML={{ __html: lockupMarkup(layout) }} />
    </svg>
  );
}

function Placed({ f }: { f: Format }) {
  return <LogoAt lockup={f.lockup} variant={f.variant} right={f.w} top={0} />;
}

// ── Print: an A4 letterhead. Millimetres, at the same scale as the screen
// formats. The extended logo sits top right.
const SHEET = { x: 0, y: 0, w: 210, h: 297 };       // A4
const SCENE = { w: SHEET.w, h: SHEET.h };
const LINE = "var(--border-default)";

function PrintScene() {
  const s = SHEET;
  return (
    <svg
      viewBox={`0 0 ${SCENE.w} ${SCENE.h}`}
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="An A4 letterhead with the extended logo top right."
    >
      <rect x={s.x} y={s.y} width={s.w} height={s.h} fill="#FFFFFF" stroke={LINE} strokeWidth={0.4} />
      <LogoAt lockup="horizontal" variant="light" right={s.x + s.w} top={s.y} />
    </svg>
  );
}

export function IntroBoard() {
  return (
    <figure className="space-y-6">
      {/* One row: screen (slide, phone) then print (A4), tops aligned. */}
      <div className="flex items-start" style={{ gap: pct(GAP) }}>
        {FORMATS.map((f) => {
          const v = logoVariants.find((x) => x.id === f.variant)!;
          return (
            <div key={f.id} className="space-y-2 min-w-0" style={{ width: pct(f.w), flex: "none" }}>
              <svg
                viewBox={`0 0 ${f.w} ${f.h}`}
                style={{ width: "100%", height: "auto", display: "block" }}
                role="img"
                aria-label={`${f.name}, ${f.size}, ${v.label.toLowerCase()} mode: ${lockupLayout(f.lockup).label}, top right`}
              >
                <rect width={f.w} height={f.h} fill={v.bg} />
                <rect width={f.w} height={f.h} fill="none" stroke="var(--border-default)" strokeWidth={0.4} />
                <Placed f={f} />
              </svg>
              <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted" style={{ fontFamily: LOCKUP_FONT }}>
                Screen · {f.name} · {f.size}
              </p>
            </div>
          );
        })}
        <div className="space-y-2 min-w-0" style={{ width: pct(SCENE.w), flex: "none" }}>
          <PrintScene />
          <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted" style={{ fontFamily: LOCKUP_FONT }}>
            Print · A4 letterhead, 210 × 297 mm
          </p>
        </div>
      </div>
    </figure>
  );
}
