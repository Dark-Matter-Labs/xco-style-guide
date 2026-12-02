import Link from "next/link";
import { BODY, CELL, LABEL, LINK, ROW, RuleList, SpecList, SUBHEAD, type Rule } from "./shared";

// Two kinds of deck, because a deck is either read alone or spoken over, and
// the two fail in opposite ways. Draft rules, proposed in CH-24.


// The 16:9 canvas in px. Margins match the core deck (CH-34); the page number
// sits in the bottom margin, FOOT px from the edge. The gutter is Fibonacci and
// the text column is the golden split of the width inside the margins
// (1107 / 1792 ≈ 0.618).
const SLIDE = { w: 1920, h: 1080 };
const MX = 64;
const MY = 64;
const FOOT = 24;
const GUTTER = 34;
const TEXT_W = 1107;
const SIDE_X = MX + TEXT_W + GUTTER;
const SIDE_W = SLIDE.w - MX - SIDE_X;

type Zone = { x: number; y: number; w: number; h: number; name: string };

const BOOK: Zone[] = [
  { x: MX, y: MY, w: SLIDE.w - 2 * MX, h: 110, name: "Title: the slide's point, as a sentence" },
  { x: MX, y: 200, w: TEXT_W, h: 760, name: "Argument, diagram or table" },
  { x: SIDE_X, y: 200, w: SIDE_W, h: 760, name: "Sources and notes" },
  { x: MX, y: SLIDE.h - FOOT - 35, w: SLIDE.w - 2 * MX, h: 35, name: "" },
];

const KEYNOTE: Zone[] = [
  { x: MX, y: 380, w: TEXT_W, h: 260, name: "One statement, 15 words at most" },
  { x: MX, y: SLIDE.h - FOOT - 35, w: 160, h: 35, name: "" },
];

function SlideSchematic({ zones, dark, label }: { zones: Zone[]; dark?: boolean; label: string }) {
  // Fixed colours, not site tokens: each drawing shows the slide's own ground.
  const ink = dark ? "#F6F1E5" : "#101F24";
  return (
    <svg viewBox={`-4 -4 ${SLIDE.w + 8} ${SLIDE.h + 8}`} className="w-full h-auto" role="img" aria-label={label}>
      <rect x={0} y={0} width={SLIDE.w} height={SLIDE.h} fill={dark ? "#101F2D" : "#FCFAF5"} stroke="#101F24" strokeWidth={3} />
      <rect x={MX} y={MY} width={SLIDE.w - 2 * MX} height={SLIDE.h - 2 * MY} fill="none" stroke={ink} strokeOpacity={0.35} strokeWidth={2} strokeDasharray="10 10" />
      {zones.map((z) => (
        <g key={`${z.x}-${z.y}`}>
          <rect x={z.x} y={z.y} width={z.w} height={z.h} fill={ink} opacity={0.1} />
          {z.name && <text x={z.x + 16} y={z.y + 56} fontSize={44} fill={ink} className="font-ui">{z.name}</text>}
        </g>
      ))}
    </svg>
  );
}

const COMPARE: { aspect: string; book: string; keynote: string }[] = [
  { aspect: "Its job", book: "Makes the whole argument to a reader on their own.", keynote: "Carries a talk. The speaker makes the argument." },
  { aspect: "How it is read", book: "On a laptop or a phone, at the reader's pace, often forwarded.", keynote: "Projected, once, at the speaker's pace, from the back of a room." },
  { aspect: "Length", book: "As long as the argument needs, in sections.", keynote: "About one slide a minute, at most." },
  { aspect: "Words per slide", book: "Up to about 120.", keynote: "15 at most, and never a bullet list." },
  { aspect: "Title", book: "A sentence that states the slide's point. Serif, 56 px.", keynote: "The slide is the statement. Serif, 100 px, tracked tight." },
  { aspect: "Text", book: "Sans, 28 px. Nothing below 18 px.", keynote: "Sans, 40 px, for one supporting line. Nothing the room must read below 40 px." },
  { aspect: "Columns", book: "Text column 1107 px, side column 651 px for sources and notes.", keynote: "One column on the left. The rest of the slide stays empty." },
  { aspect: "Pictures", book: "Diagrams and tables in full detail. One leads per slide.", keynote: "One picture or one simplified diagram. A generated field may fill the slide as ground." },
  { aspect: "Ground", book: "Light.", keynote: "Light or dark. Dark suits a dark room." },
  { aspect: "Sources", book: "On the slide, beside the claim.", keynote: "In the speaker notes, and in what is sent afterwards." },
  { aspect: "Finding your place", book: "Contents, section dividers, and the section and page in every footer.", keynote: "Slide number only." },
  { aspect: "Logo", book: "Cover and back cover, and small in the footer.", keynote: "Cover and close only." },
  { aspect: "Motion", book: "None.", keynote: "Cut between slides. Build a slide only to reveal it in the order you speak. A field may move behind a hold slide." },
  { aspect: "Sent afterwards", book: "Itself, as a PDF.", keynote: "The knowledge book or the summary. Never its own slides." },
];

