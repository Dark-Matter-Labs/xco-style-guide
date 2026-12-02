import Link from "next/link";
import { WIP } from "@/components/WIP";
import { UseWhen } from "@/components/doc";

// The entry to the Imagery group: which kind of picture to use, and the rules
// for photographs. Diagrams and ASCII have their own pages, in the same shape.
// Image status (transformed / generated) follows the Polyphonic Communication
// Style Guide v6.1, §08, as the event cards already do in their alt text.

const LABEL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";
const BODY = "font-body text-[24px] text-xco-ink leading-[26px]";
const CELL = "font-body text-[18px] leading-[24px] text-xco-ink align-top py-4 pr-6";
const ROW = { borderTop: "1px solid var(--rule)" };

type Status = "information" | "record" | "transformed" | "generated";

// Proposed in CH-31 (brand check-in, 2 December 2026): real photographs in their
// own colour come first when the point is the world as it is; halftone and
// tritone become choices; illustrations are drawn by a person.
const CHOOSING: { need: string; use: string; href: string; tool: { href: string; label: string } | null; status: Status }[] = [
  { need: "A relationship, a quantity, a process or a decision", use: "A native diagram", href: "/diagrams", tool: null, status: "information" },
  { need: "The world as it is: a place, people at work, an event, the planet", use: "A real photograph, in its own colour", href: "#photographs", tool: null, status: "record" },
  { need: "Photographs of mixed quality that have to sit together, or texture over meaning", use: "A photograph, halftoned", href: "#photographs", tool: { href: "/photo", label: "Photo · Halftone" }, status: "transformed" },
  { need: "An outside image, an AI output or a moodboard", use: "A tritone, in three palette stops", href: "#photographs", tool: { href: "/photo", label: "Photo · Tritone" }, status: "transformed" },
  { need: "A state: collapse, storm, arrival, listening", use: "An ASCII field, xCO’s main generated texture", href: "/ascii", tool: { href: "/event-series", label: "Event Series" }, status: "generated" },
  { need: "Growth, emergence or turbulence as a process", use: "A grown line or a chaotic system", href: "#fields", tool: { href: "/growth", label: "Growth, Chaos" }, status: "generated" },
  { need: "Language as texture, or the minute a thing was made", use: "Asemic writing", href: "#fields", tool: { href: "/asemic", label: "Asemic" }, status: "generated" },
  { need: "A scene or a metaphor that no photograph or diagram can show", use: "An illustration, drawn by a person", href: "#illustration", tool: null, status: "information" },
];

const STATUS_TEXT: Record<Status, string> = {
  information: "None: it is information or an illustration. Its key, source or credit says what it shows.",
  record: "Credit and date: who took it, and when. Name what it shows.",
  transformed: "“Image: a photograph, transformed.” Name what it shows.",
  generated: "“Image: a generated pattern, not a record.”",
};

const RULES = [
  "Choose by what the picture must do. To inform, draw a diagram. To witness, use a photograph. To set a state, use a generated field. If it does none of these, use no picture.",
  "Every picture says what it is. Put its status, transformed or generated, in the alt text. Where a reader could mistake one for the other, put it in a caption too.",
  "Never present a generated picture as a record. No AI-generated photorealism of people, places or events.",
  "When the point is the world as it is, show it: a real photograph, in its own colour, credited and dated. Real pictures carry life that a field or a diagram cannot.",
  "Never turn a photograph of living things grey. Black and white reads as loss. Halftone and tritone are choices, for texture or to make mixed photographs sit together, not a step every photograph needs.",
  "Never place stock photography. Tritone outside images and AI outputs, so they sit in the palette.",
  "Draw diagrams with AI if you like; draw illustrations with a person. AI can follow the diagram rules. It cannot make an illustration that means something.",
  "One picture leads on a surface. A diagram, a photograph and a field never sit side by side as equals: one leads, and the others step back or go.",
  "Draw diagrams natively, as SVG from the primitives, with their text set as text. Never paste in a screenshot of a diagram.",
  "Keep text off the busy part of a picture. A field quiets behind text; a photograph gives text a calm area or a solid ground.",
];

