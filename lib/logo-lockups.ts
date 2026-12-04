// Every xCO lockup, laid out from one set of rules.
//
// Each lockup is a list of parts. A part is a piece of artwork (the
// logotype, a line of text, Dark Matter Labs' mark, a project mark) with its
// ink box and its own clear space. The file's frame is the union of every
// part's ink expanded by its clear space, so no part ever sits closer to the
// edge than its own rule allows. Nothing is padded by eye.
//
// THE UNIT is the x. Clear space is one x on every side, from the ink: the
// x's ink width at the sides and its ink height above and below (both 61.5 for the 53 × 53 x). Gaps inside a lockup are ½x or 1x. Dark Matter Labs keeps its
// own rule (clear space of one stamp height), and wins where it is larger.
//
// Each lockup also declares its guides: the measured gaps and alignments that
// make its logic visible. The logo page draws them; the files never carry them.

import {
  logoGeometry as g,
  inkBounds,
  cPath,
  oPath,
  xPaths,
  logoVariants,
  descriptorMetrics as dm,
  endorsementLabel,
  endorsementMetrics as em,
  LOCKUP_FONT,
  LOCKUP_WEIGHT,
  type LogoVariant,
  type LogoMode,
} from "./logo";
import {
  dmInkBottom,
  dmInkLeft,
  dmInkRight,
  dmInkTop,
  dmStampHeight,
  dmStampPath,
  dmWordmarkPath,
} from "./dm-logo";
import { medullaMark } from "./event-series/medulla-mark";
import { serifXPath } from "./serif-x";
import { serifXItalicPath, serifXItalicBounds } from "./serif-x-italic";

// ── Geometry helpers ─────────────────────────────────────────────────

export interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const expand = (b: Box, c: { x: number; y: number }): Box => ({ l: b.l - c.x, t: b.t - c.y, r: b.r + c.x, b: b.b + c.y });
const union = (boxes: Box[]): Box => ({
  l: Math.min(...boxes.map((b) => b.l)),
  t: Math.min(...boxes.map((b) => b.t)),
  r: Math.max(...boxes.map((b) => b.r)),
  b: Math.max(...boxes.map((b) => b.b)),
});

// ── Units ────────────────────────────────────────────────────────────

/** One x of clear space: its ink width at the sides, its ink height above and below. */
export interface Clear {
  x: number;
  y: number;
}
export const CLEAR: Clear = { x: g.clearX, y: g.clearY };
/** ½x: the small gap inside a lockup. */
export const HALF_X = g.xHeight / 2;
/**
 * The logotype's own gap: the ink space from the x to the C. The extended logo
 * repeats it from the O to the name, so x–C and O–name read as one rhythm.
 */
export const LOGO_GAP = g.cCx - g.radius - g.stroke / 2 - (g.xLeft + g.xWidth + (g.xLeft - inkBounds.left));
/** 1x: the large gap, and the height Dark Matter Labs' stamp takes beside the mark. */
export const ONE_X = g.xHeight;

/** Untitled Sans 400 cap height, in em (H, measured with canvas measureText). */
const CAP_EM = 0.72;

// ── Lockups ──────────────────────────────────────────────────────────

export type Lockup =
  | "mark"
  | "horizontal"
  | "endorsed"
  | "with-dml"
  | "dml-partner"
  | "with-project"
  | "with-partner"
  | "with-project-endorsed";

