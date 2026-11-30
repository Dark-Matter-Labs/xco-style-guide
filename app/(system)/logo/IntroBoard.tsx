import { logoVariants, LOCKUP_FONT, type LogoVariant } from "@/lib/logo";
import { lockupLayout, lockupMarkup, type Lockup } from "@/lib/logo-lockups";

// The logo page opens on the lockups in use: a landscape slide, a portrait
// A4 and a phone screen, each lockup drawn with its clear space shaded. Every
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
      { lockup: "horizontal", x: 72, y: 72, w: 620 },
      { lockup: "with-dml", x: 1600 - 72 - 470, y: 900 - 72, w: 470, fromBottom: true },
    ],
  },
  {
    id: "a4",
    name: "A4",
    size: "210 × 297 mm, portrait",
    w: 1190,
    h: 1684,
    variant: "light",
    place: [
      { lockup: "endorsed", x: 90, y: 90, w: 560 },
      { lockup: "with-project", x: 90, y: 1684 - 90, w: 640, fromBottom: true },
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
      { lockup: "mark", x: 40, y: 56, w: 230 },
      { lockup: "stacked", x: 0, y: 844, w: 560, centre: true },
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
  const dark = logoVariants.find((v) => v.id === f.variant)!.mode === "dark";
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={p.w}
        height={h}
        fill={dark ? "rgba(158, 195, 214, 0.16)" : "rgba(51, 93, 118, 0.12)"}
        stroke={dark ? "#9EC3D6" : "#335D76"}
        strokeWidth={f.w / 800}
        strokeDasharray={`${f.w / 200} ${f.w / 260}`}
      />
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
                aria-label={`${f.name}, ${f.size}, ${v.label.toLowerCase()} mode: ${names.join("; ")}, each with its clear space shaded`}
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
        Every lockup in use. Shaded with a dashed edge: each file&apos;s clear space, ½x from the
        ink, or one stamp height on Dark Matter Labs&apos; side. Place the file and keep other
        content outside the shaded area.
      </figcaption>
    </figure>
  );
}
