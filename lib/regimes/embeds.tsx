// The geometry of the Three Regimes drawings other artworks embed: the mark, a
// small option field, a small territory treemap, and the five-stop sweep behind
// the abstract layouts. lib/regimes/paint.ts draws them on the event cards.

import { squarify } from "@/lib/squarify";
import { paletteHex } from "@/lib/design-tokens";
import { embedWeight } from "./weight";

const { paper: PAPER, ink: INK, navy: NAVY, ocean: OCEAN, teal: TEAL, sand: SAND, dusk: DUSK } = paletteHex;

// ── The mark ─────────────────────────────────────────────────────────
/** The mark's geometry in its 400 × 200 box: two regimes above, Field below, joined at the merge. */
export const MARK = {
  frontier: { cx: 100, cy: 62, w: 120, h: 45 },
  fortress: { cx: 300, cy: 62, w: 120, h: 45 },
  field: { cx: 200, cy: 157, w: 300, h: 46 },
  merge: { x: 200, y: 116 },
} as const;

// ── The sweep ────────────────────────────────────────────────────────
/** Navy at the top to dusk at the bottom: the abstract layouts' ground. */
export const SWEEP_STOPS = [
  [0, NAVY],
  [35, OCEAN],
  [55, TEAL],
  [75, SAND],
  [100, DUSK],
] as const;

// ── Option Field ─────────────────────────────────────────────────────
/** The small option field's bars in a w × h rect, at the field's default strengths. `scale` widens the pitch. */
export function optionFieldBars(w: number, h: number, scale = 1): { x: number; y: number; w: number; h: number }[] {
  const spacing = 7 * scale;
  const segW = 5 * scale;
  const maxW = spacing * 1.5;
  const bars: { x: number; y: number; w: number; h: number }[] = [];
  for (let y = spacing / 2; y < h; y += spacing) {
    for (let x = 0; x < w; x += segW) {
      const sh = embedWeight(x / w, y / h, maxW);
      bars.push({ x, y: y - sh / 2, w: segW, h: sh });
    }
  }
  return bars;
}

// ── Territory ────────────────────────────────────────────────────────
/** Warm to cold by rank, [ground, text]: the territory's spectrum mode and every territory embed. */
export const TERRITORY_SPECTRUM: readonly (readonly [string, string])[] = [
  [SAND, INK],
  [DUSK, INK],
  [TEAL, PAPER],
  [OCEAN, PAPER],
  [NAVY, PAPER],
];

/** The spectrum stop for the cell at `rank` of `total`. */
export function spectrumCell(rank: number, total: number): readonly [string, string] {
  const t = total <= 1 ? 0 : rank / (total - 1);
  return TERRITORY_SPECTRUM[Math.min(TERRITORY_SPECTRUM.length - 1, Math.floor(t * TERRITORY_SPECTRUM.length))];
}

export const TERRITORY_ITEMS = [
  { label: "Field", weight: 100 },
  { label: "Frontier", weight: 65 },
  { label: "Fortress", weight: 50 },
  { label: "Optionality", weight: 38 },
  { label: "Transition", weight: 25 },
  { label: "Emergence", weight: 15 },
];

export interface TerritoryCell { x: number; y: number; w: number; h: number; bg: string; fg: string; label: string; size: number | null }

/** The small territory's cells in a w × h rect on ink. `size` is the label's px, or null where it would not fit `labelMax`. */
export function territoryCells(w: number, h: number, gutter: number, labelMax: number): TerritoryCell[] {
  const rects = squarify(TERRITORY_ITEMS, w, h);
  const half = gutter / 2;
  return rects.flatMap((r, i) => {
    const cw = r.w - gutter, ch = r.h - gutter;
    if (cw < 4 || ch < 4) return [];
    const [bg, fg] = spectrumCell(i, rects.length);
    const size = cw >= labelMax * 1.8 && ch >= labelMax ? Math.min(Math.min(cw, ch) * 0.14, labelMax) : null;
    return [{ x: r.x + half, y: r.y + half, w: cw, h: ch, bg, fg, label: r.label, size }];
  });
}