const SHARED: { what: string; value: string }[] = [
  { what: "Canvas", value: "16:9, 1920 × 1080 px." },
  { what: "Margins", value: "64 px on every side. The page number sits in the bottom margin, 24 px from the edge, aligned to the right margin." },
  { what: "Gutter", value: "34 px." },
  { what: "Faces", value: "Serif for titles and statements, sans for everything else." },
  { what: "Colour", value: "One ember accent per slide, at most." },
];

const RULES: Rule[] = [
  { text: "Decide first which deck you are making. A deck is read alone or spoken over, never both: a keynote sent as a PDF says too little, and a knowledge book on stage says too much." },
  { text: "Both come from one master: the same canvas, margins, type and colour. A version for one audience swaps sections, not styles." },
  { text: "In a knowledge book, every title is a sentence that states the slide's point. Read only the titles and the argument still holds." },
  { text: "In a keynote, one idea per slide. What you say goes in the speaker notes, not on the slide." },
  { text: "In a knowledge book, every claim carries its source on the slide, beside it." },
  { text: "Pair every risk with the future it protects.", change: "CH-21" },
  { text: "One picture leads per slide. Choose it as the Images page says." },
  { text: "A keynote is never sent on its own. After the talk, send the knowledge book or the summary." },
];

export function Decks() {
  return (
    <section id="decks" className="scroll-mt-28 space-y-16 pt-16" style={ROW}>
      <div className="space-y-6 max-w-2xl">
        <h2 className="font-display text-[36px] leading-[40px] text-xco-ink">Decks</h2>
        <p className={BODY}>
          xCO makes two kinds of deck. A knowledge book is read alone: it holds the whole argument,
          with its sources, and can run long. A keynote is spoken over on stage: it holds one idea
          per slide and leaves the argument to the speaker.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <figure className="space-y-3">
          <SlideSchematic
            zones={BOOK}
            label="A knowledge book slide: a sentence title across the top, a text column on the left, a side column for sources and notes on the right, and a footer."
          />
          <figcaption className={LABEL}>Knowledge book: read alone</figcaption>
        </figure>
        <figure className="space-y-3">
          <SlideSchematic
            zones={KEYNOTE}
            dark
            label="A keynote slide on a dark ground: one statement on the left, a slide number at the foot, and nothing else."
          />
          <figcaption className={LABEL}>Keynote: spoken over</figcaption>
        </figure>
      </div>

      <div>
        <h3 className={SUBHEAD}>Two kinds, side by side</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr>
                <th scope="col" className="pb-3 pr-6"><span className="sr-only">Aspect</span></th>
                {["Knowledge book", "Keynote"].map((h) => (
                  <th key={h} scope="col" className={`${LABEL} text-xco-ink-muted font-normal pb-3 pr-6`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((c) => (
                <tr key={c.aspect} style={ROW}>
                  <th scope="row" className={`${CELL} font-normal text-xco-ink-muted`}>{c.aspect}</th>
                  <td className={CELL}>{c.book}</td>
                  <td className={CELL}>{c.keynote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="max-w-3xl">
        <h3 className={SUBHEAD}>Shared measurements</h3>
        <SpecList specs={SHARED} />
      </div>

      <div className="pb-12">
        <h3 className={SUBHEAD}>Deck rules</h3>
        <RuleList rules={RULES} />
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink-muted mt-8 max-w-2xl">
          When a generated field may move behind a slide, and when it stays still:{" "}
          <Link href="/motion" className={LINK}>Motion</Link>.
        </p>
      </div>
    </section>
  );
}
