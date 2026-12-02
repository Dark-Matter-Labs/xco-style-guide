"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { identityScales, paletteHex, typography } from "@/lib/design-tokens";
import { Button, Checkbox, labelClass, RadioList, Section, TextField } from "@/components/generator-controls";
import { Logo } from "@/components/xco";
import { JitteredLine, OptionNode, RiskNode } from "@/lib/diagram-primitives";
import { wrap } from "@/lib/wrap";
import {
  checkSummary, emberOnRiskRule, EMPTY, fileName, isSignedOff, limits, MAX_TERMS, MOVES, PROOF, SAMPLE,
  summaryMarkdown, words, type Marker, type Summary,
} from "@/lib/summary";

// ── The page, to the measurements on Publications (CH-23) ─────────────
// A4, 21 mm margins, a 55 mm side column for labels and tags, an 8 mm
// gutter and a 105 mm text column. Title 28/30 serif, claim 14/18 sans,
// body 11/15 sans, labels 8 pt capitals. Nothing below 8 pt.

const A4 = { w: 210, h: 297, margin: 21, side: 55, gutter: 8, text: 105 };
const GRID: CSSProperties = { display: "grid", gridTemplateColumns: `${A4.side}mm ${A4.text}mm`, columnGap: `${A4.gutter}mm` };
const SP = { 3: "3mm", 5: "5mm", 8: "8mm", 13: "13mm", 21: "21mm" } as const; // Fibonacci, in mm

const INK = paletteHex.ink;
const MUTED = paletteHex.inkMuted;
const EMBER = paletteHex.dusk;
const RULE = identityScales.matter[300];
const SERIF = typography.faces.display.stack;
const SANS = typography.faces.body.stack;
const GROUND = { white: "#FFFFFF", chalk: paletteHex.paper } as const;

const STORE = "xco-summary-draft-v1";
const MARKERS: { id: Marker; label: string }[] = [
  { id: "sourced", label: "Sourced" },
  { id: "inference", label: "[inference]" },
  { id: "hypothesis", label: "[hypothesis]" },
  { id: "hunch", label: "[hunch]" },
];

const label: CSSProperties = { fontFamily: SANS, fontSize: "8pt", lineHeight: "11pt", letterSpacing: "0.1em", textTransform: "uppercase", color: MUTED };
const body: CSSProperties = { fontFamily: SANS, fontSize: "11pt", lineHeight: "15pt", color: INK, whiteSpace: "pre-line" };
const claim: CSSProperties = { fontFamily: SANS, fontSize: "14pt", lineHeight: "18pt", color: INK };

/** One part of the page: a label in the side column, the text in the text column. */
function Part({ side, children, top = SP[8], rule }: { side?: ReactNode; children: ReactNode; top?: string; rule?: string }) {
  return (
    <div style={{ ...GRID, marginTop: top, breakInside: "avoid" }}>
      <div style={{ ...label, paddingTop: rule ? `calc(${SP[3]} + 1.5pt + 2pt)` : "2pt" }}>{side}</div>
      <div style={rule ? { borderTop: `1.5pt solid ${rule}`, paddingTop: SP[3] } : undefined}>{children}</div>
    </div>
  );
}