export const lockups: {
  id: Lockup;
  label: string;
  family: "xco" | "dml" | "project";
  note: string;
  /** Offered as a download. Project lockups carry another organisation's artwork. */
  download: boolean;
  suffix: string;
}[] = [
  { id: "mark", label: "Logotype", family: "xco", note: "xCO alone. The default.", download: true, suffix: "" },
  {
    id: "horizontal",
    label: "Extended logo",
    family: "xco",
    note: "The full name beside the logotype, three lines stacked to the height of the C and O.",
    download: true,
    suffix: "-horizontal",
  },
  {
    id: "endorsed",
    label: "xCO, an initiative of Dark Matter Labs",
    family: "dml",
    note: "Under the logotype, one row: “An initiative of”, then DM’s own logo, flush left. xCO leads.",
    download: true,
    suffix: "-dml-endorsed",
  },
  {
    id: "with-dml",
    label: "xCO with Dark Matter Labs",
    family: "dml",
    note: "Side by side, split by a rule. Withdrawn 30 November 2026, to be rebuilt; not shown or offered.",
    download: false,
    suffix: "-with-dml",
  },
  {
    id: "dml-partner",
    label: "Dm xCO",
    family: "dml",
    note: "Dark Matter Labs as the partner: DM’s square stamp alone, first, the height of the C and O. The x is the multiplication.",
    download: true,
    suffix: "-dm-partner",
  },
  {
    id: "with-project",
    label: "Project xCO",
    family: "project",
    note: "The partner always comes first, on the left. The x of xCO is the multiplication: partner × CO.",
    download: false,
    suffix: "-x-medulla",
  },
  {
    id: "with-partner",
    label: "Any partner xCO",
    family: "project",
    note: "The zone a partner’s mark must fit: a square the cap band tall, with a circle inside it for round marks.",
    download: false,
    suffix: "-x-partner",
  },
  {
    id: "with-project-endorsed",
    label: "Project xCO, an initiative of Dark Matter Labs",
    family: "project",
    note: "All three: the partner row, then the endorsement row (“An initiative of”, DM’s logo) under it, flush left with the partner.",
    download: false,
    suffix: "-x-medulla-dml",
  },
];

/** A measured gap or alignment, drawn on the logo page's figures. */
export type Guide =
  | { kind: "gapX"; from: number; to: number; y: number; label: string }
  | { kind: "gapY"; from: number; to: number; x: number; label: string }
  | { kind: "lineY"; y: number; from: number; to: number; label: string }
  | { kind: "lineX"; x: number; from: number; to: number; label: string };

export interface Part {
  name: string;
  ink: Box;
  /** This part's own clear space, from its ink. */
  clear: Clear;
  markup: string;
}

export interface LockupLayout {
  lockup: Lockup;
  frame: Box;
  ink: Box;
  parts: Part[];
  guides: Guide[];
  label: string;
}

interface Paint {
  fg: string;
  xFg: string;
  dmFg: string;
  mode: LogoMode;
  xStyle: XStyle;
  /** The x knocked out of a solid shape: a disc (OCO) or a square. A proposal, with any x style. */
  holder: Holder;
}

/** Which x the logotype draws. All but "mono" are proposals. */
export type XStyle = "mono" | "serif" | "italic";

/** Proposals: the x cut out of a solid orange disc or square, in the x's place. */
export type Holder = "none" | "disc" | "square";

/** The square is the disc's height: the O's counter, 76 across. */
const SQUARE_SIDE = 2 * (g.radius - g.stroke / 2);

// ── The disc x (proposal, 30 November 2026) ──────────────────────────
// "OCO": the x's place is taken by a solid orange circle the size of the O's
// counter (its inner circle, 76 across), with the x knocked out of it as
// negative space. Disc and square both end one stroke (12) left of the C.
const DISC_R = g.radius - g.stroke / 2;                 // 38, the O's inner radius
const DISC_GAP = g.stroke;                              // 12
/** The right edge of the holder's slot, one stroke left of the C. */
const SLOT_RIGHT = g.cCx - g.radius - g.stroke / 2 - DISC_GAP;
const DISC_CX = SLOT_RIGHT - DISC_R;
const DISC_CY = g.midY;
/** The knocked-out x, as a share of the logotype's x: sized to each holder. */
const X_SCALE = { disc: 0.8 * (DISC_R / 50), square: 0.8 * (DISC_R / 50) } as const;
/** The mask covers the largest holder: a cap-high square ending at the slot's right edge. */
const MASK_BOX = `x="${r2(SLOT_RIGHT - g.cap)}" y="${r2(DISC_CY - g.cap / 2)}" width="${g.cap}" height="${g.cap}"`;

/** A solid square, its right edge at the slot's, centred on the centre line. */
function square(fill: string, maskId: string): string {
  const x = SLOT_RIGHT - SQUARE_SIDE;
  const y = DISC_CY - SQUARE_SIDE / 2;
  return `<rect x="${r2(x)}" y="${r2(y)}" width="${r2(SQUARE_SIDE)}" height="${r2(SQUARE_SIDE)}" fill="${fill}" mask="url(#${maskId})"/>`;
}

