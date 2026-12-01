import Link from "next/link";

// The opening every Imagery page shares: what this kind of picture is for,
// what it is not for, and the instrument that makes it. One shape, so a reader
// can compare a diagram, a photograph and a field on the same terms.

const LABEL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase mb-4";
const ITEM = "font-body text-[20px] leading-[26px] text-xco-ink";

interface UseWhenProps {
  useFor: string[];
  notFor: string[];
  /** The instrument that makes it, or a sentence saying why there is none. */
  instruments: { href: string; label: string }[] | string;
}

export function UseWhen({ useFor, notFor, instruments }: UseWhenProps) {
  return (
    <section aria-label="When to use it" className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl">
      <div>
        <h2 className={LABEL}>Use it for</h2>
        <ul className="space-y-3">
          {useFor.map((u) => <li key={u} className={ITEM}>{u}</li>)}
        </ul>
      </div>
      <div>
        <h2 className={LABEL}>Not for</h2>
        <ul className="space-y-3">
          {notFor.map((n) => <li key={n} className={`${ITEM} text-xco-ink-muted`}>{n}</li>)}
        </ul>
      </div>
      <div>
        <h2 className={LABEL}>Instrument</h2>
        {typeof instruments === "string" ? (
          <p className={ITEM}>{instruments}</p>
        ) : (
          <ul className="space-y-3">
            {instruments.map((i) => (
              <li key={i.href} className={ITEM}>
                <Link href={i.href} className="underline underline-offset-4">{i.label}</Link>
              </li>
            ))}
          </ul>
        )}
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink-muted mt-4">
          Not sure which picture? <Link href="/images#choosing" className="underline underline-offset-4">Choosing an image</Link>.
        </p>
      </div>
    </section>
  );
}
