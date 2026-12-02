import { logoGeometry as g, inkBounds } from "@/lib/logo";
import { lockupLayout, LOGO_GAP } from "@/lib/logo-lockups";

// The extended logo's construction: how the stacked name sits beside xCO.
// One gap, used twice: the ink space from the x to the C is repeated from the
// O to the name. The three lines fill the C and O's height, cap line to
// baseline, at equal steps.

const layout = lockupLayout("horizontal", "light");
const lines = layout.parts.filter((p) => p.name.startsWith("Name, line"));
const mark = layout.parts.find((p) => p.name === "xCO")!;

const NAME_L = Math.min(...lines.map((p) => p.ink.l));
const NAME_R = Math.max(...lines.map((p) => p.ink.r));
/** The x's right ink edge (its butt caps) and the C's left ink edge. */
const X_R = g.xLeft + g.xWidth + (g.xLeft - inkBounds.left);
const C_L = g.cCx - g.radius - g.stroke / 2;
/** The two equal gaps. */
const GAPS = [
  { l: X_R, r: C_L, label: "x to C" },
  { l: inkBounds.right, r: NAME_L, label: "O to name" },
];
/** Gap between one line's baseline and the next line's cap line. */
const LEAD = lines[1].ink.t - lines[0].ink.b;

const VB = { l: inkBounds.left - 14, t: -8, r: NAME_R + 96, b: g.baseline + 46 };
const GUIDE = "#335D76";
const LABEL = "#516962";
const fmt = (n: number) => (Math.round(n * 10) / 10).toString();

export function ExtendedConstruction() {
  const label = { fill: LABEL, fontSize: 9, fontFamily: "var(--font-ui)", letterSpacing: 0.3 } as const;
  return (
    <svg
      viewBox={`${VB.l} ${VB.t} ${VB.r - VB.l} ${VB.b - VB.t}`}
      className="block w-full h-auto"
      style={{ background: "var(--card-bg)" }}
      role="img"
      aria-label={`Extended logo spacing. The name starts ${fmt(LOGO_GAP)} units right of the O, the same as the gap from the x to the C. Its three lines run from the C and O's cap line to their baseline, ${fmt(LEAD)} units apart.`}
    >
      {/* Cap line and baseline of the C and O, carried across the name. */}
      {[g.capTop, g.baseline].map((y, i) => (
        <g key={y}>
          <line x1={VB.l} x2={NAME_R + 20} y1={y} y2={y} stroke={GUIDE} strokeWidth={0.5} strokeDasharray="3 2" />
          <text x={NAME_R + 24} y={y + 3} {...label}>{i === 0 ? "cap line" : "baseline"}</text>
        </g>
      ))}
      {/* Each name line's own cap and baseline. */}
      {lines.map((p) => (
        <g key={p.name} stroke={GUIDE} strokeWidth={0.35} opacity={0.6}>
          <line x1={NAME_L} x2={NAME_R + 20} y1={p.ink.t} y2={p.ink.t} />
          <line x1={NAME_L} x2={NAME_R + 20} y1={p.ink.b} y2={p.ink.b} />
        </g>
      ))}
      {/* The two equal gaps, shaded and measured. */}
      {GAPS.map((gap) => (
        <g key={gap.label}>
          <rect x={gap.l} y={g.capTop} width={gap.r - gap.l} height={g.baseline - g.capTop} fill={GUIDE} opacity={0.12} />
          <g stroke={GUIDE} strokeWidth={0.6}>
            <line x1={gap.l} x2={gap.r} y1={14} y2={14} />
            <line x1={gap.l} x2={gap.l} y1={10} y2={g.capTop} strokeDasharray="2 2" />
            <line x1={gap.r} x2={gap.r} y1={10} y2={g.capTop} strokeDasharray="2 2" />
          </g>
          <text x={(gap.l + gap.r) / 2} y={6} textAnchor="middle" {...label}>{fmt(gap.r - gap.l)}</text>
        </g>
      ))}
      {/* The artwork. */}
      <g dangerouslySetInnerHTML={{ __html: mark.markup }} />
      {lines.map((p) => (
        <g key={p.name} dangerouslySetInnerHTML={{ __html: p.markup }} />
      ))}
      {/* The step between lines, right of the name. */}
      <g stroke={GUIDE} strokeWidth={0.6}>
        <line x1={NAME_R + 12} x2={NAME_R + 12} y1={lines[0].ink.b} y2={lines[1].ink.t} />
        <line x1={NAME_R + 12} x2={NAME_R + 12} y1={lines[1].ink.b} y2={lines[2].ink.t} />
      </g>
      <text x={NAME_R + 24} y={(lines[0].ink.b + lines[1].ink.t) / 2 + 3} {...label}>{fmt(LEAD)}</text>
      <text x={NAME_R + 24} y={(lines[1].ink.b + lines[2].ink.t) / 2 + 3} {...label}>{fmt(LEAD)}</text>
      {/* What each part is. */}
      <g stroke={GUIDE} strokeWidth={0.6}>
        <line x1={inkBounds.left} x2={inkBounds.right} y1={g.baseline + 18} y2={g.baseline + 18} />
        <line x1={NAME_L} x2={NAME_R} y1={g.baseline + 18} y2={g.baseline + 18} />
      </g>
      <text x={(inkBounds.left + inkBounds.right) / 2} y={g.baseline + 32} textAnchor="middle" {...label}>xCO</text>
      <text x={(NAME_L + NAME_R) / 2} y={g.baseline + 32} textAnchor="middle" {...label}>name, 3 lines, cap line to baseline</text>
    </svg>
  );
}
