import Link from "next/link";
import { BODY, CELL, LABEL, LINK, ROW, RuleList, SpecList, SUBHEAD, type Rule } from "./shared";

// Papers: long arguments with their evidence. Written against the three papers
// xCO had published by Dec 2026, which label versions three ways, cite sources
// in one of three, and name authors in none. Draft rules, proposed in CH-25.

const PARTS: { part: string; holds: string }[] = [
  { part: "Header", holds: "Title; a subtitle that states the argument in one line; status, version and date; the authors, by name." },
  { part: "The claim", holds: "The argument in one sentence, then an abstract of 150 words at most, in plain words." },
  { part: "Contents", holds: "Every numbered section, linked." },
  { part: "Sections", holds: "Numbered 1, 1.1, two levels at most. Each opens with its point." },
  { part: "Figures and tables", holds: "Numbered, each with a caption saying what it shows, its source and its status." },
  { part: "References", holds: "A numbered list, each entry linked from the claim it supports and back." },
  { part: "Method and evidence", holds: "How the argument was built, and what it does not yet know." },
  { part: "Back matter", holds: "Changes since the last version, how to cite it, its licence, and who owns it." },
];

const SPECS: { what: string; value: string }[] = [
  { what: "Form", value: "A web page first. It prints to A4 without a separate file." },
  { what: "Status", value: "One of draft, working paper or published, written as “Draft v0.3 · 2 Dec 2026”." },
  { what: "Text column", value: "On screen, 66 characters at most. Sans, 20 px on 30 px; headings in serif." },
  { what: "Notes", value: "Beside the text where the screen is wide enough; opened in place on a phone." },
  { what: "Print", value: "The summary's A4 grid: 21 mm margins, a 55 mm side column for notes and captions, a 105 mm text column. Body 11 pt on 15 pt." },
  { what: "Running footer", value: "In print: short title · status and version · page." },
  { what: "Addresses", value: "One address that always shows the latest version, and one for each version, kept." },
];

const RULES: Rule[] = [
  { text: "A paper is a web page first, and prints cleanly to A4. There is no second copy to fall out of step." },
  { text: "Label every version the same way: status, version, date. A draft says so on every screen and every printed page." },
  { text: "Name the authors. A paper with no names cannot be cited, asked about or corrected." },
  { text: "Open with the claim in one sentence and an abstract of 150 words at most. A reader who stops there still has the argument." },
  { text: "Number the sections, two levels at most, and list them at the top. Each section opens with its point." },
  { text: "Every claim that rests on evidence cites it, with a numbered reference that links to the full entry and back." },
  { text: "Mark what is known and what is supposed, beside the claim, with the epistemic tags. A rating table at the end is not enough on its own." },
  { text: "Number and caption every figure and table: what it shows, where it comes from, and its status, as the Images page says." },
  { text: "End with what changed since the last version, how to cite the paper, and its licence." },
  { text: "Pair every risk with the future it protects.", change: "CH-21" },
];

export function Papers() {
  return (
    <section id="papers" className="scroll-mt-28 space-y-16 pt-16" style={ROW}>
      <div className="space-y-6 max-w-2xl">
        <h2 className="font-display text-[36px] leading-[40px] text-xco-ink">Papers</h2>
        <p className={BODY}>
          A paper makes a long argument and shows its evidence. It is read slowly, cited, and
          revised, so readers need to know who wrote it, which version they have, and where each
          claim comes from.
        </p>
        <p className={BODY}>
          xCO&apos;s papers are web pages. The three published so far label their versions three
          ways, and only one cites its sources. These rules give them one shape.
        </p>
      </div>

      <div>
        <h3 className={SUBHEAD}>What every paper carries</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr>
                {["Part", "Holds"].map((h) => (
                  <th key={h} scope="col" className={`${LABEL} text-xco-ink-muted font-normal pb-3 pr-6`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PARTS.map((p) => (
                <tr key={p.part} style={ROW}>
                  <td className={CELL}>{p.part}</td>
                  <td className={CELL}>{p.holds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="max-w-3xl">
        <h3 className={SUBHEAD}>Paper measurements</h3>
        <SpecList specs={SPECS} />
      </div>

      <div className="pb-12">
        <h3 className={SUBHEAD}>Paper rules</h3>
        <RuleList rules={RULES} />
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink-muted mt-8 max-w-2xl">
          The epistemic tags and callouts are on{" "}
          <Link href="/components" className={LINK}>Components</Link>; how claims are marked is on{" "}
          <Link href="/grammar" className={LINK}>Polyphonic grammar</Link>.
        </p>
      </div>
    </section>
  );
}