function holderMarkup(fill: string, xStyle: XStyle, holder: "disc" | "square"): string {
  const [x1, x2] = xPaths();
  const xcx = g.xLeft + g.xWidth / 2;
  const xcy = g.xBase - g.xHeight / 2;
  // The x's centre (its outline's bounding-box centre, which is the same point for
  // all three x styles) goes on the holder's centre.
  const hcx = holder === "square" ? SLOT_RIGHT - SQUARE_SIDE / 2 : DISC_CX;
  const t = `translate(${r2(hcx)} ${r2(DISC_CY)}) scale(${X_SCALE[holder]}) translate(${r2(-xcx)} ${r2(-xcy)})`;
  const box = MASK_BOX;
  // The x to cut out, in the chosen style, drawn black in the mask.
  const cut =
    xStyle === "italic"
      ? `<path d="${serifXItalicPath}" fill="#000"/>`
      : xStyle === "serif"
        ? `<path transform="translate(0 ${r2(-g.xLift)})" d="${serifXPath}" fill="#000"/>`
        : `<g fill="none" stroke="#000" stroke-width="${g.stroke}" stroke-linecap="butt"><path d="${x1}"/><path d="${x2}"/></g>`;
  // One mask id per x style: every copy of a style has identical content in the same logo units.
  const id = `xco-${holder}-x-${xStyle}`;
  return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/><g transform="${t}">${cut}</g></mask></defs><circle cx="${r2(DISC_CX)}" cy="${r2(DISC_CY)}" r="${DISC_R}" fill="${fill}" mask="url(#${id})"/>`.replace(/<circle [^>]*\/>$/, (c) => (holder === "disc" ? c : square(fill, id)));
}

// ── Parts ────────────────────────────────────────────────────────────

function logotype(p: Paint): Part {
  const [x1, x2] = xPaths();
  const x =
    p.holder !== "none"
      ? holderMarkup(p.xFg, p.xStyle, p.holder as "disc" | "square")
      : p.xStyle === "italic"
      ? `<path d="${serifXItalicPath}" fill="${p.xFg}"/>`
      : p.xStyle === "serif"
      ? `<path transform="translate(0 ${r2(-g.xLift)})" d="${serifXPath}" fill="${p.xFg}"/>`
      : `<path d="${x1}" stroke="${p.xFg}"/><path d="${x2}" stroke="${p.xFg}"/>`;
  const strokes = `<g fill="none" stroke-width="${g.stroke}" stroke-linecap="butt">${
    p.xStyle === "mono" && p.holder === "none" ? x : ""
  }<path d="${cPath()}" stroke="${p.fg}"/><path d="${oPath()}" stroke="${p.fg}"/></g>`;
  return {
    name: "xCO",
    // The italic x reaches further left than the monoline x; clear space is from real ink.
    ink: {
      l:
        p.holder === "disc"
          ? SLOT_RIGHT - 2 * DISC_R
          : p.holder === "square"
            ? SLOT_RIGHT - SQUARE_SIDE
          : p.xStyle === "italic"
            ? Math.min(inkBounds.left, serifXItalicBounds.l)
            : inkBounds.left,
      t: inkBounds.top,
      r: inkBounds.right,
      b: inkBounds.bottom,
    },
    clear: CLEAR,
    markup: strokes + (p.xStyle === "mono" && p.holder === "none" ? "" : x),
  };
}

function textLine(
  name: string,
  text: string,
  x: number,
  baseline: number,
  size: number,
  tracking: number,
  ink: Box,
  fill: string,
  /** The last glyph's right side bearing, in em: the line's advance runs that far past its ink. */
  last = 0,
): Part {
  // textLength pins the line to the width measured in Untitled Sans, so it ends
  // exactly where the layout expects even when a fallback face draws it (a
  // machine without Untitled, a preview). The tracking becomes the spacing that
  // fills that length.
  const advance = ink.r - x + last * size;
  return {
    name,
    ink,
    clear: CLEAR,
    markup: `<text x="${r2(x)}" y="${r2(baseline)}" font-family="${LOCKUP_FONT}" font-size="${size}" font-weight="${LOCKUP_WEIGHT}" letter-spacing="${r2(tracking)}" textLength="${r2(advance)}" lengthAdjust="spacing" fill="${fill}">${text}</text>`,
  };
}

/** Dark Matter Labs' V1 lockup, its stamp `stamp` tall with its ink top-left at (left, top). */
function dmLogo(p: Paint, left: number, top: number, stamp: number): Part {
  const s = stamp / dmStampHeight;
  const tx = left - dmInkLeft * s;
  const ty = top - dmInkTop * s;
  return {
    name: "Dark Matter Labs",
    ink: { l: left, t: top, r: tx + dmInkRight * s, b: ty + dmInkBottom * s },
    // DM's own rule: clear space of one stamp height all round.
    clear: { x: stamp, y: stamp },
    markup: `<g transform="translate(${r2(tx)} ${r2(ty)}) scale(${r2(s * 10000) / 10000})" fill="${p.dmFg}"><path d="${dmWordmarkPath}"/><path fill-rule="evenodd" clip-rule="evenodd" d="${dmStampPath}"/></g>`,
  };
}

// The first line below the logotype: where "AN INITIATIVE OF" sits.
const DESC_BASELINE = g.baseline + dm.baselineGap; // 168

/**
 * The endorsement in one row. DM's stamp is ½x tall. The label is sized so its capitals match DM's
 * wordmark capitals and shares the wordmark's baseline. Gaps: ½x after the
 * logotype, one stamp height before DM's logo (DM's own clear space).
 */
const ROW_STAMP = HALF_X;
const ROW_DM_S = ROW_STAMP / dmStampHeight;
// DM's wordmark: capitals from y 47.46 to its baseline at 77.39, stamp bottom at 90.36.
const ROW_LABEL_SIZE = r2(((77.39 - 47.46) * ROW_DM_S) / CAP_EM);
const ROW_LABEL_TRACKING = 1;

function endorsementRow(p: Paint, left: number, stampBottom: number): Part[] {
  const labelBaseline = stampBottom - (dmInkBottom - 77.39) * ROW_DM_S;
  const x = left - 0.01 * ROW_LABEL_SIZE; // "A" left side bearing
  const right = x + (8.519 - 0.064) * ROW_LABEL_SIZE + ROW_LABEL_TRACKING * (endorsementLabel.length - 1);
  const label = textLine(
    "Endorsement",
    endorsementLabel,
    x,
    labelBaseline,
    ROW_LABEL_SIZE,
    ROW_LABEL_TRACKING,
    { l: left, t: labelBaseline - CAP_EM * ROW_LABEL_SIZE, r: right, b: labelBaseline },
    p.fg,
    0.064,
  );
  return [label, dmLogo(p, right + ROW_STAMP, stampBottom - ROW_STAMP, ROW_STAMP)];
}

/** "AN INITIATIVE OF" at `labelBaseline`, then DM's logo one stamp below it, flush to the mark's ink. */
function endorsement(p: Paint, labelBaseline: number, left: number = inkBounds.left): Part[] {
  const stamp = 25;
  const shift = left - inkBounds.left;
  const label = textLine(
    "Endorsement",
    endorsementLabel,
    em.labelX + shift,
    labelBaseline,
    em.labelSize,
    em.labelTracking,
    {
      l: left,
      t: labelBaseline - CAP_EM * em.labelSize,
      // 16 characters of Untitled Sans at 10 units, plus the tracking between them.
      r: em.labelX + shift + (8.519 - 0.064) * em.labelSize + em.labelTracking * 15,
      b: labelBaseline,
    },
    p.fg,
    0.064,
  );
  return [label, dmLogo(p, left, labelBaseline + stamp, stamp)];
}

// The horizontal lockup: three lines in the cap band, right of the O by the x–C gap.
const H_SIZE = 34;
const H_TRACKING = 1.6;
const H_GAP = LOGO_GAP;
// Untracked advance width, left and right side bearings, in em (canvas measureText).
// `overshoot`, in em: how far a round first letter (C, O) reaches past the flat
// stem of the E, so the three line starts look aligned rather than measure
// aligned. Round forms read narrower at an edge, as the C and O overshoot the
// cap line in every typeface.
const H_LINES = [
  { text: "EXPANDING", w: 5.942, first: 0.09, last: 0.076, overshoot: 0 },
  { text: "CIVILIZATIONAL", w: 7.965, first: 0.05, last: 0.051, overshoot: 0.035 },
  { text: "OPTIONALITY", w: 6.849, first: 0.05, last: 0.014, overshoot: 0.035 },
];

function horizontalLines(p: Paint): { parts: Part[]; left: number; step: number } {
  const left = inkBounds.right + H_GAP;
  const firstBaseline = g.capTop + CAP_EM * H_SIZE;
  const step = (g.baseline - firstBaseline) / (H_LINES.length - 1);
  const parts = H_LINES.map((line, i) => {
    const baseline = firstBaseline + step * i;
    const x = left - (line.first + line.overshoot) * H_SIZE;
    const right = x + (line.w - line.last) * H_SIZE + H_TRACKING * (line.text.length - 1);
    return textLine(
      `Name, line ${i + 1}`,
      line.text,
      x,
      baseline,
      H_SIZE,
      H_TRACKING,
      { l: left, t: baseline - CAP_EM * H_SIZE, r: right, b: baseline },
      p.fg,
      line.last,
    );
  });
  return { parts, left, step };
}

// The co-host row: xCO, a drawn ×, then the project's mark.
export const coHost = {
  /** Logotype ink → ×, and × → project mark. */
  gap: HALF_X,
  /** The × is ½x square, centred on the x's band, at half the logotype's stroke. */
  cross: HALF_X,
  crossStroke: g.stroke / 2,
  /** A disc-shaped mark is drawn slightly under the cap height, which round forms overshoot optically. */
  discScale: 0.92,
  /** A partner mark fits the cap band, and is at most this many caps wide. */
  partnerMaxWidth: 2.5,
} as const;

// The partner sits left of xCO, ½x from the x. Its right edge is fixed; its
// left edge follows its width.
const PROJECT_RIGHT = inkBounds.left - coHost.gap;

/** DM's square stamp alone, as a partner mark: the cap band tall, left of xCO. */
function dmStamp(p: Paint): Part {
  const size = g.cap;
  const s = size / dmStampHeight;
  const left = PROJECT_RIGHT - size;
  const tx = left - dmInkLeft * s;
  const ty = g.capTop - dmInkTop * s;
  return {
    name: "Dark Matter Labs stamp",
    ink: { l: left, t: g.capTop, r: PROJECT_RIGHT, b: g.baseline },
    // Treated as a partner mark: xCO's clear space. DM's own rule asks for one
    // stamp height around its full lockup; see the note on the logo page.
    clear: CLEAR,
    markup: `<g transform="translate(${r2(tx)} ${r2(ty)}) scale(${r2(s * 10000) / 10000})" fill="${p.dmFg}"><path fill-rule="evenodd" clip-rule="evenodd" d="${dmStampPath}"/></g>`,
  };
}

function medulla(p: Paint): Part {
  const m = medullaMark;
  const d = g.cap * coHost.discScale;
  const top = g.capTop + (g.cap - d) / 2;
  const PROJECT_LEFT = PROJECT_RIGHT - d;
  const s = d / m.size;
  // No ring: the disc is drawn as supplied, on every ground.
  const ring = "";
  return {
    name: "Medulla",
    ink: { l: PROJECT_LEFT, t: top, r: PROJECT_LEFT + d, b: top + d },
    clear: CLEAR,
    markup: `<g transform="translate(${r2(PROJECT_LEFT)} ${r2(top)}) scale(${r2(s * 10000) / 10000})"><circle cx="${m.disc.cx}" cy="${m.disc.cy}" r="${m.disc.r}" fill="${m.discFill}"${ring}/>${m.glyph
      .map((d) => `<path fill-rule="evenodd" d="${d}" fill="${m.glyphFill}"/>`)
      .join("")}</g>`,
  };
}

function partnerZone(p: Paint): Part {
  // The zone a partner's mark must fit: a square the cap band tall, with the
  // circle inside it for round marks.
  const w = g.cap;
  const ink = { l: PROJECT_RIGHT - w, t: g.capTop, r: PROJECT_RIGHT, b: g.baseline };
  const cx = ink.l + w / 2, cy = g.capTop + g.cap / 2;
  const dash = `fill="none" stroke="${p.fg}" stroke-width="1.5" stroke-dasharray="6 5"`;
  const label = `text-anchor="middle" font-family="${LOCKUP_FONT}" font-size="8" letter-spacing="1" fill="${p.fg}"`;
  return {
    name: "Partner mark",
    ink,
    clear: CLEAR,
    markup: `<rect x="${r2(ink.l)}" y="${r2(ink.t)}" width="${r2(w)}" height="${g.cap}" ${dash}/><circle cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(w / 2)}" ${dash}/><text x="${r2(cx)}" y="${r2(cy - 2)}" ${label}>PARTNER</text><text x="${r2(cx)}" y="${r2(cy + 8)}" ${label}>MARK</text>`,
  };
}

