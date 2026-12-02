// xCO logotype — constructed geometry, not typeset text.
//
// WHY CONSTRUCTED: a logotype must render identically everywhere, including
// where Untitled Serif is not installed. Typeset <text> would silently
// substitute. Every glyph here
// is drawn from the same circle radius and the same stroke weight, so the mark
// is self-contained and exact at any size.
//
// THE CONCEPT: C and O are the same circle. The C is that circle with an
// aperture cut; the O is closed. Same geometry, different openness — the
// optionality argument stated in the letterforms. The lowercase x is the
// expansion operator acting on them, and its reduced height encodes the
// naming rule (lowercase x, uppercase CO) as a visual fact.

import { dmInkLeft, dmStampHeight, dmStampPath, dmViewBox, dmWordmarkPath } from "./dm-logo";

// ── Construction grid ────────────────────────────────────────────────
// All values derive from cap height. Change CAP and the mark scales exactly.

const CAP = 100;                    // cap height — the base unit
const STROKE = 12;                  // single stroke weight, all glyphs
const PAD = 30;                     // clear space built into the viewBox

// The x is a true multiplication sign (30 November 2026): two equal strokes
// crossing at a right angle, as wide as it is tall, so a 45° turn makes an
// exact +. It fits the O's counter: the four outermost corners of its butt-cut
// ends sit on the O's inner circle (radius 38). A cut end's corner lies at the
// arm's end plus half a stroke at right angles to it, so its distance from the
// centre is √(2·half² + (stroke/2)²). Solved, half = 26.53; rounded to whole
// units, 53 × 53, the corners sit at 37.95, on the circle to a twentieth.
const O_INNER_R = CAP / 2 - STROKE;   // 38
const X_SIDE = Math.round(2 * Math.sqrt((O_INNER_R ** 2 - (STROKE / 2) ** 2) / 2)); // 53
const X_HEIGHT = X_SIDE;
const X_WIDTH = X_SIDE;

// Optical gaps, not metric ones — measured, not eyeballed. Each pair is
// spaced so the mean white per row across the x-height band is equal, with
// each glyph's profile clamped a fixed depth behind its own extreme (the
// method letterspacing tools use, so open forms count as deep but finite).
//
// C → O is NEGATIVE, and has to be. The C's aperture faces the O, so the
// mouth pours a large pocket of white into that gap; the bounding boxes must
// overlap before the pair holds as much space as x → C. At the previous +4 the
// pair measured 1.61× the optical space of x → C and the O read as detached —
// the kerning feedback. At −10 the ratio is 1.01×. Re-measure before changing:
// scripts/measure-logo-spacing.mjs.
const GAP_CO = -10;                 // C → O  (round to open round: boxes overlap)
// x → C is set from the + the x turns into on hover (30 Nov 2026): the +'s arm
// reaches half the x's diagonal from its centre, further than the x's own ink,
// so the gap is chosen to leave the + exactly as far from the C as the C's cut
// ends are from the O (7.9). At rest the x then sits a little further off.
const CO_INK_GAP = CAP / 2 + GAP_CO - (CAP / 2) * Math.cos((50 * Math.PI) / 180); // 7.86
const PLUS_HALF = (X_WIDTH / 2) * Math.SQRT2;                                  // 37.48
const GAP_XC = Math.round((CO_INK_GAP + PLUS_HALF - X_WIDTH / 2) * 100) / 100; // 18.84

const R = CAP / 2 - STROKE / 2;     // 44 — centreline radius of C and O
const CAP_TOP = PAD;                // 30
const BASELINE = PAD + CAP;         // 130
const MID_Y = CAP_TOP + CAP / 2;    // 80 — vertical centre of C and O

// Aperture of the C, in degrees. The opening faces right.
const C_APERTURE = 100;

// Glyph origins along the baseline
const X_LEFT = PAD;                                 // 30
const C_CX = X_LEFT + X_WIDTH + GAP_XC + CAP / 2;   // 150
const O_CX = C_CX + CAP / 2 + GAP_CO + CAP / 2;     // 240

