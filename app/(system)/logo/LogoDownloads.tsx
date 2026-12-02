"use client";

import { useState } from "react";
import { logoVariants, type LogoVariant } from "@/lib/logo";
import { buildLockupSvg, lockupRatio, lockups, type Lockup } from "@/lib/logo-lockups";
import { Logo } from "@/components/xco/Logo";

const PNG_SIZES = [512, 1024, 2048] as const;

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const LOCKUPS = lockups.filter((l) => l.download);

function fileStem(variant: LogoVariant, lockup: Lockup) {
  return `xco-logo-${variant}${LOCKUPS.find((l) => l.id === lockup)!.suffix}`;
}

export function LogoDownloads() {
  const [variant, setVariant] = useState<LogoVariant>("light");
  const [lockup, setLockup] = useState<Lockup>("mark");
  const [withBackground, setWithBackground] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const svg = buildLockupSvg({ lockup, variant, withBackground });
  const active = logoVariants.find((v) => v.id === variant)!;

  const downloadSvg = () => {
    setError(null);
    downloadBlob(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      `${fileStem(variant, lockup)}.svg`,
    );
  };

  const downloadPng = async (size: number) => {
    setError(null);
    setBusy(`png-${size}`);
    try {
      const ratio = lockupRatio(lockup);
      const res = await fetch("/api/export/png", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ svg, width: size, height: Math.round(size / ratio) }),
      });
      if (!res.ok) throw new Error(`Export failed (${res.status})`);
      downloadBlob(await res.blob(), `${fileStem(variant, lockup)}-${size}.png`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "PNG export failed. Try the SVG instead.");
    } finally {
      setBusy(null);
    }
  };

  const copySvg = async () => {
    setError(null);
    try {
      await navigator.clipboard.writeText(svg);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Clipboard blocked by the browser. Use the SVG download instead.");
    }
  };

  const btn =
    "font-mono text-[0.9375rem] leading-[1.6] border border-xco-ink px-4 py-2 text-xco-ink hover:bg-xco-ink hover:text-xco-paper transition-colors disabled:opacity-30 disabled:cursor-not-allowed";

  return (
    <div className="space-y-8">
      {/* One thumbnail per downloadable lockup, in the chosen variant. Pick one, then take the file. */}
      <div role="radiogroup" aria-label="Lockup" className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {LOCKUPS.map((l) => {
          const on = lockup === l.id;
          return (
            <button
              key={l.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setLockup(l.id)}
              className="text-left space-y-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <span
                className="flex items-center justify-center p-3 aspect-[3/2]"
                style={{
                  background: active.bg,
                  outline: on ? "2px solid var(--xco-ink)" : "1px solid var(--border-default)",
                  outlineOffset: on ? 2 : 0,
                }}
              >
                <Logo variant={variant} lockup={l.id} height={80} className="max-w-full h-auto" />
              </span>
              <span className="block font-mono text-[0.75rem] leading-[1.4] text-xco-ink">{l.label}</span>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <fieldset className="space-y-3">
          <legend className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink uppercase tracking-widest mb-3">
            Variant
          </legend>
          {logoVariants.map((v) => (
            <label key={v.id} className="flex items-start gap-3 cursor-pointer">
              <input
                type="radio"
                name="logo-variant"
                checked={variant === v.id}
                onChange={() => setVariant(v.id)}
                className="mt-1.5 accent-xco-ink"
              />
              <span className="space-y-0.5">
                <span className="block font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                  {v.label}
                </span>
                <span className="block font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted">
                  {v.usage}
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink uppercase tracking-widest mb-3">
            File
          </legend>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={withBackground}
              onChange={(e) => setWithBackground(e.target.checked)}
              className="mt-1.5 accent-xco-ink"
            />
            <span className="space-y-0.5">
              <span className="block font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                Painted background
              </span>
              <span className="block font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted">
                Off by default — logo files should ship transparent.
              </span>
            </span>
          </label>
        </fieldset>
      </div>

      {/* Downloads */}
      <div className="space-y-4 pt-2">
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink uppercase tracking-widest">
          Download
        </p>
        <div className="flex flex-wrap gap-3">
          <button onClick={downloadSvg} className={btn}>
            SVG (vector)
          </button>
          {PNG_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => downloadPng(size)}
              disabled={busy !== null}
              className={btn}
            >
              {busy === `png-${size}` ? "rendering…" : `PNG ${size}px`}
            </button>
          ))}
          <button onClick={copySvg} className={btn}>
            {copied ? "copied ✓" : "Copy SVG code"}
          </button>
        </div>
        {error && (
          <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-dusk-ink">
            {error}
          </p>
        )}
        <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted max-w-2xl">
          SVG is the master. The letterforms are geometry, so the file renders identically
          with no fonts installed. PNG is rasterised server-side at the size you pick — use
          it only where SVG is not accepted.
        </p>
      </div>

      {/* Source */}
      <details className="pt-2">
        <summary className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink cursor-pointer hover:text-xco-dusk-ink transition-colors">
          View SVG source
        </summary>
        <pre
          tabIndex={0}
          aria-label="SVG source"
          className="mt-4 p-4 overflow-x-auto font-code text-[0.75rem] leading-[1.5] text-xco-ink-muted"
          style={{ background: "var(--xco-paper-quiet)" }}
        >
          {svg}
        </pre>
      </details>
    </div>
  );
}
