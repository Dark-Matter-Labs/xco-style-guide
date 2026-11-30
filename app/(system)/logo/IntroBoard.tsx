import { logoVariants, LOCKUP_FONT, type LogoVariant } from "@/lib/logo";
import { lockupLayout, lockupMarkup, type Lockup } from "@/lib/logo-lockups";

// The logo page opens on the lockups in use: a landscape slide, a portrait
// A4 and a phone screen. Each lockup is placed by its file frame, so its
// clear space (one x) is kept but not drawn. Each file sits flush in its
// corner, so the page edge is exactly one x from the logo. Every
// lockup comes from lib/logo-lockups.ts, the module the downloads use.

interface Placement {
  lockup: Lockup;
  /** Left edge of the lockup's file frame (clear space included). */
  x: number;
  /** Top edge, or bottom edge when `fromBottom`. */
  y: number;
  /** Width of the file frame. Height follows the lockup's ratio. */
  w: number;
  fromBottom?: boolean;
  centre?: boolean;
}

interface Format {
  id: string;
  name: string;
  size: string;
  w: number;
  h: number;
  variant: LogoVariant;
  place: Placement[];
}

const FORMATS: Format[] = [
  {
    id: "slide",
    name: "Slide",
    size: "16:9, landscape",
    w: 1600,
    h: 900,
    variant: "dark",
    place: [
      { lockup: "horizontal", x: 1600 - 620, y: 0, w: 620 },
    ],
  },
  {
    id: "a4",
    name: "A4 letterhead",
    size: "210 × 297 mm, portrait",
    w: 1190,
    h: 1684,
    variant: "light",
    place: [
      // A letterhead carries the logotype alone, top right. Never the endorsed
      // lockup, never a project mark.
      { lockup: "mark", x: 1190 - 330, y: 0, w: 330 },
    ],
  },
  {
    id: "mobile",
    name: "Mobile",
    size: "390 × 844 pt",
    w: 780,
    h: 1688,
    variant: "dark",
    place: [
      // The logo sits top right in every format. A phone shows the logotype only.
      { lockup: "mark", x: 780 - 230, y: 0, w: 230 },
    ],
  },
];

function Placed({ p, f }: { p: Placement; f: Format }) {
  const layout = lockupLayout(p.lockup, f.variant);
  const fr = layout.frame;
  const fw = fr.r - fr.l;
  const fh = fr.b - fr.t;
  const h = (p.w * fh) / fw;
  const x = p.centre ? (f.w - p.w) / 2 : p.x;
  const y = p.centre ? p.y - h / 2 : p.fromBottom ? p.y - h : p.y;
  return (
    <g>
      <svg x={x} y={y} width={p.w} height={h} viewBox={`${fr.l} ${fr.t} ${fw} ${fh}`} overflow="visible">
        <g dangerouslySetInnerHTML={{ __html: lockupMarkup(layout) }} />
      </svg>
    </g>
  );
}

export function IntroBoard() {
  return (
    <figure className="space-y-4">
      {/* One wide panel. Each column's share is its format's aspect ratio, so
          all three frames come out the same height and fill the width. */}
      <div
        style={{
          display: "grid",
          alignItems: "end",
          gap: "3%",
          padding: "3%",
          background: "var(--xco-paper-quiet)",
          gridTemplateColumns: FORMATS.map((f) => `${(f.w / f.h).toFixed(4)}fr`).join(" "),
        }}
      >
        {FORMATS.map((f) => {
          const v = logoVariants.find((x) => x.id === f.variant)!;
          const names = f.place.map((p) => lockupLayout(p.lockup).label);
          return (
            <div key={f.id} className="space-y-2 min-w-0">
              <svg
                viewBox={`0 0 ${f.w} ${f.h}`}
                style={{ width: "100%", height: "auto", display: "block" }}
                role="img"
                aria-label={`${f.name}, ${f.size}, ${v.label.toLowerCase()} mode: ${names.join("; ")}`}
              >
                <rect width={f.w} height={f.h} fill={v.bg} />
                <rect
                  width={f.w}
                  height={f.h}
                  fill="none"
                  stroke="var(--border-default)"
                  strokeWidth={f.w / 400}
                />
                {f.place.map((p) => (
                  <Placed key={p.lockup} p={p} f={f} />
                ))}
              </svg>
              <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted" style={{ fontFamily: LOCKUP_FONT }}>
                {f.name} · {f.size}
              </p>
            </div>
          );
        })}
      </div>
      <figcaption className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted max-w-2xl">
        The logo in use: top right in every format. Each file is placed flush in the corner,
        so the logo sits exactly one x from the edges: the x&apos;s width from the side, its
        height from the top. Nothing else comes closer.
      </figcaption>
    </figure>
  );
}
