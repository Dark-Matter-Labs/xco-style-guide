"use client";

import { useState, useEffect, useMemo, useRef, useCallback, forwardRef } from "react";
import {
  addGrain, fillRectPixel, getImageData, getPhotoDims, sampleLum, spacingFromResolution, type CellShape,
} from "./pixels";
import { buildStylePrompt, drawTritone, TRITONE_PRESETS, tritoneSVG, type TritoneOptions, type TritonePreset } from "./tritone";
import { useSettled } from "@/components/xco/TimePrint";
import { paletteHex } from "@/lib/design-tokens";
import {
  Button, Checkbox, ExportError, labelClass, RadioList, Section, Segmented, Slider, useExport,
} from "@/components/generator-controls";
import { canvasPNG, download, exportSVG } from "@/lib/media/export";

// The Photo instrument: upload up to four photographs or outside images, keep
// each one's aspect ratio, and give them one of two treatments. What was Image
// Treatment's diagram sources went with the Three Regimes generator.

const { ink: INK, paper: PAPER, dusk: DUSK, ocean: OCEAN } = paletteHex;

type Treatment    = "halftone" | "tritone";
type PhotoPalette = "mono" | "inverted" | "dusk" | "ocean" | "multi";

const MAX_IMAGES = 4;

// ── Halftone ──────────────────────────────────────────────────────────────
/** One halftone cell per grid point, sized by darkness; colour per palette. */
function halftoneCells(
  imgData: ImageData, vw: number, vh: number, dotSpacing: number, palette: PhotoPalette, cellShape: CellShape,
): { x: number; y: number; w: number; h: number; fill: string }[] {
  const { data } = imgData;
  const maxSz = dotSpacing * 0.9;
  const size = (dark: number) => ({
    w: cellShape === "hbars" ? dotSpacing : maxSz * dark,
    h: cellShape === "vbars" ? dotSpacing : maxSz * dark,
  });
  // Multi is two offset layers, ocean and dusk, multiplied (after Karel Martens).
  const layers: [string, number, boolean][] = palette === "multi"
    ? [[OCEAN, 0, false], [DUSK, dotSpacing * 0.5, false]]
    : [[palette === "inverted" ? PAPER : palette === "dusk" ? DUSK : palette === "ocean" ? OCEAN : INK, 0, palette === "inverted"]];
  const cells: { x: number; y: number; w: number; h: number; fill: string }[] = [];
  for (const [fill, offset, light] of layers) {
    for (let cy = offset + dotSpacing / 2; cy < vh; cy += dotSpacing) {
      for (let cx = offset + dotSpacing / 2; cx < vw; cx += dotSpacing) {
        const lum = sampleLum(data, cx, cy, vw, vh);
        const dark = light ? lum : 1 - lum;
        if (dark <= 0.05) continue;
        const { w, h } = size(dark);
        cells.push({ x: cx - w / 2, y: cy - h / 2, w, h, fill });
      }
    }
  }
  return cells;
}

const groundFor = (palette: PhotoPalette) => (palette === "inverted" ? INK : PAPER);

// ── Canvas preview ────────────────────────────────────────────────────────
interface PreviewProps {
  treatment: Treatment;
  resolution: number;
  photoPalette: PhotoPalette;
  img: HTMLImageElement;
  grain: boolean;
  cellShape: CellShape;
  showPhoto: boolean;
  /** The tritone settings; null unless the treatment is tritone. */
  tritone: TritoneOptions | null;
}

const PreviewCanvas = forwardRef<HTMLCanvasElement, PreviewProps>(
  function PreviewCanvas({ treatment, resolution, photoPalette, img, grain, cellShape, showPhoto, tritone }, forwardedRef) {
    // Draw through our own ref: a callback ref from the parent has no `.current` to read.
    const localRef = useRef<HTMLCanvasElement>(null);
    const { vw, vh } = getPhotoDims(img);
    const dotSpacing = spacingFromResolution(resolution);

    useEffect(() => {
      const ctx = localRef.current?.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = groundFor(photoPalette);
      ctx.fillRect(0, 0, vw, vh);

      if (treatment === "tritone") {
        if (tritone) drawTritone(ctx, img, vw, vh, tritone);
        return;
      }
      if (showPhoto) ctx.drawImage(img, 0, 0, vw, vh);
      const cells = halftoneCells(getImageData(img, vw, vh), vw, vh, dotSpacing, photoPalette, cellShape);
      if (photoPalette === "multi") ctx.globalCompositeOperation = "multiply";
      for (const c of cells) {
        ctx.fillStyle = c.fill;
        fillRectPixel(ctx, c.x, c.y, c.w, c.h);
      }
      ctx.globalCompositeOperation = "source-over";
      if (grain) addGrain(ctx, vw, vh);
    }, [treatment, dotSpacing, photoPalette, img, grain, vw, vh, cellShape, showPhoto, tritone]);

    return (
      <canvas
        ref={(el) => {
          (localRef as React.MutableRefObject<HTMLCanvasElement | null>).current = el;
          if (typeof forwardedRef === "function") forwardedRef(el);
          else if (forwardedRef) forwardedRef.current = el;
        }}
        width={vw} height={vh}
        className="w-full h-auto block"
      />
    );
  }
);

