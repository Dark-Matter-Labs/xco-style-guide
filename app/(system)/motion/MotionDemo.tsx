"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/xco";
import { LOOP_SECONDS } from "@/lib/event-series/formats";
import { FIELD_SIZE, paintField, STILL_PHASE, useRedrawOnRegister } from "../ascii/AsciiSpecimens";

// The page's own rules, shown working: the field rests on its chosen still; the
// reader starts one 8-second loop, which can be stopped and ends on the frame it
// began; under reduced motion it does not move at all.

const MODE = "storm";
const SMALL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";
const BUTTON =
  "font-mono text-[0.9375rem] uppercase tracking-widest border border-xco-ink px-4 min-h-[44px] hover:bg-xco-ink hover:text-xco-paper disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-xco-ink";

function FieldCanvas({ canvasRef }: { canvasRef: React.RefObject<HTMLCanvasElement> }) {
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block w-full h-auto"
      style={{ aspectRatio: `${FIELD_SIZE.w} / ${FIELD_SIZE.h}` }}
    />
  );
}

export function MotionDemo() {
  const moving = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLCanvasElement>(null);
  const frame = useRef<number | null>(null);
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const drawRest = useCallback(() => {
    for (const c of [moving.current, still.current]) if (c) paintField(c, MODE, STILL_PHASE);
  }, []);
  useRedrawOnRegister(drawRest);

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setPlaying(false);
    setElapsed(0);
    if (moving.current) paintField(moving.current, MODE, STILL_PHASE);
  }, []);

  const play = () => {
    if (reduce || playing) return;
    setPlaying(true);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / 1000, LOOP_SECONDS);
      // One whole turn of the phase: the last frame is the first frame.
      if (moving.current) paintField(moving.current, MODE, STILL_PHASE + t / LOOP_SECONDS);
      setElapsed(Math.floor(t * 10) / 10);
      if (t < LOOP_SECONDS) frame.current = requestAnimationFrame(tick);
      else stop();
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => { if (reduce) stop(); }, [reduce, stop]);
  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl">
      <figure className="space-y-3 min-w-0">
        <FieldCanvas canvasRef={moving} />
        <figcaption className={SMALL}>
          <span className="block">Moving</span>
          <span className="block text-xco-ink-muted">
            Started by you: one {LOOP_SECONDS}-second loop that ends on the frame it began, then rests.
          </span>
        </figcaption>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className={BUTTON} onClick={playing ? stop : play} disabled={reduce}>
            {playing ? "Stop" : "Play one loop"}
          </button>
          <span className={`${SMALL} text-xco-ink-muted tabular-nums`}>
            {reduce ? "Reduced motion is on, so the field stays on its still." : `${elapsed.toFixed(1)} s of ${LOOP_SECONDS} s`}
          </span>
        </div>
      </figure>
      <figure className="space-y-3 min-w-0">
        <FieldCanvas canvasRef={still} />
        <figcaption className={SMALL}>
          <span className="block">Its chosen still</span>
          <span className="block text-xco-ink-muted">
            What reduced motion, print, PDFs and link previews show. At rest, the moving field is this frame.
          </span>
        </figcaption>
      </figure>
    </div>
  );
}