// The x is centred in height on the C and O: its middle sits on MID_Y, the
// circles' centre line. It is the multiplication between a partner on the
// left and CO on the right, so it floats mid-line like an operator rather
// than standing on the baseline. It keeps its size. CH-18 (proposed
// 30 November 2026); before that it was bottom-aligned.
const X_BASE = MID_Y + X_HEIGHT / 2;    // 111 — where the x's strokes end
const X_LIFT = BASELINE - X_BASE;       // 19

/**
 * Clear space: one x on every side, measured from the ink. At the sides it is
 * the x's ink width, above and below its ink height, butt caps included, so
 * the logotype's own x fits each margin exactly. The x is the unit, so the
 * rule scales with the mark and is visible in it. It was ½x until
 * 30 November 2026.
 */
const X_INK_W = X_WIDTH + STROKE * (X_HEIGHT / Math.hypot(X_WIDTH, X_HEIGHT));   // 64.90
const X_INK_H = X_HEIGHT + STROKE * (X_WIDTH / Math.hypot(X_WIDTH, X_HEIGHT));   // 70.04
const CLEAR = X_HEIGHT;            // 62, the nominal unit

export const logoGeometry = {
  clear: CLEAR,
  /** Clear space at the sides: the x's ink width. */
  clearX: X_INK_W,
  /** Clear space above and below: the x's ink height. */
  clearY: X_INK_H,
  cap: CAP,
  stroke: STROKE,
  xHeight: X_HEIGHT,
  radius: R,
  pad: PAD,
  gapXC: GAP_XC,
  gapCO: GAP_CO,
  aperture: C_APERTURE,
  baseline: BASELINE,
  /** Where the x's strokes end: the x is centred on the C and O's centre line. */
  xBase: X_BASE,
  xLift: X_LIFT,
  capTop: CAP_TOP,
  midY: MID_Y,
  xLeft: X_LEFT,
  xWidth: X_WIDTH,
  cCx: C_CX,
  oCx: O_CX,
  width: O_CX + CAP / 2 + PAD,   // 320
  height: BASELINE + PAD,        // 160
} as const;

// ── Ink bounds ───────────────────────────────────────────────────────
// The actual extent of the ink, without the built-in clear space — for inline
// use (nav, masthead) where the surrounding layout supplies the spacing.
//
// The x's diagonals end in butt caps cut perpendicular to the stroke, so their
// corners overhang the path endpoints: 4.45 sideways and 4.02 vertically. That
// overhang is why the x's top tips reach above its x-height line.

const X_DIAGONAL = Math.hypot(X_WIDTH, X_HEIGHT);
const X_CAP_DX = (STROKE / 2) * (X_HEIGHT / X_DIAGONAL);   // 4.45
const X_CAP_DY = (STROKE / 2) * (X_WIDTH / X_DIAGONAL);    // 4.02

export const inkBounds = {
  left: X_LEFT - X_CAP_DX,
  right: O_CX + CAP / 2,
  top: Math.min(CAP_TOP, X_BASE - X_HEIGHT - X_CAP_DY),
  // The C and O reach the baseline at their outer edge; the lifted x ends above it.
  bottom: Math.max(BASELINE, X_BASE + X_CAP_DY),
} as const;

// ── Path construction ────────────────────────────────────────────────

/** Polar → cartesian, converting math angles (CCW, y-up) to SVG (y-down). */
function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
}

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Arc sweeping from startDeg to endDeg in increasing math angle. Because SVG
 * flips y, increasing math angle runs counter-clockwise on screen, which is
 * sweep-flag 0.
 */
function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(cx, cy, r, startDeg);
  const [x2, y2] = polar(cx, cy, r, endDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  return `M ${round(x1)} ${round(y1)} A ${r} ${r} 0 ${largeArc} 0 ${round(x2)} ${round(y2)}`;
}

/** The C: circle with an aperture cut, opening to the right. */
export function cPath(): string {
  const half = C_APERTURE / 2;
  return arcPath(C_CX, MID_Y, R, half, 360 - half);
}