// ── SVG export ────────────────────────────────────────────────────────────
function buildSVGString(
  treatment: Treatment, resolution: number, photoPalette: PhotoPalette, img: HTMLImageElement,
  cellShape: CellShape, showPhoto: boolean, tritone: TritoneOptions | null,
): string {
  const { vw, vh } = getPhotoDims(img);
  if (treatment === "tritone") {
    if (!tritone) throw new Error("Choose a tritone palette first.");
    return tritoneSVG(img, vw, vh, tritone);
  }
  let photo = "";
  if (showPhoto) {
    const pc = document.createElement("canvas");
    pc.width = vw; pc.height = vh;
    pc.getContext("2d")!.drawImage(img, 0, 0, vw, vh);
    photo = `<image href="${pc.toDataURL("image/jpeg", 0.85)}" x="0" y="0" width="${vw}" height="${vh}"/>`;
  }
  const rect = (c: { x: number; y: number; w: number; h: number; fill: string }) =>
    `<rect x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" width="${c.w.toFixed(1)}" height="${c.h.toFixed(1)}" fill="${c.fill}"/>`;
  const cells = halftoneCells(getImageData(img, vw, vh), vw, vh, spacingFromResolution(resolution), photoPalette, cellShape);
  const body = photoPalette === "multi"
    ? [OCEAN, DUSK].map((fill) => `<g style="mix-blend-mode:multiply">${cells.filter((c) => c.fill === fill).map(rect).join("")}</g>`).join("")
    : cells.map(rect).join("");
  return `<?xml version="1.0" standalone="no"?><svg viewBox="0 0 ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg"><rect width="${vw}" height="${vh}" fill="${groundFor(photoPalette)}"/>${photo}${body}</svg>`;
}

// ── Statics ───────────────────────────────────────────────────────────────
const TREATMENTS: { id: Treatment; label: string }[] = [
  { id: "halftone", label: "Halftone" },
  { id: "tritone",  label: "Tritone" },
];

const TRITONES = (Object.entries(TRITONE_PRESETS) as [TritonePreset, (typeof TRITONE_PRESETS)[TritonePreset]][])
  .map(([id, p]) => ({ id, label: p.label, hint: p.hint }));

const CELL_SHAPES: { id: CellShape; label: string; hint: string }[] = [
  { id: "square", label: "Square", hint: "Equal width & height — classic halftone" },
  { id: "hbars",  label: "H bars", hint: "Full column width — horizontal bars" },
  { id: "vbars",  label: "V bars", hint: "Full row height — vertical bars" },
];

const PHOTO_PALETTES: { id: PhotoPalette; label: string }[] = [
  { id: "mono",     label: "Mono, light" },
  { id: "inverted", label: "Mono, dark" },
  { id: "dusk",     label: "Dusk (orange)" },
  { id: "ocean",    label: "Ocean (blue)" },
  { id: "multi",    label: "Multi-colour — Karel Martens" },
];

