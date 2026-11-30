// Dino, d.INO's guide: the logo's x at rest in d.INO products (CH-09). Built only from the x's own geometry.
// The products compute the same shape (ino-home public/dino.js, wiki-voice Dino.swift / Dino.kt) and pin it with
// shared examples; this is the hello pose, for the construction figure on /logo/x.


type Pt = { x: number; y: number };

export const DINO_BOX = { width: 190, height: 160 };
export const DINO_CROSSING: Pt = { x: 62, y: 104 };
/** Each arm as a multiple of the logo x's half-arm. The neck ends in a 22-unit horizontal head. */
export const DINO_ARMS = { neck: 2.3, tail: 0.95, front: 1.35, back: 1.35 } as const;
const HEAD = 22;
const HEART = 12 / 56; // the heart is the logo x at 12 units wide

/**
 * The x's half-arm as Dino was specified (CH-09): the logo x at 56 × 62. The
 * products share this shape, so it stays fixed here even when the logotype's
 * own x changes size (the x was fitted to the O's counter on 30 Nov 2026).
 */
export const DINO_HALF_ARM: Pt = { x: 28, y: 31 };

export function dinoFigure() {
  const half = DINO_HALF_ARM;
  const c = DINO_CROSSING;
  const at = (sx: number, sy: number, k: number): Pt => ({ x: c.x + sx * half.x * k, y: c.y + sy * half.y * k });
  const neckEnd = at(1, -1, DINO_ARMS.neck);
  return {
    arms: {
      neck: [c, neckEnd, { x: neckEnd.x + HEAD, y: neckEnd.y }],
      tail: [c, at(-1, -1, DINO_ARMS.tail)],
      front: [c, at(1, 1, DINO_ARMS.front)],
      back: [c, at(-1, 1, DINO_ARMS.back)],
    },
    heartHalf: { x: half.x * HEART, y: half.y * HEART },
  };
}
