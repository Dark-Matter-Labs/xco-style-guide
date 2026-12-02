"use client";

import { useCallback, useEffect, useRef } from "react";
import { drawAscii, type AsciiMode } from "@/app/(generators)/event-series/render/ascii";

// Still frames of each field, drawn by the same renderer the event cards use.
// Still on purpose: the page shows the states; the event-series generator shows them moving.

const FIELDS: { mode: AsciiMode; label: string; meaning: string }[] = [
  { mode: "collapse", label: "Collapse", meaning: "Turbulence, with up to three beacons of hope" },
  { mode: "storm", label: "Storm", meaning: "Rain-bands turning round a calm eye" },
  { mode: "lattice", label: "Lattice", meaning: "The arrival: order over a residual swirl" },
  { mode: "line", label: "Line", meaning: "Listening: jagged, then a ridge, then a swell" },
  { mode: "ripples", label: "Ripples", meaning: "Listening: rings leaving the centre" },
  { mode: "ridges", label: "Ridges", meaning: "Listening: receding ridgelines" },
];

const W = 360;
const H = 240;
const SMALL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";

/** Paints one field at one phase, sized to the canvas's CSS box, in the current register's ink. */
export function paintField(canvas: HTMLCanvasElement, mode: AsciiMode, phase: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const css = getComputedStyle(canvas);
  drawAscii(ctx, { x: 0, y: 0, w: W, h: H }, {
    mode,
    cx: W / 2,
    cy: H / 2,
    radius: H / 2,
    cell: 13, // the site's desktop cell
    color: css.getPropertyValue("--xco-ink").trim(),
    beacon: css.getPropertyValue("--xco-dusk").trim(),
    font: '"Untitled Sans", system-ui, sans-serif',
    phase,
    seed: 7,
  });
}

/** Calls draw once fonts are in, and again whenever the register (light/dark) flips the ink. */
export function useRedrawOnRegister(draw: () => void) {
  useEffect(() => {
    let cancelled = false;
    const run = () => { if (!cancelled) draw(); };
    document.fonts.ready.then(run);
    const observer = new MutationObserver(run);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-register"] });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", run);
    return () => {
      cancelled = true;
      observer.disconnect();
      scheme.removeEventListener("change", run);
    };
  }, [draw]);
}

export const FIELD_SIZE = { w: W, h: H };
/** The still every specimen shows: the frame the ASCII page and the Motion page both rest on. */
export const STILL_PHASE = 0.15;

function Field({ mode }: { mode: AsciiMode }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const draw = useCallback(() => { if (ref.current) paintField(ref.current, mode, STILL_PHASE); }, [mode]);
  useRedrawOnRegister(draw);
  return <canvas ref={ref} aria-hidden="true" className="block w-full h-auto" style={{ aspectRatio: `${W} / ${H}` }} />;
}

export function AsciiSpecimens() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
      {FIELDS.map((f) => (
        <figure key={f.mode} className="space-y-3 min-w-0">
          <Field mode={f.mode} />
          <figcaption className={SMALL}>
            <span className="block">{f.label}</span>
            <span className="block text-xco-ink-muted">{f.meaning}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
