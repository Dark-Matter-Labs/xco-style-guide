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
  /** Which row of the board: 1 for screen, 2 for print. */
  row: 1 | 2;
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
    row: 1,
    lockup: "horizontal",
    logoW: 130,
  },
  {
    id: "a4",
    name: "A4 letterhead",
    size: "210 × 297 mm",
    w: 210,
    h: 297,
    variant: "light",
    row: 2,
    // A letterhead carries the logotype alone. Never the endorsed lockup or a project mark.
    lockup: "mark",
    logoW: 58,
  },
  {
    // A phone with a 390 × 844 pt screen, at its physical size.
    id: "mobile",
    name: "Mobile",
    size: "390 × 844 pt, 71.5 × 147.5 mm",
    w: 71.5,
    h: 147.5,
    variant: "dark",
    row: 1,
    lockup: "mark",
    logoW: 24,
  },
  {
    // DL: the envelope an A4 sheet goes into folded in three, a third of its height.
    id: "envelope",
    name: "DL envelope",
    size: "220 × 110 mm, for A4 folded in three",
    w: 220,
    h: 110,
    variant: "light",
    row: 2,
    lockup: "mark",
    logoW: 46,
  },
  {
    id: "card",
    name: "A5 card",
    size: "148 × 210 mm",
    w: 148,
    h: 210,
    variant: "dark",
    row: 2,
    // A card carries the extended logo.
    lockup: "horizontal",
    logoW: 86,
  },
];

/** The gap between formats, in millimetres at the board's scale. */
const GAP = 14;
/** The widest row in millimetres, gaps included: it fills the content width. */
const ROW_MM = Math.max(
  ...[1, 2].map((r) => {
    const inRow = FORMATS.filter((f) => f.row === r);
    return inRow.reduce((t, f) => t + f.w, 0) + GAP * (inRow.length - 1);
  }),
);
const pct = (mm: number) => `${(mm / ROW_MM) * 100}%`;

function Placed({ f }: { f: Format }) {
  const layout = lockupLayout(f.lockup, f.variant);
  const fr = layout.frame;
  const fw = fr.r - fr.l;
  const fh = fr.b - fr.t;
  const h = (f.logoW * fh) / fw;
  return (
    <svg x={f.w - f.logoW} y={0} width={f.logoW} height={h} viewBox={`${fr.l} ${fr.t} ${fw} ${fh}`} overflow="visible">
      <g dangerouslySetInnerHTML={{ __html: lockupMarkup(layout) }} />
    </svg>
  );
}

export function IntroBoard() {
  return (
    <figure className="space-y-6">
      {([1, 2] as const).map((row) => (
        <div key={row} className="space-y-2">
        <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink uppercase tracking-widest">
          {row === 1 ? "Screen" : "Print"}
        </p>
        <div className="flex items-start" style={{ gap: pct(GAP) }}>
          {FORMATS.filter((f) => f.row === row).map((f) => {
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
      ))}
      <figcaption className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted max-w-2xl">
        The logo in use, every format at one scale so their sizes are true to each other.
        The logo sits top right, its file flush in the corner, so it is exactly one x from the
        edges: the x&apos;s width from the side, its height from the top. Nothing else comes
        closer.
      </figcaption>
    </figure>
  );
}