/** The O: the same circle, closed. */
export function oPath(): string {
  // Two half-arcs — a single 360° arc is degenerate in SVG.
  const top = arcPath(O_CX, MID_Y, R, 0, 180);
  const bottom = arcPath(O_CX, MID_Y, R, 180, 360);
  return `${top} ${bottom}`;
}

/** The lowercase x: two crossing strokes, x-height tall, standing on X_BASE. */
export function xPaths(): [string, string] {
  const top = round(X_BASE - X_HEIGHT);
  const base = round(X_BASE);
  const right = X_LEFT + X_WIDTH;
  return [
    `M ${X_LEFT} ${top} L ${right} ${base}`,
    `M ${right} ${top} L ${X_LEFT} ${base}`,
  ];
}

// ── Variants ─────────────────────────────────────────────────────────
// Two modes, light and dark. The x is orange (dusk) in both, everywhere:
// it is the multiplication, and the one glyph that carries colour. Since
// 30 November 2026; before that an orange x was an optional companion.
// The modes are named light and dark (they were "ink" and "paper"); paper
// and ink stay as the names of the two colours.

export type LogoMode = "light" | "dark";
export type LogoVariant = "light" | "dark";

const PAPER = "#F6F1E5";
/** The C and O on dark grounds: white (30 Nov 2026; was paper). */
const WHITE = "#FFFFFF";
const INK = "#101F2D";
/** The x's colour in every variant: a bright reddish orange between Signal 500 and 600 (30 Nov 2026). */
export const X_COLOUR = "#DD5A2E";

export const logoVariants: {
  id: LogoVariant;
  label: string;
  mode: LogoMode;
  fg: string;
  xFg: string;
  bg: string;
  /** Dark Matter Labs' mark: DM allows only black on light, white on dark. */
  dmFg: string;
  usage: string;
}[] = [
  {
    id: "light",
    label: "Light",
    mode: "light",
    fg: INK,
    xFg: X_COLOUR,
    bg: WHITE, // light grounds are white since 2 Dec 2026 (were paper)
    dmFg: "#000000",
    usage: "Default. Deep blue C and O, deep orange x, on a light ground.",
  },
  {
    id: "dark",
    label: "Dark",
    mode: "dark",
    fg: WHITE,
    xFg: X_COLOUR,
    bg: INK,
    dmFg: "#FFFFFF",
    usage: "White C and O, deep orange x, on the deep blue ground (Field 950): covers, closing slides, dark interfaces.",
  },
];

export const descriptor = "EXPANDING CIVILIZATIONAL OPTIONALITY";

// ── Descriptor lockup metrics ────────────────────────────────────────
// The descriptor is tracked out to span exactly the wordmark's width, so the
// two elements align flush on both edges. Tracking is derived, not guessed:
// hardcoding it would clip the line the moment the descriptor text changed
// (an earlier fixed value overflowed the canvas and truncated "OPTIONALITY").
//
// Flush means INK to INK. Aligning the text's advance boxes to PAD left the
// letters visibly inset: every glyph sits inside its advance with a side
// bearing, and the x's cut feet reach 4.45 past PAD. So each line is placed
// and tracked so its first glyph's ink starts at inkBounds.left and its last
// glyph's ink ends at inkBounds.right.
//
// Set in Untitled Sans 400 since 24 November 2026, like every label (it was
// DM Mono). The PNG exporter loads Untitled too, so PNG lockups match the SVG.

/** The lockup lines' face, for SVG attributes. Only the 400 weight ships. */
export const LOCKUP_FONT = "'Untitled Sans', system-ui, Arial, sans-serif";
export const LOCKUP_WEIGHT = 400;

const DESC_SIZE = 10;
const DESC_BASELINE_GAP = 38;      // below the logotype baseline
const DESC_SPACE = 44;             // extra viewBox height when present

