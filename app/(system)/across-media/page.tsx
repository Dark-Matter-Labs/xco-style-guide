import Link from "next/link";
import { WIP } from "@/components/WIP";
import { BODY, CELL, LABEL, LINK, ROW, RuleList, SUBHEAD, type Rule } from "../publications/shared";

// One system across media: what holds on every surface, what changes with the
// medium, and a check to run before anything goes out. The figures in MEDIA are
// copied from the pages that own them; change them there first. Draft, CH-28.

const CONSTANTS: { what: string; holds: string; href: string }[] = [
  { what: "The logo", holds: "One wordmark, its clear space and its lockups. Never redrawn for a medium.", href: "/logo" },
  { what: "Two faces", holds: "Serif for titles and statements, sans for everything else, labels included. Mono for code only.", href: "/typography" },
  { what: "Type behaviour", holds: "Display tight and negative, labels wide and positive.", href: "/typography" },
  { what: "Colour", holds: "Field, Signal and Matter. One ember accent on a surface, at most.", href: "/colour" },
  { what: "Proportion", holds: "The golden split for columns, Fibonacci steps for spacing.", href: "/grid" },
  { what: "Pictures", holds: "Chosen by what they must do, and each one says what it is.", href: "/images" },
  { what: "Motion", holds: "Only where it answers something. Otherwise the chosen still.", href: "/motion" },
  { what: "Voice", holds: "Plain where it is acted on, marked where it is unsure.", href: "/tone" },
  { what: "Epistemic marks", holds: "The same tags for what is known and what is supposed.", href: "/components" },
];

const MEDIA: { medium: string; href: string; canvas: string; margin: string; title: string; text: string; smallest: string; ground: string; motion: string }[] = [
  { medium: "Web page", href: "/grid", canvas: "Responsive", margin: "Grid page", title: "Serif, 60–100 px", text: "Sans, 24 px", smallest: "15 px", ground: "Light or dark, the reader's choice", motion: "Answers the reader" },
  { medium: "Summary", href: "/publications#summary", canvas: "A4 portrait, 1–3 pages", margin: "21 mm", title: "Serif, 28 pt", text: "Sans, 11 pt", smallest: "8 pt", ground: "Light", motion: "None" },
  { medium: "Knowledge book", href: "/publications#decks", canvas: "1920 × 1080", margin: "89 × 55 px", title: "Serif, 56 px", text: "Sans, 28 px", smallest: "18 px", ground: "Light", motion: "None" },
  { medium: "Keynote", href: "/publications#decks", canvas: "1920 × 1080", margin: "89 × 55 px", title: "Serif, 100 px", text: "Sans, 40 px", smallest: "40 px", ground: "Light or dark", motion: "Cuts, builds, hold slides" },
  { medium: "Paper", href: "/publications#papers", canvas: "Web page; prints A4", margin: "As the summary, in print", title: "Serif", text: "Sans, 20 px; 11 pt in print", smallest: "8 pt in print", ground: "Light", motion: "None" },
  { medium: "Card", href: "/event-series", canvas: "1080², 1080 × 1350, 1080 × 1920, 1200 × 630", margin: "6.4% of the short side", title: "Set by the template", text: "Set by the template", smallest: "Set by the template", ground: "Set by the template", motion: "One 8 s loop" },
];

const CHECK: Rule[] = [
  { text: "Put it beside the website and the summary. Someone who has seen either should know it is xCO before reading a word." },
  { text: "Two faces, used for the same jobs: serif for titles and statements, sans for the rest." },
  { text: "One ember, at most. Nothing else is warm." },
  { text: "Every picture says what it is, and nothing moves that has nothing to answer." },
  { text: "It names its version and its owner, and someone named signed it off.", change: "CH-22" },
  { text: "Every risk is paired with the future it protects.", change: "CH-21" },
  { text: "Open its link on a phone, from a chat. The preview reads, and the first screen or page reads without zooming past the text column." },
  { text: "Its smallest text is at or above the smallest size its medium allows." },
];

const GAPS = [
  "Card margins are 6.4% of the short side; the summary and decks use Fibonacci margins. One rule for both is not settled.",
  "Cards set their own type sizes in each template. They are not yet written down beside the other media.",
  "The website (optionality.darkmatterlabs.org) has not been checked against this table.",
];

export default function AcrossMediaPage() {
  return (
    <div className="doc-wrap py-12 space-y-16">
      <header className="flex items-baseline justify-between pb-6">
        <h1 className="doc-display text-xco-ink">One system across media</h1>
        <WIP variant="version" />
      </header>

      <section className="max-w-2xl space-y-4">
        <p className={BODY}>
          xCO shows up as a website, a summary, two kinds of deck, papers and cards. They read as one
          thing when the same grammar holds on every surface. Scale and density change with the
          medium; the grammar does not.
        </p>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
          <span className="text-xco-dusk-ink">[draft]</span> Proposed in{" "}
          <Link href="/changes" className={LINK}>CH-28</Link>. The figures below are copied from the
          pages that own them: change them there.
        </p>
      </section>

      <section id="constants" className="scroll-mt-28">
        <h2 className={SUBHEAD}>What never changes</h2>
        <dl className="space-y-4 max-w-3xl">
          {CONSTANTS.map((c) => (
            <div key={c.what} className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2 sm:gap-6">
              <dt className={LABEL}>
                <Link href={c.href} className={LINK}>{c.what}</Link>
              </dt>
              <dd className="font-body text-[20px] leading-[26px] text-xco-ink">{c.holds}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="media" className="scroll-mt-28">
        <h2 className={SUBHEAD}>What changes with the medium</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-collapse text-left">
            <thead>
              <tr>
                {["Medium", "Canvas", "Margin", "Title", "Text", "Smallest", "Ground", "Motion"].map((h) => (
                  <th key={h} scope="col" className={`${LABEL} text-xco-ink-muted font-normal pb-3 pr-6`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MEDIA.map((m) => (
                <tr key={m.medium} style={ROW}>
                  <th scope="row" className={`${CELL} font-normal`}>
                    <Link href={m.href} className={LINK}>{m.medium}</Link>
                  </th>
                  <td className={CELL}>{m.canvas}</td>
                  <td className={CELL}>{m.margin}</td>
                  <td className={CELL}>{m.title}</td>
                  <td className={CELL}>{m.text}</td>
                  <td className={CELL}>{m.smallest}</td>
                  <td className={CELL}>{m.ground}</td>
                  <td className={CELL}>{m.motion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="check" className="scroll-mt-28">
        <h2 className={SUBHEAD}>Before it goes out</h2>
        <RuleList rules={CHECK} />
      </section>

      <section id="gaps" className="max-w-2xl pb-12 scroll-mt-28">
        <h2 className={SUBHEAD}>Not settled yet</h2>
        <ul className="space-y-3">
          {GAPS.map((g) => (
            <li key={g} className="font-body text-[20px] leading-[26px] text-xco-ink-muted">{g}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
