import Link from "next/link";
import { WIP } from "@/components/WIP";
import { Decks } from "./Decks";

// Fixed pages: the summary first, because the team named it the biggest gap
// (core external assets input, Nov 2026). Then the two kinds of deck, in Decks.tsx.
// Papers join later. Every rule here is a draft until CH-23 and CH-24 are adopted.

const LABEL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";
const BODY = "font-body text-[24px] text-xco-ink leading-[26px]";
const CELL = "font-body text-[18px] leading-[24px] text-xco-ink align-top py-4 pr-6";
const ROW = { borderTop: "1px solid var(--rule)" };
const LINK = "underline underline-offset-4";

// A4 in millimetres. Margin, gutter and side column are Fibonacci; the text
// column takes the rest, which lands on the golden split (105 / 168 ≈ 0.62).
const A4 = { w: 210, h: 297 };
const MARGIN = 21;
const SIDE = 55;
const GUTTER = 8;
const TEXT_X = MARGIN + SIDE + GUTTER;
const TEXT_W = A4.w - MARGIN - TEXT_X;

const ZONES: { y: number; h: number; name: string; side: string }[] = [
  { y: 21, h: 13, name: "Logo and title of the series", side: "Masthead" },
  { y: 47, h: 47, name: "Title and the claim, in one sentence", side: "Claim" },
  { y: 107, h: 136, name: "Why now · what we do · proof so far", side: "Body" },
  { y: 248, h: 16, name: "Next step: named contact and link", side: "Next" },
  { y: 270, h: 6, name: "Owner · date · version", side: "Footer" },
];

const ORDER: { part: string; holds: string; length: string }[] = [
  { part: "Masthead", holds: "The xCO logo and, if there is one, the series the summary belongs to.", length: "One line" },
  { part: "Claim", holds: "The title, then what xCO is and why it matters, in one sentence.", length: "One sentence" },
  { part: "Why now", holds: "The risk, and the future that acting on it keeps open.", length: "A paragraph" },
  { part: "What we do", holds: "What xCO does, in plain words, before any coined term.", length: "A paragraph or a diagram" },
  { part: "Proof so far", holds: "Places, partners and numbers that can be checked.", length: "Three to five lines" },
  { part: "Next step", holds: "What the reader can do, who to contact, and where to read more.", length: "Two lines" },
  { part: "Footer", holds: "Who owns this version, when it was made, and its version.", length: "One line" },
];

const SPECS: { what: string; value: string }[] = [
  { what: "Page", value: "A4 portrait, 210 × 297 mm. One page if it can, three at most." },
  { what: "Margins", value: "21 mm on every side." },
  { what: "Columns", value: "Side column 55 mm, gutter 8 mm, text column 105 mm: the golden split of the text width." },
  { what: "Spacing", value: "Fibonacci, in millimetres: 3, 5, 8, 13, 21, 34." },
  { what: "Title", value: "Serif, 28 pt on 30 pt, tracked tight." },
  { what: "Claim", value: "Sans, 14 pt on 18 pt." },
  { what: "Body", value: "Sans, 11 pt on 15 pt. Nothing on the page is set below 8 pt." },
  { what: "Labels", value: "Sans, 8 pt, capitals, tracked wide." },
  { what: "Colour", value: "Ink on white or chalk. One ember accent, at most." },
  { what: "File", value: "PDF with live text and a title in its metadata, named xco-summary-YYYY-MM.pdf, under 2 MB." },
];

const RULES: { text: string; change?: string }[] = [
  { text: "It stands on its own. A reader who sees nothing else should know what xCO is, why it matters now, and what to do next." },
  { text: "Open with the claim. The top third of page one carries the logo, the title and one sentence: it is what a chat app shows as the preview." },
  { text: "Pair every risk with the future it protects, named as concretely as the risk.", change: "CH-21" },
  { text: "Plain words first. Explain a coined term the first time it appears, or leave it out." },
  { text: "One text column, 105 mm wide, so a phone can zoom to it. The side column holds labels, notes and epistemic tags, never running text." },
  { text: "Body at 11 pt, nothing below 8 pt. Zoomed to the text column on a phone, 11 pt reads at about 14 px." },
  { text: "One picture at most. If it has to explain, it is a diagram, drawn natively with its text as text. No generated field behind body text." },
  { text: "Light ground only. Dark full-page grounds print badly and make the file heavier." },
  { text: "End with the next step: a named person and a link, written out in full so it still works on paper." },
  { text: "One owner, and one named person signs it off before it goes out.", change: "CH-22" },
];