/** The risk, the response and the future it keeps open, in the diagram grammar. */
function Diagram({ s }: { s: Summary }) {
  // 400 units across 105 mm: the nodes' 13-unit text prints at about 9.7 pt.
  const W = 400, NW = 116, NH = 58, y = 42, H = 100;
  const xs = [NW / 2 + 1, W / 2, W - NW / 2 - 1];
  const lab = (t: string) => wrap(t.trim() || "…", 14).slice(0, 2).join("\n");
  const arrow = (x1: number, x2: number, seed: number) => (
    <g>
      <JitteredLine x1={x1} y1={y} x2={x2 - 6} y2={y} amplitude={0.6} seed={seed} />
      <path d={`M ${x2 - 7} ${y - 4} L ${x2} ${y} L ${x2 - 7} ${y + 4} Z`} fill={INK} />
    </g>
  );
  const note = (x: number, t: string) => <text x={x} y={y + NH / 2 + 18} textAnchor="middle" fontSize={11} fill={MUTED} fontFamily={SANS}>{t}</text>;
  const aria = `Diagram: ${s.figureRisk || "the risk"} calls for ${s.figureResponse || "the response"}, which keeps open ${s.figureFuture || "the future"}.`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: "100%", height: "auto", display: "block", overflow: "visible" }}>
      <RiskNode cx={xs[0]} cy={y} width={NW} height={NH} label={lab(s.figureRisk)} />
      {arrow(xs[0] + NW / 2, xs[1] - NW / 2, 7)}
      <OptionNode cx={xs[1]} cy={y} width={NW} height={NH} label={lab(s.figureResponse)} />
      {arrow(xs[1] + NW / 2, xs[2] - NW / 2, 11)}
      <OptionNode cx={xs[2]} cy={y} width={NW} height={NH} label={lab(s.figureFuture)} />
      {note(xs[0], "risk")}
      {note(xs[1], "response")}
      {note(xs[2], "kept open")}
    </svg>
  );
}

function Masthead({ s, compact }: { s: Summary; compact?: boolean }) {
  return (
    <div style={{ ...GRID, alignItems: "end", paddingBottom: SP[3], borderBottom: `0.75pt solid ${INK}` }}>
      <div><Logo inline height={compact ? 12 : 16} color={INK} label="xCO" /></div>
      <div style={{ ...label, display: "flex", justifyContent: "space-between", gap: SP[5] }}>
        <span>{s.series || "Expanding Civilizational Optionality"}</span>
        {!isSignedOff(s) && <span style={{ color: INK }}>Draft</span>}
      </div>
    </div>
  );
}

function Footer({ s, page }: { s: Summary; page: number }) {
  const who = isSignedOff(s) ? `Owner ${s.owner.trim()} · signed off by ${s.signedOff.trim()}` : "Draft · not yet signed off";
  return (
    <div style={{ ...GRID, marginTop: "auto", paddingTop: SP[3], borderTop: `0.5pt solid ${RULE}` }}>
      <div style={label}>Dark Matter Labs</div>
      <div style={{ ...label, display: "flex", justifyContent: "space-between", gap: SP[5] }}>
        <span>{who} · {s.date} · {s.version}</span>
        <span>{page} / {s.pages}</span>
      </div>
    </div>
  );
}

