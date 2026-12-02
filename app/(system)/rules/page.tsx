import Link from "next/link";
import { WIP } from "@/components/WIP";
import { AREAS, CHECKS, LEVELS, RULES, type Check, type Level } from "@/lib/rules";
import { CELL, LABEL, LINK, ROW, SUBHEAD } from "../publications/shared";

// Which rules are rules, which are recommendations, and how each is checked.
// From the brand check-in of 2 December 2026: rules get a draft close, a person
// finishes it. Draft, proposed in CH-33.

const BODY = "font-body text-[24px] text-xco-ink leading-[26px]";

const HOW = [
  { what: "Gate", how: "This site checks contrast and focus on every build and will not merge a failure. Only what a machine can measure belongs here." },
  { what: "Audit", how: "A real browser checks every page of this site after a change and reports what it finds." },
  { what: "House style", how: "The same rules, as plain text, for AI tools. Paste rules.txt into a Claude project, a skill or a chat before you start, so the draft begins inside the rules instead of being cleaned up afterwards." },
  { what: "Review", how: "A named person reads the words and looks at the work before it goes out. For a key piece, a designer takes the draft the rest of the way." },
];

const count = (level: Level) => RULES.filter((r) => r.level === level).length;
const counted = (check: Check) => RULES.filter((r) => r.check === check).length;

export default function RulesPage() {
  return (
    <div className="doc-wrap py-12 space-y-16">
      <header className="flex items-baseline justify-between pb-6">
        <h1 className="doc-display text-xco-ink">Rules and recommendations</h1>
        <WIP variant="version" />
      </header>

      <section className="max-w-2xl space-y-4">
        <p className={BODY}>
          The guide has grown open on purpose: many ways to make a thing, and room to experiment.
          That openness is why AI drafts drift. This page says which few things are rules, which are
          recommendations, and who or what checks each one.
        </p>
        <p className={BODY}>
          Rules get a draft close. A person finishes it.
        </p>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
          <span className="text-xco-dusk-ink">[draft]</span> Proposed in{" "}
          <Link href="/changes" className={LINK}>CH-33</Link>, after the brand check-in of 2
          December 2026. {count("rule")} rules and {count("recommended")} recommendations.
        </p>
      </section>

      <section id="levels" className="scroll-mt-28">
        <h2 className={SUBHEAD}>Two levels</h2>
        <dl className="space-y-4 max-w-3xl">
          {(Object.keys(LEVELS) as Level[]).map((l) => (
            <div key={l} className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2 sm:gap-6">
              <dt className={LABEL}>{LEVELS[l].label}</dt>
              <dd className="font-body text-[20px] leading-[26px] text-xco-ink">{LEVELS[l].means}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="enforce" className="scroll-mt-28">
        <h2 className={SUBHEAD}>How they are kept</h2>
        <dl className="space-y-4 max-w-3xl">
          {HOW.map((h) => (
            <div key={h.what} className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-2 sm:gap-6">
              <dt className={LABEL}>{h.what}</dt>
              <dd className="font-body text-[20px] leading-[26px] text-xco-ink">{h.how}</dd>
            </div>
          ))}
        </dl>
        <p className="font-body text-[20px] leading-[26px] text-xco-ink mt-6 max-w-3xl">
          The house style is at <a href="/rules.txt" className={LINK}>/rules.txt</a>, built from the
          same list as this page. {counted("gate")} gated, {counted("audit")} audited,{" "}
          {counted("review")} reviewed: most of what makes xCO look like xCO can only be checked by a person.
        </p>
      </section>

      <section id="list" className="scroll-mt-28">
        <h2 className={SUBHEAD}>The list</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr>
                {["Area", "Rule or recommendation", "Level", "Checked by"].map((h) => (
                  <th key={h} scope="col" className={`${LABEL} text-xco-ink-muted font-normal pb-3 pr-6`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AREAS.flatMap((area) =>
                RULES.filter((r) => r.area === area).map((r, i) => (
                  <tr key={r.text} style={ROW}>
                    <th scope="row" className={`${CELL} font-normal`}>{i === 0 ? area : <span className="sr-only">{area}</span>}</th>
                    <td className={CELL}>
                      <Link href={r.href} className={LINK}>{r.text}</Link>
                    </td>
                    <td className={CELL}>{LEVELS[r.level].label}</td>
                    <td className={`${CELL} text-xco-ink-muted`}>{CHECKS[r.check].label}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section id="change" className="max-w-2xl pb-12 scroll-mt-28">
        <h2 className={SUBHEAD}>Changing the list</h2>
        <p className="font-body text-[20px] leading-[26px] text-xco-ink">
          Small rules, for diagrams and layouts, Gurden can decide. Colour is wider. The logo is a
          core-team decision, shown to Indy and Sarah as an option before it changes. Every change goes
          through <Link href="/changes" className={LINK}>Changes</Link>.
        </p>
      </section>
    </div>
  );
}
