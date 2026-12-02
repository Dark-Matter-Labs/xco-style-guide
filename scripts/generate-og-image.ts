// Renders the link preview image, public/og.jpg, from lib/logo.ts with the same
// resvg and Untitled faces as the PNG export. Run: npm run og
//
// 1200×630 JPEG, the size every platform crops to. Kept small on purpose:
// WhatsApp drops a preview image over about 300 KB and shows the favicon
// instead (eco hit this in June 2026). The script fails above 250 KB.
import { readFileSync, writeFileSync } from "node:fs";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import sharp from "sharp";
import { pngFonts } from "@/app/api/export/png/fonts";
import { buildEndorsementStripSvg, logoVariants, stripMetrics } from "@/lib/logo";
import { buildLockupSvg } from "@/lib/logo-lockups";

export const OG = { path: "/og.jpg", width: 1200, height: 630 } as const;
const MAX_BYTES = 250_000;

const W = OG.width;
const H = OG.height;
const MARGIN = 90;
const v = logoVariants.find((x) => x.id === "light-accent")!;
const muted = "#374E4A";
const rule = "#D9D3C4";

/** Place a standalone SVG inside the card: strip its prolog and set its box. */
function place(svg: string, x: number, y: number, width: number): string {
  const [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)![1].split(" ").map(Number);
  const height = Math.round(((width * vh) / vw) * 100) / 100;
  return svg
    .replace(/<\?xml[^>]*>\s*/, "")
    .replace(/<title>[^<]*<\/title>/, "")
    .replace(/<svg ([^>]*?)width="[^"]*" height="[^"]*"/, `<svg $1x="${x}" y="${y}" width="${width}" height="${height}"`);
}

const mark = buildLockupSvg({ lockup: "mark", variant: "light-accent" });
const strip = buildEndorsementStripSvg({ variant: "light" });
const stripWidth = 300;
const stripHeight = (stripWidth / stripMetrics.width) * stripMetrics.height;

const card = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="${v.bg}"/>
  ${place(mark, MARGIN - 19, 40, 200)}
  <text x="${MARGIN - 4}" y="300" font-family="Untitled Serif" font-size="104" fill="${v.fg}">Living</text>
  <text x="${MARGIN - 4}" y="410" font-family="Untitled Serif" font-size="104" fill="${v.fg}">style guide</text>
  <line x1="${MARGIN}" y1="530" x2="${W - MARGIN}" y2="530" stroke="${rule}" stroke-width="1.5"/>
  <text x="${MARGIN}" y="573" font-family="Untitled Sans" font-size="20" letter-spacing="0.6" fill="${muted}">xco-style-guide.vercel.app</text>
  ${place(strip, W - MARGIN - stripWidth + stripWidth * (stripMetrics.stamp / stripMetrics.width), 565 - stripHeight / 2, stripWidth)}
</svg>`;

(async () => {
  await initWasm(readFileSync("node_modules/@resvg/resvg-wasm/index_bg.wasm"));
  const { untitled, fallbacks } = await pngFonts(async (f) => new Uint8Array(readFileSync(f)));
  const png = new Resvg(card, {
    font: { fontBuffers: [...untitled, ...fallbacks], defaultFontFamily: "Untitled Sans", loadSystemFonts: false },
    fitTo: { mode: "width", value: W },
  })
    .render()
    .asPng();
  const jpg = await sharp(png).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  if (jpg.length > MAX_BYTES) throw new Error(`og: ${jpg.length} bytes is over ${MAX_BYTES}; WhatsApp may drop it`);
  writeFileSync(`public${OG.path}`, jpg);
  console.log(`og: wrote ${OG.path} (${W}×${H}, ${Math.round(jpg.length / 1024)} KB)`);
})();