function PageOne({ s }: { s: Summary }) {
  const moves = s.moves.filter((m) => m.title.trim() || m.text.trim());
  const proof = s.proof.filter((p) => p.claim.trim());
  return (
    <>
      {/* Claim: the top third, what a chat preview shows. */}
      <div style={{ ...GRID, marginTop: SP[8] }}>
        <div />
        <div>
          <h1 style={{ fontFamily: SERIF, fontSize: "28pt", lineHeight: "30pt", letterSpacing: "-0.03em", color: INK, textWrap: "balance" }}>{s.title || "Title"}</h1>
          <p style={{ ...claim, marginTop: SP[5] }}>{s.claim}</p>
        </div>
      </div>

      <Part side="The risk" top={SP[8]} rule={emberOnRiskRule(s) ? EMBER : INK}><p style={body}>{s.risk}</p></Part>
      <Part side="The future it protects" top={SP[5]} rule={INK}><p style={body}>{s.future}</p></Part>

      {(moves.length > 0 || s.figure) && (
        <Part side="What we do" rule={INK}>
          {moves.length > 0 && (
            <ol>
              {moves.map((m, i) => (
                <li key={i} style={{ marginTop: i ? SP[3] : 0 }}>
                  <p style={{ ...body, fontFamily: SERIF }}>{m.title}</p>
                  <p style={body}>{m.text}</p>
                </li>
              ))}
            </ol>
          )}
          {s.figure && <div style={{ marginTop: moves.length ? SP[5] : 0 }}><Diagram s={s} /></div>}
        </Part>
      )}

      {proof.map((p, i) => (
        <div key={i} style={{ ...GRID, marginTop: i ? SP[3] : SP[8], breakInside: "avoid" }}>
          <div style={{ ...label, paddingTop: i === 0 ? `calc(${SP[3]} + 1.5pt + 2pt)` : "2pt" }}>
            {i === 0 && <span style={{ display: "block" }}>Proof so far</span>}
            {p.marker !== "sourced" && <span style={{ display: "block", color: INK }}>[{p.marker}]</span>}
          </div>
          <div style={i === 0 ? { borderTop: `1.5pt solid ${INK}`, paddingTop: SP[3] } : undefined}>
            <p style={body}>{p.claim}</p>
            {p.marker === "sourced" && <p style={{ ...label, textTransform: "none", letterSpacing: 0, overflowWrap: "anywhere" }}>{p.source.trim() || "Source needed"}</p>}
          </div>
        </div>
      ))}

      <Part side="Next step" rule={INK}>
        <p style={body}>{s.nextStep}</p>
        <p style={{ ...body, marginTop: SP[3], overflowWrap: "anywhere" }}>{[s.contact.trim(), s.link.trim()].filter(Boolean).join(" · ")}</p>
      </Part>
    </>
  );
}

function PageTwo({ s }: { s: Summary }) {
  const terms = s.terms.filter((t) => t.term.trim());
  return (
    <>
      <div style={{ ...GRID, marginTop: SP[13] }}>
        <div />
        <h2 style={{ fontFamily: SERIF, fontSize: "28pt", lineHeight: "30pt", letterSpacing: "-0.03em", color: INK }}>The working</h2>
      </div>
      {s.unknowns.trim() && <Part side="What we do not know yet" top={SP[13]} rule={INK}><p style={body}>{s.unknowns}</p></Part>}
      {terms.map((t, i) => (
        <Part key={i} side={i === 0 ? "Terms" : undefined} top={i ? SP[3] : SP[8]} rule={i === 0 ? INK : undefined}>
          <p style={body}><span style={{ fontFamily: SERIF }}>{t.term}.</span> {t.plain}</p>
        </Part>
      ))}
    </>
  );
}

function PageThree({ s }: { s: Summary }) {
  return (
    <>
      <div style={{ ...GRID, marginTop: SP[13] }}>
        <div />
        <h2 style={{ fontFamily: SERIF, fontSize: "28pt", lineHeight: "30pt", letterSpacing: "-0.03em", color: INK }}>Sources and about</h2>
      </div>
      {s.sources.trim() && <Part side="Sources" top={SP[13]} rule={INK}><p style={{ ...body, overflowWrap: "anywhere" }}>{s.sources}</p></Part>}
      {s.about.trim() && <Part side="About" rule={INK}><p style={body}>{s.about}</p></Part>}
    </>
  );
}

const PAGES = [PageOne, PageTwo, PageThree];

