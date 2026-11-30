import { logoVariants, LOCKUP_FONT, type LogoVariant } from "@/lib/logo";
import { lockupLayout, lockupMarkup, type Lockup } from "@/lib/logo-lockups";

// The logo page opens on the logo in use: a slide, an A4 letterhead, a phone,
// a DL envelope and an A5 card, all drawn at one scale in millimetres, so their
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
  /** Width of the logo's file frame (clear space included), in millimetres. */
  logoW: number;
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
    logoW: 130,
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
    logoW: 24,
  },
];

/** The gap between formats, in millimetres at the board's scale. */
const GAP = 14;
/** The screen row in millimetres, gaps included: it fills the content width, and sets the scale. */
const ROW_MM = FORMATS.reduce((t, f) => t + f.w, 0) + GAP * (FORMATS.length - 1);
const pct = (mm: number) => `${(mm / ROW_MM) * 100}%`;

/** A lockup's file, `w` mm wide, with its top-right corner at (right, top). */
function LogoAt({ lockup, variant, right, top, w }: { lockup: Lockup; variant: LogoVariant; right: number; top: number; w: number }) {
  const layout = lockupLayout(lockup, variant);
  const fr = layout.frame;
  const fw = fr.r - fr.l;
  const fh = fr.b - fr.t;
  return (
    <svg x={right - w} y={top} width={w} height={(w * fh) / fw} viewBox={`${fr.l} ${fr.t} ${fw} ${fh}`} overflow="visible">
      <g dangerouslySetInnerHTML={{ __html: lockupMarkup(layout) }} />
    </svg>
  );
}

function Placed({ f }: { f: Format }) {
  return <LogoAt lockup={f.lockup} variant={f.variant} right={f.w} top={0} w={f.logoW} />;
}

// ── Print: an A4 letterhead folded in three, opening like an accordion out of
// the back of its DL envelope, the flap open at the top. Millimetres, at the
// same scale as the screen row. The extended logo sits top right on the A4 and
// top right on the envelope's back.
const ENV = { x: 10, y: 160, w: 220, h: 110 };      // DL, 220 × 110
const SHEET = { x: 15, w: 210, panel: 99 };          // A4, 210 × 297 in three panels of 99
const FLAP = 58;                                     // the open flap, rising behind the sheet
const SCENE = { w: 240, h: ENV.y + ENV.h };
const LINE = "var(--border-default)";

function PrintScene() {
  const e = ENV;
  const sx = SHEET.x;
  const sr = SHEET.x + SHEET.w;
  const p1 = SHEET.panel;
  // Panel 2 folds back, so it reads narrower; panel 3 folds forward again into the envelope.
  const inset = 9;
  const p2b = p1 + 86;
  const p3b = p2b + 30;
  return (
    <svg
      viewBox={`0 0 ${SCENE.w} ${SCENE.h}`}
      style={{ width: "100%", height: "auto", display: "block" }}
      role="img"
      aria-label="An A4 letterhead folded in three, opening like an accordion out of the back of a DL envelope with its flap open. The extended logo sits top right on the letterhead and top right on the envelope's back."
    >
      {/* The flap, open, behind the sheet. */}
      <path d={`M ${e.x} ${e.y} L ${e.x + e.w / 2} ${e.y - FLAP} L ${e.x + e.w} ${e.y} Z`} fill="#EEE8DA" stroke={LINE} strokeWidth={0.4} />
      {/* The sheet: panel 3 and 2 recede, panel 1 faces us. */}
      <path d={`M ${sx} ${p2b} L ${sr} ${p2b} L ${sr} ${p3b} L ${sx} ${p3b} Z`} fill="#F3F1EC" stroke={LINE} strokeWidth={0.4} />
      <path d={`M ${sx} ${p1} L ${sr} ${p1} L ${sr - inset} ${p2b} L ${sx + inset} ${p2b} Z`} fill="#ECE9E2" stroke={LINE} strokeWidth={0.4} />
      <rect x={sx} y={0} width={SHEET.w} height={p1} fill="#FFFFFF" stroke={LINE} strokeWidth={0.4} />
      <LogoAt lockup="horizontal" variant="light" right={sr} top={0} w={86} />
      {/* The envelope's back, in front: body, side folds and the bottom fold. */}
      <rect x={e.x} y={e.y} width={e.w} height={e.h} fill="#F6F1E5" stroke={LINE} strokeWidth={0.4} />
      <path
        d={`M ${e.x} ${e.y} L ${e.x + e.w * 0.36} ${e.y + e.h * 0.55} M ${e.x + e.w} ${e.y} L ${e.x + e.w * 0.64} ${e.y + e.h * 0.55} M ${e.x} ${e.y + e.h} L ${e.x + e.w * 0.36} ${e.y + e.h * 0.55} L ${e.x + e.w * 0.64} ${e.y + e.h * 0.55} L ${e.x + e.w} ${e.y + e.h}`}
        fill="none"
        stroke={LINE}
        strokeWidth={0.4}
      />
      <LogoAt lockup="horizontal" variant="light" right={e.x + e.w} top={e.y} w={70} />
    </svg>
  );
}

export function IntroBoard() {
  return (
    <figure className="space-y-6">
      <div className="space-y-2">
        <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink uppercase tracking-widest">Screen</p>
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
                  {f.name} · {f.size}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      <div className="space-y-2">
        <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink uppercase tracking-widest">Print</p>
        <div className="space-y-2 min-w-0" style={{ width: pct(SCENE.w) }}>
          <PrintScene />
          <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted" style={{ fontFamily: LOCKUP_FONT }}>
            A4 letterhead, 210 × 297 mm, folded in three · DL envelope, 220 × 110 mm, back
          </p>
        </div>
      </div>
      <figcaption className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted max-w-2xl">
        The logo in use, every format at one scale so their sizes are true to each other.
        The logo sits top right, its file flush in the corner, so it is exactly one x from the
        edges: the x&apos;s width from the side, its height from the top. Nothing else comes
        closer.
      </figcaption>
    </figure>
  );
}