// ── Layout ───────────────────────────────────────────────────────────

const LABELS: Record<Lockup, string> = {
  mark: "xCO",
  horizontal: "xCO — Expanding Civilizational Optionality",
  endorsed: "xCO, an initiative of Dark Matter Labs",
  "with-dml": "xCO with Dark Matter Labs",
  "dml-partner": "Dark Matter Labs × xCO",
  "with-project": "Medulla × xCO",
  "with-partner": "Partner × xCO",
  "with-project-endorsed": "Medulla × xCO, an initiative of Dark Matter Labs",
};

export function lockupLayout(
  lockup: Lockup,
  variant: LogoVariant = "light",
  opts: { color?: string; xStyle?: XStyle; holder?: Holder } = {},
): LockupLayout {
  const v = logoVariants.find((x) => x.id === variant) ?? logoVariants[0];
  const p: Paint = {
    fg: opts.color ?? v.fg,
    // The x stays orange even when the rest follows a colour override.
    xFg: v.xFg,
    // DM's mark is never recoloured, so it ignores the color override.
    dmFg: v.dmFg,
    mode: v.mode,
    xStyle: opts.xStyle ?? "mono",
    holder: opts.holder ?? "none",
  };
  const mark = logotype(p);
  const parts: Part[] = [mark];
  const guides: Guide[] = [];
  const ink = inkBounds;

  switch (lockup) {
    case "mark":
      break;

    // The full name never sits under the logotype (removed 30 November 2026):
    // it travels only in the extended logo, beside it.
    // Since 30 November 2026: under xCO, one row: "AN INITIATIVE OF", then
    // DM's logo, flush left with the x. The row's top sits ½x below the baseline.
    case "endorsed": {
      const stampBottom = g.baseline + HALF_X + ROW_STAMP;
      const [label, dml] = endorsementRow(p, ink.left, stampBottom);
      parts.push(label, dml);
      guides.push(
        { kind: "gapY", from: g.baseline, to: dml.ink.t, x: dml.ink.r + 8, label: "½x" },
        { kind: "gapX", from: label.ink.r, to: dml.ink.l, y: dml.ink.t - 6, label: "1 stamp" },
        { kind: "lineX", x: ink.left, from: g.capTop - 8, to: stampBottom + 6, label: "flush" },
      );
      break;
    }

    case "horizontal": {
      const { parts: lines, left } = horizontalLines(p);
      parts.push(...lines);
      const right = Math.max(...lines.map((l) => l.ink.r));
      // One gap, twice: x to C, and O to the name. The name's three lines step
      // down at one even lead, cap line to baseline.
      const xR = g.xLeft + g.xWidth + (g.xLeft - inkBounds.left);
      const cL = g.cCx - g.radius - g.stroke / 2;
      const fmt = (n: number) => (Math.round(n * 10) / 10).toString();
      guides.push(
        { kind: "gapX", from: xR, to: cL, y: g.capTop - 10, label: `x–C ${fmt(LOGO_GAP)}` },
        { kind: "gapX", from: ink.right, to: left, y: g.capTop - 10, label: `O–name ${fmt(LOGO_GAP)}` },
        { kind: "lineY", y: g.capTop, from: ink.left - 8, to: right + 8, label: "cap" },
        { kind: "lineY", y: g.baseline, from: ink.left - 8, to: right + 8, label: "baseline" },
      );
      for (let i = 0; i < lines.length - 1; i++) {
        guides.push({ kind: "gapY", x: right + 4, from: lines[i].ink.b, to: lines[i + 1].ink.t, label: fmt(lines[i + 1].ink.t - lines[i].ink.b) });
      }
      break;
    }

    case "with-dml": {
      const ruleX = ink.right + ONE_X;
      const stamp = ONE_X;
      const dmLeft = ruleX + ONE_X;
      const dml = dmLogo(p, dmLeft, g.baseline - stamp, stamp);
      parts.push(
        {
          name: "Rule",
          ink: { l: ruleX - 1, t: g.capTop, r: ruleX + 1, b: g.baseline },
          clear: { x: 0, y: 0 },
          markup: `<path d="M ${r2(ruleX)} ${g.capTop} V ${g.baseline}" stroke="${p.fg}" stroke-width="2"/>`,
        },
        dml,
      );
      guides.push(
        { kind: "gapX", from: ink.right, to: ruleX, y: g.capTop - 10, label: "1x" },
        { kind: "gapX", from: ruleX, to: dmLeft, y: g.capTop - 10, label: "1x" },
        { kind: "lineY", y: g.baseline - g.xHeight, from: ink.left - 8, to: dml.ink.r + 8, label: "x-height" },
        { kind: "lineY", y: g.baseline, from: ink.left - 8, to: dml.ink.r + 8, label: "baseline" },
      );
      break;
    }

    case "dml-partner":
    case "with-project":
    case "with-partner":
    case "with-project-endorsed": {
      // The partner comes first. No drawn ×: the x of xCO is the multiplication.
      const project =
        lockup === "with-partner" ? partnerZone(p) : lockup === "dml-partner" ? dmStamp(p) : medulla(p);
      parts.unshift(project);
      guides.push(
        { kind: "gapX", from: project.ink.r, to: ink.left, y: g.capTop - 10, label: "½x" },
        { kind: "lineY", y: g.capTop, from: project.ink.l - 8, to: ink.right + 8, label: "cap" },
        { kind: "lineY", y: g.baseline, from: project.ink.l - 8, to: ink.right + 8, label: "baseline" },
      );
      if (lockup === "with-project-endorsed") {
        // The same endorsement row as the endorsed lockup, under the whole row, flush left with the partner.
        parts.push(...endorsementRow(p, project.ink.l, g.baseline + HALF_X + ROW_STAMP));
      }
      break;
    }
  }

  const inkBox = union(parts.map((part) => part.ink));
  const frame = union(parts.map((part) => expand(part.ink, part.clear)));
  return { lockup, frame, ink: inkBox, parts, guides, label: LABELS[lockup] };
}