/**
 * A line's measured metrics, in em, from Untitled Sans 400 with canvas
 * measureText: the advance width of the whole line, kerning included, and
 * the side bearings of its end glyphs (actualBoundingBox). Re-measure if the
 * text, face or weight changes.
 */
interface LineMetrics {
  width: number;   // advance width of the untracked line
  first: number;   // left side bearing of the first glyph
  last: number;    // right side bearing of the last glyph
}

/**
 * Start x and letter-spacing that put `text`'s ink exactly across the mark's
 * ink. SVG letter-spacing follows every glyph, the last included, but that
 * trailing space carries no ink, so only the n−1 gaps count.
 */
function flushLine(text: string, size: number, m: LineMetrics) {
  const x = inkBounds.left - m.first * size;
  const inkWidth = (m.width - m.first - m.last) * size;
  const tracking = (inkBounds.right - inkBounds.left - inkWidth) / (text.length - 1);
  return { x: round(x), tracking: round(tracking) };
}

// E opens it, Y closes it.
const DESC_LINE = flushLine(descriptor, DESC_SIZE, { width: 21.19, first: 0.093, last: 0.016 });

export const descriptorMetrics = {
  size: DESC_SIZE,
  x: DESC_LINE.x,
  tracking: DESC_LINE.tracking,
  baselineGap: DESC_BASELINE_GAP,
  space: DESC_SPACE,
} as const;

// ── Endorsement lockup ───────────────────────────────────────────────
// The descriptor lockup plus "AN INITIATIVE OF" and Dark Matter Labs' own V1
// lockup, small. The words state the relationship, so xCO reads as the logo
// and DM as its parent. DM's mark is DM's master artwork (lib/dm-logo.ts),
// never retyped: DM sets its wordmark only in Saans.
//
// DM requires clear space of one stamp height around its mark. The stamp is
// 25 units tall, so it sits 25 below the label's baseline, the left edge of
// the file is 25.55 from it, and the bottom PAD (30) clears it.

export const endorsementLabel = "AN INITIATIVE OF";

const LABEL_SIZE = 10;              // the descriptor's size: one caption register
const LABEL_TRACKING = DESC_LINE.tracking; // the descriptor's derived tracking
const LABEL_BASELINE_GAP = 26;     // below the descriptor baseline
const LABEL_A_BEARING = 0.017;     // Untitled Sans "A" at 400, measured like the others
const DM_STAMP = 25;               // stamp height: a quarter of cap height
const DM_SCALE = DM_STAMP / dmStampHeight;
const DM_TOP = BASELINE + DESC_BASELINE_GAP + LABEL_BASELINE_GAP + DM_STAMP;

export const endorsementMetrics = {
  labelSize: LABEL_SIZE,
  labelTracking: LABEL_TRACKING,
  labelX: round(inkBounds.left - LABEL_A_BEARING * LABEL_SIZE),
  labelBaselineGap: LABEL_BASELINE_GAP,
  /** Transform placing DM's lockup with its stamp ink flush to the mark's ink. */
  dmTransform: `translate(${round(inkBounds.left - dmInkLeft * DM_SCALE)} ${round(DM_TOP - 0.26 * DM_SCALE)}) scale(${round(DM_SCALE * 10000) / 10000})`,
  // extra viewBox height on top of the descriptor lockup
  space: DM_TOP + DM_STAMP + PAD - (BASELINE + PAD + DESC_SPACE),
} as const;

/** ViewBox height of the mark with whichever lockup lines are present. */
export function lockupHeight(withDescriptor: boolean, withEndorsement = false): number {
  const desc = withDescriptor || withEndorsement;
  return (
    logoGeometry.height +
    (desc ? descriptorMetrics.space : 0) +
    (withEndorsement ? endorsementMetrics.space : 0)
  );
}

// The SVG builder and every lockup's layout live in lib/logo-lockups.ts.