export default function ImagesPage() {
  return (
    <div className="doc-wrap py-12 space-y-16">
      <header className="flex items-baseline justify-between pb-6">
        <h1 className="doc-display text-xco-ink">Images</h1>
        <WIP variant="version" />
      </header>

      <section className="max-w-2xl space-y-4">
        <p className={BODY}>
          xCO uses three kinds of picture. A diagram informs: it is drawn from the grammar and can be
          wrong. A photograph witnesses: it shows something that happened, in its own colour or
          treated so it sits in the palette. A generated field sets a state: it is made, and it says so.
        </p>
        <p className={BODY}>
          This page is where to start. Diagrams and ASCII have their own pages, in the same shape.
        </p>
      </section>

      <UseWhen
        useFor={["Deciding which kind of picture a surface needs", "Photographs: our own and outside ones", "The status line every picture carries"]}
        notFor={["Decoration: a picture that does no work goes", "Stock photography, untreated", "Generated pictures passed off as records"]}
        instruments={[{ href: "/photo", label: "Photo — halftone and tritone" }, { href: "/event-series", label: "Event Series — cards with imagery" }]}
      />

      <section id="choosing" className="scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-6`}>Choosing an image</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr>
                {["You need to show", "Use", "Instrument", "Status"].map((h) => (
                  <th key={h} scope="col" className={`${LABEL} text-xco-ink-muted font-normal pb-3 pr-6`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CHOOSING.map((c) => (
                <tr key={c.need} style={ROW}>
                  <td className={CELL}>{c.need}</td>
                  <td className={CELL}><Link href={c.href} className="underline underline-offset-4">{c.use}</Link></td>
                  <td className={CELL}>{c.tool ? <Link href={c.tool.href} className="underline underline-offset-4">{c.tool.label}</Link> : <span className="text-xco-ink-muted">The diagram kit</span>}</td>
                  <td className={`${CELL} text-xco-ink-muted`}>{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="status" className="max-w-3xl scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-6`}>Status</h2>
        <dl className="space-y-4">
          {(Object.keys(STATUS_TEXT) as Status[]).map((s) => (
            <div key={s} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2 sm:gap-6">
              <dt className={LABEL}>{s}</dt>
              <dd className={BODY}>{STATUS_TEXT[s]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="photographs" className="max-w-2xl space-y-4 scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-2`}>Photographs</h2>
        <p className={BODY}>
          A real photograph, in its own colour, is the first choice when a page or slide is about the
          world as it is: a place we work in, people doing the work, an event, the planet. Earthrise
          (Apollo 8, 1968) on the core deck is one. Credit it, date it, and give text a calm area or a
          solid ground beside it.
        </p>
        <p className={BODY}>
          Halftone and tritone are choices, not steps. Halftone is a raster of cells sized by darkness, in
          ink, ember, ocean, or ocean and dusk overprinted: use it for texture, or to make photographs of
          mixed quality sit together. Tritone maps shadow, midtone and highlight to three palette stops:
          use it for outside images and AI outputs. All keep the photograph&apos;s own aspect ratio. Crop
          on purpose, never by stretching.
        </p>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
          <span className="text-xco-dusk-ink">[draft]</span> Proposed in{" "}
          <Link href="/changes" className="underline underline-offset-4">CH-31</Link>. Before it,
          every photograph had to be halftoned or tritoned.
        </p>
      </section>

      <section id="illustration" className="max-w-2xl space-y-4 scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-2`}>Illustrations</h2>
        <p className={BODY}>
          A diagram follows rules, so AI can draw one well. An illustration is a picture someone means:
          a scene or a metaphor, such as the field, the fortress and the frontier. AI cannot make one
          that holds up. Ask a designer, and keep the brief to what the picture must say.
        </p>
      </section>

      <section id="fields" className="max-w-2xl space-y-4 scroll-mt-28">
        <h2 className={`${LABEL} tracking-widest uppercase mb-2`}>Generated fields</h2>
        <p className={BODY}>
          A field is made by a rule, not taken from the world. The ASCII fields, grown lines, chaotic
          systems and asemic writing all follow the ASCII page&apos;s rules: one accent, quiet behind
          text, ground and not content. When one may move is on{" "}
          <Link href="/motion" className="underline underline-offset-4">Motion</Link>.
        </p>
      </section>

      <section className="pb-12">
        <h2 className={`${LABEL} tracking-widest uppercase mb-6`}>Rules</h2>
        <ul className="space-y-3 max-w-2xl">
          {RULES.map((rule, i) => (
            <li key={i} className="flex items-baseline gap-4">
              <span className={`${LABEL} text-xco-dusk-ink shrink-0`}>{String(i + 1).padStart(2, "0")}</span>
              <span className={BODY}>{rule}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