/** Width over height of a lockup's frame. */
export function lockupRatio(lockup: Lockup): number {
  const f = lockupLayout(lockup).frame;
  return (f.r - f.l) / (f.b - f.t);
}

/** The lockup's artwork, without the <svg> wrapper. */
export function lockupMarkup(layout: LockupLayout): string {
  return layout.parts.map((part) => part.markup).join("");
}

/**
 * A complete, standalone SVG document. The letterforms and both partner
 * marks are paths, so they render with no fonts installed. The text lines
 * are live Untitled Sans, the documented exception.
 */
export function buildLockupSvg({
  lockup = "mark",
  variant = "light",
  withBackground = false,
}: {
  lockup?: Lockup;
  variant?: LogoVariant;
  withBackground?: boolean;
} = {}): string {
  const v = logoVariants.find((x) => x.id === variant) ?? logoVariants[0];
  const layout = lockupLayout(lockup, variant);
  const f = layout.frame;
  const w = r2(f.r - f.l);
  const h = r2(f.b - f.t);
  const bg = withBackground ? `\n  <rect x="${r2(f.l)}" y="${r2(f.t)}" width="${w}" height="${h}" fill="${v.bg}"/>` : "";
  return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r2(f.l)} ${r2(f.t)} ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${layout.label}">
  <title>${layout.label}</title>${bg}
  ${lockupMarkup(layout)}
</svg>
`;
}
