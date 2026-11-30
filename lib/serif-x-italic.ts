// PROPOSAL: the logotype's x drawn from Untitled Serif Italic.
//
// The lowercase x (glyph 158) of public/fonts/UntitledSerifItalic.woff2, read
// from its TrueType outline and scaled so the face's x-height (470 of
// 1024 units) equals the logotype's (62). Its ink box is centred on the
// monoline x's centre, so it sits on the C and O's centre line like the
// centred x. Not yet re-measured with npm run logo:spacing.
//
// LICENCE: outlining a Klim glyph into a logo needs Klim's licence to cover
// logo use. The repo holds the web font files only; confirm before adoption.

export const serifXItalicPath =
  "M32.28 103.48Q33.86 103.48 36.1 101.7Q38.34 99.92 40.72 96.89L54.17 80L51.14 60.48Q51.01 59.42 50.15 58.63Q49.29 57.84 46.79 56.85Q44.28 55.86 38.87 54.01L39.93 50.85L57.21 48.34L59.98 49.53L63.28 71.82L73.43 58.5Q77.92 52.69 81.68 50.19Q85.44 47.68 89.53 47.68Q93.35 47.68 95.6 49.66Q97.84 51.64 97.84 55.2Q97.84 57.97 95.86 60.01Q93.88 62.06 91.24 62.06Q89 62.06 87.42 59.69Q86.36 57.97 85.64 57.38Q84.91 56.78 83.86 56.78Q82.54 56.78 81.09 57.9Q79.63 59.03 77 62.06L64.07 77.1L67.5 99.92Q68.29 104.4 71.32 104.4Q73.96 104.4 77.13 101.96Q80.29 99.52 85.7 93.32L88.87 96.49Q76.07 112.32 65.52 112.32Q59.19 112.32 57.74 102.82L55.1 86.2L43.49 100.97Q38.87 107.04 34.98 109.68Q31.09 112.32 27 112.32Q23.17 112.32 20.67 110.08Q18.16 107.83 18.16 104.27Q18.16 101.24 20.07 99.33Q21.99 97.41 24.76 97.41Q28.06 97.41 29.77 101.11Q30.83 103.48 32.28 103.48Z";

/** The italic x's ink box, from its outline points (control points included, a close upper bound). */
export const serifXItalicBounds = (() => {
  const nums = serifXItalicPath.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0);
  const ys = nums.filter((_, i) => i % 2 === 1);
  return { l: Math.min(...xs), t: Math.min(...ys), r: Math.max(...xs), b: Math.max(...ys) };
})();
