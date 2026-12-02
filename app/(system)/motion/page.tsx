import Link from "next/link";
import { WIP } from "@/components/WIP";
import { UseWhen } from "@/components/doc";
import { MotionDemo } from "./MotionDemo";

// Generative motion: when a generated field moves, and when it stays still.
// Gathers what the ASCII page, the x's rules, the motion accessibility rule and
// the deck rules already said, and fills the gaps. Draft, proposed in CH-27.
// Interface transitions (hover, reveal) are motion tokens on Components; the
// moving x has its own rules under Logo.

const LABEL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";
const BODY = "font-body text-[24px] text-xco-ink leading-[26px]";
const CELL = "font-body text-[18px] leading-[24px] text-xco-ink align-top py-4 pr-6";
const ROW = { borderTop: "1px solid var(--rule)" };
const LINK = "underline underline-offset-4";

const SURFACES: { surface: string; motion: string; answers: string }[] = [
  { surface: "Web page, behind text", motion: "Follows scroll or the pointer, and stops when the reader stops. Settles before text arrives over it.", answers: "The reader" },
  { surface: "Web page, no text over it", motion: "Plays once on arrival for five seconds at most, then rests. Longer only with a pause control.", answers: "The reader arriving" },
  { surface: "Card in a social feed", motion: "One seamless loop, 8 seconds at 30 fps, with a still PNG alongside.", answers: "A feed that moves anyway" },
  { surface: "Keynote", motion: "Only behind a hold slide (a title, a section break, a pause), started by the speaker. Otherwise cuts and builds.", answers: "The speaker" },
  { surface: "Diagram", motion: "No generative motion. A build may reveal it in reading order.", answers: "The order of reading" },
  { surface: "Summary, knowledge book, paper", motion: "None. Use the field's chosen still.", answers: "Nothing: the page is fixed" },
  { surface: "Email and chat messages", motion: "None. Inboxes and chat apps play animation with no way to pause it.", answers: "Nothing" },
];

const SPECS: { what: string; value: string }[] = [
  { what: "Unprompted", value: "Five seconds at most, then rest. Anything longer has a pause control." },
  { what: "Loop", value: "8 seconds at 30 fps. The last frame meets the first." },
  { what: "Speed", value: "Slow enough to read over: no part of the field crosses the screen in under two seconds." },
  { what: "Flashing", value: "Never more than three flashes a second, anywhere." },
  { what: "Still", value: "Every moving field has a chosen still: the frame that reads best, not the first one." },
  { what: "Reduced motion", value: "The chosen still, in place. Nothing travels." },
  { what: "Colour", value: "Motion does not add colour. The one accent stays where it is." },
  { what: "Entering and leaving", value: "Fade in and out over 400 ms on the default easing (--t-slow, --ease)." },
];

const RULES = [
  "Motion answers something: the reader, the speaker, or a feed that moves anyway. If nothing is being answered, use a still.",
  "Every moving field has a chosen still. It is what reduced motion, print, PDFs and link previews show.",
  "One thing moves at a time. A field and the x never move together; nor do two fields.",
  "Nothing moves under text while it is being read. A field settles before text arrives, or moves only where text is not.",
  "Motion never carries meaning that the still does not. A reader who sees only the still misses nothing.",
  "Nothing starts by itself and runs longer than five seconds without a way to pause it.",
  "A loop ends where it began, so it has no visible seam.",
  "Diagrams do not move generatively, and their values change only when the data does.",
  "Fixed media do not move: the summary, the knowledge book and the paper use the still.",
  "Never use motion to fill an empty space or to make something look alive.",
];

export default function MotionPage() {
  return (
    <div className="doc-wrap py-12 space-y-16">
      <header className="flex items-baseline justify-between pb-6">
        <h1 className="doc-display text-xco-ink">Motion</h1>
        <WIP variant="version" />
      </header>

      <section className="max-w-2xl space-y-4">
        <p className={BODY}>
          xCO&apos;s generated fields can move: ASCII fields, grown lines, chaotic systems. Motion
          draws the eye before anything is read, so it is spent only where it answers something.
          Everywhere else a field is a still, chosen on purpose.
        </p>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
          <span className="text-xco-dusk-ink">[draft]</span> Proposed in{" "}
          <Link href="/changes" className={LINK}>CH-27</Link>. Interface transitions use the motion
          tokens on <Link href="/components" className={LINK}>Components</Link>; the moving x has its
          own rules on <Link href="/logo/x" className={LINK}>the x</Link>.
        </p>
      </section>

      <UseWhen
        useFor={["A field that follows scroll or the pointer on the web", "A looping card for a social feed", "A keynote hold slide, started by the speaker"]}
        notFor={["Fixed pages: summaries, knowledge books, papers", "Diagrams and data", "Filling space, or making something look alive"]}
        instruments={[{ href: "/event-series", label: "Event Series — looping cards" }, { href: "/growth", label: "Growth" }, { href: "/chaos", label: "Chaos" }]}
      />

      <section id="demo" className="scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-6`}>A field and its still</h2>
        <MotionDemo />
      </section>

      <section id="surfaces" className="scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-6`}>Surface by surface</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr>
                {["Surface", "Motion", "It answers"].map((h) => (
                  <th key={h} scope="col" className={`${LABEL} text-xco-ink-muted font-normal pb-3 pr-6`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SURFACES.map((s) => (
                <tr key={s.surface} style={ROW}>
                  <th scope="row" className={`${CELL} font-normal`}>{s.surface}</th>
                  <td className={CELL}>{s.motion}</td>
                  <td className={`${CELL} text-xco-ink-muted`}>{s.answers}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="measurements" className="max-w-3xl scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-6`}>Measurements</h2>
        <dl className="space-y-4">
          {SPECS.map((s) => (
            <div key={s.what} className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2 sm:gap-6">
              <dt className={LABEL}>{s.what}</dt>
              <dd className="font-body text-[20px] leading-[26px] text-xco-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="rules" className="pb-12 scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-6`}>Rules</h2>
        <ul className="space-y-3 max-w-2xl">
          {RULES.map((rule, i) => (
            <li key={rule} className="flex items-baseline gap-4">
              <span className={`${LABEL} text-xco-dusk-ink shrink-0`}>{String(i + 1).padStart(2, "0")}</span>
              <span className={BODY}>{rule}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