/** One A4 sheet. It reports how far its content runs over, in mm. */
function Sheet({ s, n, onOver }: { s: Summary; n: number; onOver: (n: number, mm: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const Page = PAGES[n];
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const pxPerMm = el.clientHeight / (A4.h - 2 * A4.margin);
    onOver(n, Math.max(0, Math.ceil((el.scrollHeight - el.clientHeight) / pxPerMm)));
  });
  return (
    <div className="summary-sheet" style={{ width: `${A4.w}mm`, height: `${A4.h}mm`, padding: `${A4.margin}mm`, background: GROUND[s.ground], color: INK, boxSizing: "border-box" }}>
      <div ref={box} style={{ height: "100%", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <Masthead s={s} compact={n > 0} />
        <Page s={s} />
        <Footer s={s} page={n + 1} />
      </div>
    </div>
  );
}

/** Scales the A4 sheets to the width available, so a phone sees the whole page. Print resets it. */
function Fit({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number | undefined>();
  useEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const k = i.offsetWidth ? Math.min(1, o.clientWidth / i.offsetWidth) : 1;
      setScale(k);
      setHeight(i.offsetHeight * k);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="summary-fit" style={{ height, overflow: "hidden" }}>
      <div ref={inner} className="summary-scale" style={{ width: `${A4.w}mm`, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}

const PRINT_CSS = `@media print {
  @page { size: ${A4.w}mm ${A4.h}mm; margin: 0; }
  html, body { background: #fff !important; }
  .doc-nav, .doc-grain, .doc-progress, .skip-link, .summary-chrome { display: none !important; }
  main#main { padding: 0 !important; margin: 0 !important; width: auto !important; max-width: none !important; }
  .summary-fit { height: auto !important; overflow: visible !important; }
  .summary-scale { transform: none !important; }
  .summary-sheets > * { box-shadow: none !important; margin: 0 !important; }
  .summary-sheet { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  .summary-sheets > * + * { break-before: page; }
}`;

// ── The form ─────────────────────────────────────────────────────────

function Budget({ text, limit }: { text: string; limit: number }) {
  const n = words(text);
  return <p className={`${labelClass} ${n > limit ? "text-xco-dusk-ink" : "text-xco-ink-muted"}`}>{n} of {limit} words</p>;
}

function load(): Summary | null {
  try {
    const raw = window.localStorage.getItem(STORE);
    if (raw) return { ...SAMPLE, ...JSON.parse(raw) };
  } catch { /* a private window or blocked storage: start from the sample */ }
  return null;
}

type ListKey = "moves" | "proof" | "terms";

export function SummaryGenerator() {
  const [s, setS] = useState<Summary>(SAMPLE);
  const [over, setOver] = useState<number[]>([0, 0, 0]);
  const [copied, setCopied] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    const saved = load();
    if (saved) setS(saved);
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try { window.localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* not fatal */ }
  }, [s]);

  const set = <K extends keyof Summary>(k: K) => (v: Summary[K]) => setS((p) => ({ ...p, [k]: v }));
  const setIn = <K extends ListKey>(k: K, i: number, patch: Partial<Summary[K][number]>) =>
    setS((p) => ({ ...p, [k]: (p[k] as Summary[K][number][]).map((x, j) => (j === i ? { ...x, ...patch } : x)) }));
  const add = <K extends ListKey>(k: K, blank: Summary[K][number]) => setS((p) => ({ ...p, [k]: [...p[k], blank] }));
  const remove = (k: ListKey, i: number) => setS((p) => ({ ...p, [k]: (p[k] as unknown[]).filter((_, j) => j !== i) }));

  const findings = useMemo(() => checkSummary(s), [s]);
  const rules = findings.filter((f) => f.level === "rule");
  const onOver = (n: number, mm: number) => setOver((p) => (p[n] === mm ? p : p.map((v, j) => (j === n ? mm : v))));
  const overflowing = over.slice(0, s.pages).map((mm, i) => ({ page: i + 1, mm })).filter((o) => o.mm > 0);

  const print = () => {
    // The browser names the PDF after the page title: xco-summary-YYYY-MM.
    const before = document.title;
    document.title = fileName();
    const restore = () => { document.title = before; window.removeEventListener("afterprint", restore); };
    window.addEventListener("afterprint", restore);
    window.print();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summaryMarkdown(s));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard refused: nothing changes */ }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      <style dangerouslySetInnerHTML={{ __html: PRINT_CSS }} />

      <aside className="summary-chrome w-full lg:w-96 shrink-0 space-y-6">
        <Section title="Pages">
          <RadioList name="pages" value={String(s.pages) as "1" | "2" | "3"} onChange={(v) => set("pages")(Number(v) as 1 | 2 | 3)} options={[
            { id: "1", label: "One page", hint: "Claim, why now, what we do, proof so far, next step." },
            { id: "2", label: "Two pages", hint: "Adds what we do not know yet, and terms in plain words." },
            { id: "3", label: "Three pages", hint: "Adds sources and about." },
          ]} />
        </Section>

        <Section title="Claim">
          <TextField label="Series, if any" value={s.series} onChange={set("series")} hint="Shown in the masthead beside the logo." />
          <TextField label="Title" value={s.title} onChange={set("title")} multiline rows={2} />
          <Budget text={s.title} limit={limits.title} />
          <TextField label="Claim" value={s.claim} onChange={set("claim")} multiline rows={3} hint="What xCO is and why it matters, in one sentence." />
          <Budget text={s.claim} limit={limits.claim} />
        </Section>

        <Section title="Why now">
          <TextField label="The risk" value={s.risk} onChange={set("risk")} multiline rows={4} />
          <Budget text={s.risk} limit={limits.risk} />
          <TextField label="The future it protects" value={s.future} onChange={set("future")} multiline rows={4} hint="As concrete as the risk (CH-21, proposed)." />
          <Budget text={s.future} limit={limits.future} />
        </Section>

        <Section title="What we do">
          {s.moves.map((m, i) => (
            <div key={i} className="space-y-2 pb-3">
              <TextField label={`Move ${i + 1}: title`} value={m.title} onChange={(v) => setIn("moves", i, { title: v })} />
              <TextField label={`Move ${i + 1}: one sentence`} value={m.text} onChange={(v) => setIn("moves", i, { text: v })} multiline rows={2} />
              <Button onClick={() => remove("moves", i)}>Remove move {i + 1}</Button>
            </div>
          ))}
          {s.moves.length < MOVES.max && <Button onClick={() => add("moves", { title: "", text: "" })}>Add a move</Button>}
          <Checkbox label="Draw the diagram" checked={s.figure} onChange={set("figure")} hint="One picture at most. The diagram's risk node then carries the page's one ember accent." />
          {s.figure && (
            <>
              <TextField label="Diagram: risk" value={s.figureRisk} onChange={set("figureRisk")} />
              <TextField label="Diagram: response" value={s.figureResponse} onChange={set("figureResponse")} />
              <TextField label="Diagram: future kept open" value={s.figureFuture} onChange={set("figureFuture")} hint={`${limits.figureLabel} words or fewer for each.`} />
            </>
          )}
        </Section>

        <Section title="Proof so far">
          {s.proof.map((p, i) => (
            <div key={i} className="space-y-2 pb-3">
              <TextField label={`Proof ${i + 1}`} value={p.claim} onChange={(v) => setIn("proof", i, { claim: v })} multiline rows={2} />
              <label className="block space-y-1">
                <span className={`${labelClass} uppercase tracking-wider`}>Proof {i + 1}: how sure</span>
                <select value={p.marker} onChange={(e) => setIn("proof", i, { marker: e.target.value as Marker })} className={`w-full min-h-11 bg-transparent border border-xco-ink px-2 ${labelClass}`}>
                  {MARKERS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
                </select>
              </label>
              {p.marker === "sourced" && <TextField label={`Proof ${i + 1}: source, in full`} value={p.source} onChange={(v) => setIn("proof", i, { source: v })} />}
              <Button onClick={() => remove("proof", i)}>Remove proof {i + 1}</Button>
            </div>
          ))}
          {s.proof.length < PROOF.max && <Button onClick={() => add("proof", { claim: "", marker: "sourced", source: "" })}>Add a line of proof</Button>}
        </Section>

        <Section title="Next step">
          <TextField label="What the reader can do" value={s.nextStep} onChange={set("nextStep")} multiline rows={3} />
          <TextField label="Contact: a named person" value={s.contact} onChange={set("contact")} />
          <TextField label="Link, in full" value={s.link} onChange={set("link")} />
        </Section>

        {s.pages >= 2 && (
          <Section title="Page two: the working">
            <TextField label="What we do not know yet" value={s.unknowns} onChange={set("unknowns")} multiline rows={4} />
            {s.terms.map((t, i) => (
              <div key={i} className="space-y-2 pb-3">
                <TextField label={`Term ${i + 1}`} value={t.term} onChange={(v) => setIn("terms", i, { term: v })} />
                <TextField label={`Term ${i + 1}: in plain words`} value={t.plain} onChange={(v) => setIn("terms", i, { plain: v })} multiline rows={2} />
                <Button onClick={() => remove("terms", i)}>Remove term {i + 1}</Button>
              </div>
            ))}
            {s.terms.length < MAX_TERMS && <Button onClick={() => add("terms", { term: "", plain: "" })}>Add a term</Button>}
          </Section>
        )}

        {s.pages >= 3 && (
          <Section title="Page three: sources and about">
            <TextField label="Sources, one per line" value={s.sources} onChange={set("sources")} multiline rows={4} />
            <TextField label="About" value={s.about} onChange={set("about")} multiline rows={3} />
          </Section>
        )}

        <Section title="Footer">
          <TextField label="Owner" value={s.owner} onChange={set("owner")} hint="One person who keeps this summary (CH-22, proposed)." />
          <TextField label="Signed off by" value={s.signedOff} onChange={set("signedOff")} hint="Until both are filled in, every page says draft." />
          <TextField label="Date" value={s.date} onChange={set("date")} />
          <TextField label="Version" value={s.version} onChange={set("version")} />
        </Section>

        <Section title="Export">
          <RadioList name="ground" value={s.ground} onChange={set("ground")} options={[
            { id: "white", label: "White ground", hint: "For print." },
            { id: "chalk", label: "Chalk ground", hint: "For a PDF read on screen." },
          ]} />
          <Button onClick={print}>Save as PDF, or print</Button>
          <Button onClick={copy}>{copied ? "Copied" : "Copy as Markdown"}</Button>
          <p className={`${labelClass} text-xco-ink-muted`}>
            In the print dialog choose Save as PDF, A4, margins none, and turn on background graphics. The file is named xco-summary-YYYY-MM.pdf, for this month.
            Your draft stays in this browser only.
          </p>
          <Button onClick={() => setS(SAMPLE)}>Start again from the sample</Button>
          <Button onClick={() => setS(EMPTY)}>Clear every field</Button>
        </Section>
      </aside>

      <div className="flex-1 w-full min-w-0 space-y-6">
        <div className="summary-chrome space-y-2" aria-live="polite">
          {overflowing.map((o) => (
            <p key={o.page} className={`${labelClass} text-xco-dusk-ink`}>
              Page {o.page} runs over by about {o.mm} mm. Cut words, or {o.page < 3 ? "add a page and move a part to it" : "cut a part"}.
            </p>
          ))}
          <details open>
            <summary className={`${labelClass} cursor-pointer`}>Checks: {rules.length} to fix, {findings.length - rules.length} to consider</summary>
            <ul className="mt-2 space-y-1">
              {findings.map((f, i) => (
                <li key={i} className={labelClass}>
                  <span className={f.level === "rule" ? "text-xco-dusk-ink" : "text-xco-ink-muted"}>{f.level === "rule" ? "Fix" : "Consider"}</span> · {f.field}: {f.message}
                </li>
              ))}
            </ul>
          </details>
        </div>

        <Fit>
          <div className="summary-sheets space-y-6">
            {Array.from({ length: s.pages }, (_, n) => (
              <div key={n} className="shadow-md"><Sheet s={s} n={n} onOver={onOver} /></div>
            ))}
          </div>
        </Fit>
      </div>
    </div>
  );
}