// Always a light page, in both site modes: the summary is never set on a dark ground (rule 08).
function PageSchematic() {
  return (
    <svg
      viewBox={`-2 -2 ${A4.w + 4} ${A4.h + 4}`}
      className="w-full max-w-[420px] md:justify-self-end h-auto"
      style={{ color: "#101F24" }}
      role="img"
      aria-label="An A4 page: 21 mm margins, a 55 mm side column for labels and a 105 mm text column, with zones from top to bottom for the masthead, the claim, the body, the next step and the footer."
    >
      <rect x={0} y={0} width={A4.w} height={A4.h} fill="#FCFAF5" stroke="currentColor" strokeWidth={0.6} />
      <rect x={MARGIN} y={MARGIN} width={A4.w - 2 * MARGIN} height={A4.h - 2 * MARGIN} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={0.4} strokeDasharray="2 2" />
      <line x1={MARGIN + SIDE} y1={MARGIN} x2={MARGIN + SIDE} y2={A4.h - MARGIN} stroke="currentColor" strokeOpacity={0.35} strokeWidth={0.4} />
      <line x1={TEXT_X} y1={MARGIN} x2={TEXT_X} y2={A4.h - MARGIN} stroke="currentColor" strokeOpacity={0.35} strokeWidth={0.4} />
      {ZONES.map((z) => (
        <g key={z.side}>
          <rect x={TEXT_X} y={z.y} width={TEXT_W} height={z.h} fill="currentColor" opacity={0.08} />
          <text x={MARGIN} y={z.y + 5} fontSize={5} fill="currentColor" className="font-ui" letterSpacing={0.4}>{z.side.toUpperCase()}</text>
          {z.h >= 13 && <text x={TEXT_X + 3} y={z.y + 8} fontSize={5.5} fill="currentColor" className="font-ui">{z.name}</text>}
        </g>
      ))}
      <text x={MARGIN} y={MARGIN - 7} fontSize={5} fill="currentColor" className="font-ui" opacity={0.8}>21 mm margin</text>
      <text x={TEXT_X} y={A4.h - MARGIN + 12} fontSize={5} fill="currentColor" className="font-ui" opacity={0.8}>text column 105 mm</text>
    </svg>
  );
}

export default function PublicationsPage() {
  return (
    <div className="doc-wrap py-12 space-y-16">
      <header className="flex items-baseline justify-between pb-6">
        <h1 className="doc-display text-xco-ink">Publications</h1>
        <WIP variant="version" />
      </header>

      <section className="max-w-2xl space-y-4">
        <p className={BODY}>
          Fixed pages: things sent as a file and read as a whole. This page covers the summary, the
          one to three pages that introduce xCO on their own, and the two kinds of deck. Papers follow.
        </p>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
          <span className="text-xco-dusk-ink">[draft]</span> Every rule here is proposed in{" "}
          <Link href="/changes" className={LINK}>CH-23</Link> and{" "}
          <Link href="/changes" className={LINK}>CH-24</Link>, and stays provisional until someone adopts it.
        </p>
        <nav aria-label="On this page" className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink flex gap-6">
          <a href="#summary" className={LINK}>The summary</a>
          <a href="#decks" className={LINK}>Decks</a>
        </nav>
      </section>

      <section id="summary" className="scroll-mt-28 space-y-10">
        <h2 className="font-display text-[36px] leading-[40px] text-xco-ink">The summary</h2>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 items-start">
          <div className="space-y-4 max-w-xl">
            <p className={BODY}>
              Many readers meet xCO through a file forwarded in a chat, opened on a phone, before
              any meeting. The summary is written for that reader: it makes the case, names the
              next step, and asks for nothing it does not explain.
            </p>
            <p className={BODY}>
              It is not a deck, and it is not the investor annex, which is sent on request.
            </p>
          </div>
          <PageSchematic />
        </div>
      </section>

      <section id="order" className="scroll-mt-28">
        <h3 className={`${LABEL} tracking-widest uppercase mb-6`}>What goes where</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr>
                {["Part", "Holds", "Length"].map((h) => (
                  <th key={h} scope="col" className={`${LABEL} text-xco-ink-muted font-normal pb-3 pr-6`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ORDER.map((o) => (
                <tr key={o.part} style={ROW}>
                  <td className={CELL}>{o.part}</td>
                  <td className={CELL}>{o.holds}</td>
                  <td className={`${CELL} text-xco-ink-muted`}>{o.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="specs" className="max-w-3xl scroll-mt-28">
        <h3 className={`${LABEL} tracking-widest uppercase mb-6`}>Summary measurements</h3>
        <dl className="space-y-4">
          {SPECS.map((s) => (
            <div key={s.what} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2 sm:gap-6">
              <dt className={LABEL}>{s.what}</dt>
              <dd className="font-body text-[20px] leading-[26px] text-xco-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="rules" className="scroll-mt-28">
        <h3 className={`${LABEL} tracking-widest uppercase mb-6`}>Summary rules</h3>
        <ul className="space-y-3 max-w-2xl">
          {RULES.map((rule, i) => (
            <li key={rule.text} className="flex items-baseline gap-4">
              <span className={`${LABEL} text-xco-dusk-ink shrink-0`}>{String(i + 1).padStart(2, "0")}</span>
              <span className={BODY}>
                {rule.text}
                {rule.change && <> <Link href="/changes" className={`${LABEL} ${LINK}`}>{rule.change}, proposed</Link></>}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <Decks />
    </div>
  );
}
