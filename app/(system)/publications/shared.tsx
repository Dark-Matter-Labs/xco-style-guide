import Link from "next/link";

// The pieces every part of the Publications page shares: the summary, the
// decks and the papers each have measurements and numbered rules.

export const LABEL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";
export const BODY = "font-body text-[24px] text-xco-ink leading-[26px]";
export const CELL = "font-body text-[18px] leading-[24px] text-xco-ink align-top py-4 pr-6";
export const ROW = { borderTop: "1px solid var(--rule)" };
export const LINK = "underline underline-offset-4";
export const SUBHEAD = `${LABEL} tracking-widest uppercase mb-6`;

export type Rule = { text: string; change?: string };

export function RuleList({ rules }: { rules: Rule[] }) {
  return (
    <ul className="space-y-3 max-w-2xl">
      {rules.map((rule, i) => (
        <li key={rule.text} className="flex items-baseline gap-4">
          <span className={`${LABEL} text-xco-dusk-ink shrink-0`}>{String(i + 1).padStart(2, "0")}</span>
          <span className={BODY}>
            {rule.text}
            {rule.change && <> <Link href="/changes" className={`${LABEL} ${LINK}`}>{rule.change}, proposed</Link></>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SpecList({ specs }: { specs: { what: string; value: string }[] }) {
  return (
    <dl className="space-y-4">
      {specs.map((s) => (
        <div key={s.what} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2 sm:gap-6">
          <dt className={LABEL}>{s.what}</dt>
          <dd className="font-body text-[20px] leading-[26px] text-xco-ink">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