// ── Generator ─────────────────────────────────────────────────────────────
export function PhotoGenerator() {
  const [treatment,    setTreatment]    = useState<Treatment>("halftone");
  const [resolution,   setResolution]   = useState(30);
  const [photoPalette, setPhotoPalette] = useState<PhotoPalette>("mono");
  const [grain,        setGrain]        = useState(false);
  const [cellShape,    setCellShape]    = useState<CellShape>("square");
  const [showPhoto,    setShowPhoto]    = useState(true);
  const [images,       setImages]       = useState<HTMLImageElement[]>([]);
  const [activeIdx,    setActiveIdx]    = useState(0);
  const [animating,    setAnimating]    = useState(false);
  const [animSpeed,    setAnimSpeed]    = useState(2000);
  const [tritonePreset, setTritonePreset] = useState<TritonePreset>("blueprint");
  const [midpoint,     setMidpoint]     = useState(0.35);
  const [highlightRaster, setHighlightRaster] = useState(false);
  const [uploadError,  setUploadError]  = useState<string | null>(null);

  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const debouncedResolution = useSettled(resolution, 120);
  const dotSpacing = spacingFromResolution(debouncedResolution);
  const activeImg = images[activeIdx] ?? null;
  const debouncedMidpoint = useSettled(midpoint, 80);
  const tritone = useMemo<TritoneOptions | null>(
    () => (treatment === "tritone"
      ? { preset: tritonePreset, midpoint: debouncedMidpoint, raster: highlightRaster ? dotSpacing : null, cellShape, grain }
      : null),
    [treatment, tritonePreset, debouncedMidpoint, highlightRaster, dotSpacing, cellShape, grain],
  );

  // Old /align links arrive as ?source=tritone.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("source") === "tritone") setTreatment("tritone");
  }, []);

  const prompt = useExport();
  const [copied, setCopied] = useState(false);
  const copyPrompt = () =>
    prompt.run("prompt", async () => {
      try {
        await navigator.clipboard.writeText(buildStylePrompt(tritonePreset, debouncedMidpoint));
      } catch {
        throw new Error("The browser blocked the clipboard. Try again, or allow clipboard access.");
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    setUploadError(null);
    files.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        setUploadError(`${file.name} is not an image. Choose a JPEG, PNG or WebP file.`);
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        setImages((prev) => (prev.length >= MAX_IMAGES ? prev : [...prev, img]));
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        setUploadError(`${file.name} could not be read as an image.`);
        URL.revokeObjectURL(url);
      };
      img.src = url;
    });
  }, []);

  useEffect(() => {
    if (!animating || images.length <= 1) return;
    const t = setInterval(() => setActiveIdx((i) => (i + 1) % images.length), animSpeed);
    return () => clearInterval(t);
  }, [animating, images.length, animSpeed]);

  const showResolution = treatment === "halftone" || highlightRaster;
  const slug = treatment === "tritone" ? `xco-photo-tritone-${tritonePreset}` : `xco-photo-halftone-${photoPalette}`;
  const dims = activeImg ? getPhotoDims(activeImg) : null;
  const sizeLabel = dims ? `${dims.vw} × ${dims.vh}` : "";

  const { busy: exporting, error, run } = useExport();
  const handle = (type: "svg" | "png") =>
    run(type, async () => {
      if (!activeImg) throw new Error("Upload a photo first.");
      if (type === "png") {
        const canvas = canvasRefs.current[activeIdx];
        if (!canvas) throw new Error("The preview has not drawn yet. Wait a moment and try again.");
        download(await canvasPNG(canvas), `${slug}.png`);
        return;
      }
      exportSVG(buildSVGString(treatment, debouncedResolution, photoPalette, activeImg, cellShape, showPhoto, tritone), `${slug}.svg`);
    });

  const previewProps = { treatment, resolution: debouncedResolution, photoPalette, grain, cellShape, showPhoto, tritone };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      {/* Controls */}
      <aside className="w-full lg:w-72 shrink-0 space-y-6">
        <Section title={`Images — ${images.length}/${MAX_IMAGES}`}>
          {images.map((img, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className={`${labelClass} flex-1`}>
                {i + 1} — {img.naturalWidth}×{img.naturalHeight}
              </span>
              <button
                type="button"
                aria-label={`Remove image ${i + 1}`}
                onClick={() => {
                  setImages((prev) => prev.filter((_, j) => j !== i));
                  setActiveIdx((a) => Math.min(a, Math.max(0, images.length - 2)));
                }}
                className={`${labelClass} min-w-6 min-h-6 hover:text-xco-dusk-ink transition-colors`}
              >
                ✕
              </button>
            </div>
          ))}
          {images.length < MAX_IMAGES && (
            <label className="block border border-dashed border-xco-ink p-3 text-center cursor-pointer hover:bg-xco-ink/[0.03] transition-colors">
              <input type="file" accept="image/*" multiple className="sr-only" onChange={handleImageUpload} />
              <span className={labelClass}>
                {images.length === 0 ? "Click to upload photos" : "+ Add image"}
              </span>
            </label>
          )}
          {uploadError && <p role="alert" className={`${labelClass} text-xco-dusk-ink`}>{uploadError}</p>}
          <p className={`${labelClass} text-xco-ink-muted`}>Each image keeps its own aspect ratio, up to 1200 px wide.</p>
        </Section>

        <Section title="Treatment">
          <Segmented value={treatment} options={TREATMENTS} onChange={setTreatment} />
          <p className={`${labelClass} text-xco-ink-muted`}>
            {treatment === "halftone"
              ? "A raster of cells sized by darkness. For our own photographs."
              : "Three palette stops. For AI outputs, outside images and moodboards."}
          </p>
        </Section>

        {treatment === "halftone" && (
          <Section title="Palette">
            <RadioList name="photo-palette" value={photoPalette} options={PHOTO_PALETTES} onChange={setPhotoPalette} />
            {images.length > 0 && <Checkbox label="Show source photo" checked={showPhoto} onChange={setShowPhoto} />}
            <Checkbox label="Film grain" hint="Adds photographic noise — organic, less cold" checked={grain} onChange={setGrain} />
          </Section>
        )}

        {treatment === "tritone" && (
          <>
            <Section title="Tritone palette">
              <RadioList name="tritone" value={tritonePreset} options={TRITONES} onChange={setTritonePreset} />
            </Section>
            <Section title="Contrast">
              <Slider label="Midpoint" min={0.1} max={0.7} step={0.01} value={midpoint} onChange={setMidpoint}
                display={midpoint < 0.3 ? "dark images" : midpoint < 0.5 ? "balanced" : "bright images"} ends={["dark", "bright"]}
                hint="Where shadow turns to midtone. Lower keeps more shadow." />
              <Checkbox label="Highlight raster" hint="Cells in the highlight colour, sized by brightness — textures the structure." checked={highlightRaster} onChange={setHighlightRaster} />
              <Checkbox label="Film grain" hint="Organic noise — softens digital harshness" checked={grain} onChange={setGrain} />
            </Section>
          </>
        )}

        {showResolution && (
          <Section title="Raster">
            <Slider label="Grid" min={0} max={100} step={1} value={resolution} onChange={setResolution}
              display={`${dotSpacing}px grid`} ends={["coarse", "fine"]} />
            <Segmented value={cellShape} options={CELL_SHAPES.map(({ id, label }) => ({ id, label }))} onChange={setCellShape} />
            <p className={`${labelClass} text-xco-ink-muted`}>{CELL_SHAPES.find((c) => c.id === cellShape)!.hint}</p>
          </Section>
        )}

        {images.length > 1 && (
          <Section title="Animation">
            <Button onClick={() => setAnimating((a) => !a)} pressed={animating}>
              {animating ? "❚❚ Pause" : "▶ Play"}
            </Button>
            <Slider label="Hold per frame" min={500} max={6000} step={100} value={animSpeed} onChange={setAnimSpeed}
              display={`${(animSpeed / 1000).toFixed(1)}s`} ends={["fast", "slow"]} />
          </Section>
        )}

        {treatment === "tritone" && (
          <Section title="Style prompt">
            <p className={`${labelClass} text-xco-ink-muted`}>
              Paste into ChatGPT, Midjourney, Firefly or any image generator to ask for this palette and the xCO look.
            </p>
            <Button onClick={copyPrompt} pressed={copied}>
              {copied ? "✓ Copied to clipboard" : `Copy the ${TRITONE_PRESETS[tritonePreset].label} prompt`}
            </Button>
            <ExportError error={prompt.error} />
          </Section>
        )}

        <Section title="Export">
          <Button onClick={() => handle("svg")} disabled={exporting !== null || !activeImg}>
            {exporting === "svg" ? "exporting…" : `↓ SVG${sizeLabel && ` — ${sizeLabel}`}`}
          </Button>
          <Button onClick={() => handle("png")} disabled={exporting !== null || !activeImg}>
            {exporting === "png" ? "exporting…" : `↓ PNG — ${images.length > 1 ? `frame ${activeIdx + 1}/${images.length}` : sizeLabel}`}
          </Button>
          {!activeImg && <p className={labelClass}>Upload a photo to enable export</p>}
          <ExportError error={error} />
        </Section>
      </aside>

      {/* Preview */}
      <div className="flex-1 min-w-0 space-y-4">
        {images.length === 0 ? (
          <div className="border border-xco-ink flex items-center justify-center" style={{ aspectRatio: "1200/630" }}>
            <span className={labelClass}>Upload a photo to preview</span>
          </div>
        ) : (
          <div className="relative border border-xco-ink overflow-hidden" style={{ background: groundFor(photoPalette) }}>
            {images.map((img, i) => (
              <div
                key={i}
                className="transition-opacity duration-700 ease-in-out"
                style={{ position: i === 0 ? "relative" : "absolute", top: 0, left: 0, right: 0, opacity: i === activeIdx ? 1 : 0 }}
              >
                <PreviewCanvas ref={(el) => { canvasRefs.current[i] = el; }} {...previewProps} img={img} />
              </div>
            ))}
          </div>
        )}

        {images.length > 1 && (
          <div className="max-w-xs" role="group" aria-label="Frame">
            <Segmented
              value={String(activeIdx)}
              options={images.map((_, i) => ({ id: String(i), label: String(i + 1) }))}
              onChange={(v) => { setActiveIdx(Number(v)); setAnimating(false); }}
            />
          </div>
        )}

        {dims && (
          <p className={labelClass}>
            {treatment === "tritone"
              ? `${TRITONE_PRESETS[tritonePreset].label} tritone · midpoint ${Math.round(midpoint * 100)}%`
              : `${dotSpacing}px raster grid`}
            {` · ${dims.vw}×${dims.vh}`}
            {images.length > 1 ? ` · frame ${activeIdx + 1}/${images.length}` : ""}
          </p>
        )}
      </div>
    </div>
  );
}
