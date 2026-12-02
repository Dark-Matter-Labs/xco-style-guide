import Link from "next/link";
import { SummaryGenerator } from "./SummaryGenerator";
import { anatomy } from "@/lib/summary";

export const metadata = {
  title: "Summary — xCO Style Guide",
  description: "The one-to-three-page summary of xCO, laid out to the Publications rules, checked against the voice rules, saved as an A4 PDF.",
};

export default function SummaryPage() {
  return (
    <div className="space-y-10">
      <header className="summary-chrome pb-2 space-y-4">
        <h1 className="font-display text-[60px] leading-[60px]">Summary</h1>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink max-w-[70ch]">
          The one-to-three-page summary, laid out to the measurements and order on{" "}
          <Link href="/publications" className="underline underline-offset-4">Publications</Link>. Page one is the page that gets forwarded.
          Each part has a word budget. Every field is checked against the <Link href="/tone" className="underline underline-offset-4">plain register</Link>,
          the banned words and US spelling. The diagram is drawn from the <Link href="/diagrams" className="underline underline-offset-4">diagram grammar</Link>.
        </p>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink-muted max-w-[70ch]">
          The measurements are CH-23 and the word budgets and pages two and three are CH-25. Both are proposed, so this is a first draft for the
          team to change: <Link href="/changes" className="underline underline-offset-4">Changes</Link>.
        </p>
        <details>
          <summary className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink cursor-pointer">The parts, page by page</summary>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-6">
            {anatomy.map((p) => (
              <section key={p.page} aria-labelledby={`anatomy-${p.page}`}>
                <h2 id={`anatomy-${p.page}`} className="doc-label !text-[10px] !text-xco-ink">Page {p.page} · {p.title}</h2>
                <dl className="mt-2 space-y-2">
                  {p.parts.map((part) => (
                    <div key={part.name}>
                      <dt className="font-display text-[17px] leading-[22px] text-xco-ink">{part.name}</dt>
                      <dd className="doc-sans">{part.rule}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </details>
      </header>
      <SummaryGenerator />
    </div>
  );
}