// ── Endorsement strip (CH-16) ────────────────────────────────────────
// Dark Matter Labs' place beside xCO, adopted 25 November 2026: the mark
// stands alone, and DML appears in this strip, set in a different zone (a
// footer, back cover, colophon or a signature's last line). The same parts as
// the attached lockup above, on one line: "AN INITIATIVE OF", then DM's own
// lockup. The words name the relation, so nobody reads DML as part of the logo.
//
// Units: DM's stamp is 40 tall. Clear space is one stamp height all round,
// DM's own rule, and also the gap between the label's ink and the stamp. The
// label keeps the caption register: 0.4 stamp, the attached lockup's 10 to 25,
// with the descriptor's tracking in em, and sits on DM's wordmark baseline.

const STRIP_STAMP = 40;
const STRIP_PAD = STRIP_STAMP;
const STRIP_LABEL_SIZE = 16;
const STRIP_TRACKING = round((DESC_LINE.tracking / DESC_SIZE) * STRIP_LABEL_SIZE);
// "AN INITIATIVE OF" in Untitled Sans 400, measured like the descriptor.
const STRIP_LABEL: LineMetrics = { width: 8.519, first: 0.017, last: 0.064 };
// DM's wordmark baseline in its own units (the foot of "Dark Matter Labs").
const DM_WORDMARK_BASELINE = 77.3916;
const STRIP_SCALE = STRIP_STAMP / dmStampHeight;

const stripLabelX = STRIP_PAD - STRIP_LABEL.first * STRIP_LABEL_SIZE;
const stripLabelInkRight =
  stripLabelX +
  STRIP_LABEL.width * STRIP_LABEL_SIZE +
  STRIP_TRACKING * (endorsementLabel.length - 1) -
  STRIP_LABEL.last * STRIP_LABEL_SIZE;
const stripDmX = stripLabelInkRight + STRIP_STAMP;
const stripDmWidth = (Number(dmViewBox.split(" ")[2]) - dmInkLeft) * STRIP_SCALE;

export const stripMetrics = {
  stamp: STRIP_STAMP,
  labelSize: STRIP_LABEL_SIZE,
  labelTracking: STRIP_TRACKING,
  labelX: round(stripLabelX),
  /** On DM's wordmark baseline, so the strip reads as one line of words. */
  labelBaseline: round(STRIP_PAD + (DM_WORDMARK_BASELINE - 0.26) * STRIP_SCALE),
  /** Where DM's lockup sits: its origin and scale in the strip's units. */
  dm: { x: round(stripDmX - dmInkLeft * STRIP_SCALE), y: round(STRIP_PAD - 0.26 * STRIP_SCALE), scale: Number(STRIP_SCALE.toFixed(4)) },
  width: Math.ceil(stripDmX + stripDmWidth + STRIP_PAD),
  height: STRIP_PAD * 2 + STRIP_STAMP,
} as const;

/**
 * The endorsement strip as a standalone SVG. Never place it beside the mark:
 * it lives in its own zone. Size it so DM's stamp is at least 16px on screen
 * and 6mm in print; below that, use xCO alone.
 */
export function buildEndorsementStripSvg({
  variant = "light",
  withBackground = false,
}: { variant?: LogoVariant; withBackground?: boolean } = {}): string {
  const v = logoVariants.find((x) => x.id === variant) ?? logoVariants[0];
  const m = stripMetrics;
  const bg =
    withBackground && v.bg ? `\n  <rect width="${m.width}" height="${m.height}" fill="${v.bg}"/>` : "";
  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${m.width} ${m.height}" width="${m.width}" height="${m.height}" role="img" aria-label="An initiative of Dark Matter Labs">
  <title>An initiative of Dark Matter Labs</title>${bg}
  <text x="${m.labelX}" y="${m.labelBaseline}" font-family="${LOCKUP_FONT}" font-size="${m.labelSize}" font-weight="${LOCKUP_WEIGHT}" letter-spacing="${m.labelTracking}" fill="${v.fg}">${endorsementLabel}</text>
  <g transform="translate(${m.dm.x} ${m.dm.y}) scale(${m.dm.scale})" fill="${v.dmFg}">
    <path d="${dmWordmarkPath}"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="${dmStampPath}"/>
  </g>
</svg>
`;
}
