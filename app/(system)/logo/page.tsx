import Link from "next/link";
import { WIP } from "@/components/WIP";
import { Logo } from "@/components/xco/Logo";
import { changeLog } from "@/lib/provisional";
import { logoGeometry } from "@/lib/logo";
import { BRAND_NAME } from "@/lib/design-tokens";
import { ProvisionalChange } from "@/components/xco";
import { LogoDownloads } from "./LogoDownloads";
import { ConstructionDiagram } from "./ConstructionDiagram";
import { LockupFigure } from "./LockupFigure";
import { IntroBoard } from "./IntroBoard";
import { HeroMark } from "./HeroMark";
import { HeroIso } from "./HeroIso";
import { ExtendedConstruction } from "./ExtendedConstruction";
import { GoldenScale } from "./GoldenScale";
import { PatternFigure, AsciiPatternFigure } from "./PatternFigure";
import { logoVariants, X_COLOUR } from "@/lib/logo";
import { lockups, coHost, lockupLayout, type Lockup, LOGO_GAP } from "@/lib/logo-lockups";

const MISUSE = [
  { label: "Don't retype it", note: "The mark is drawn geometry, not set type. Never rebuild it in a font." },
  { label: "Don't recolour freely", note: "Two variants exist: light and dark, both with an orange x. One quiet extra use: a faint footer watermark at about 7%, cropped by a corner (CH-09). The x is always orange; nothing else in the mark carries colour." },
  { label: "Don't stretch it", note: "Scale proportionally. The stroke weight is tied to the cap height." },
  { label: "Don't add effects", note: "No shadows, gradients, outlines, or rounded caps. Terminals are cut flat." },
  { label: "Don't reflow it", note: "The gaps are optically tuned. Never re-space, stack, or reorder the glyphs. One exception: the x may leave the mark as operator, under the rules on /logo/x (CH-08). At rest it is always in place." },
  { label: "Don't box it", note: "Clear space is built into the file. Do not add a frame or a container." },
  { label: "Don't build your own lockup", note: "Use the lockups on this page. A partner's mark never rises above the cap band or leads the row." },
  { label: "Don't recolour a partner", note: "Dark Matter Labs and project marks keep their own colours and their own clear space." },
];

/** File height over logo (ink) height for the logotype, so a size can name the logo itself. */
const MARK_LAYOUT = lockupLayout("mark");
const FRAME_PER_INK =
  (MARK_LAYOUT.frame.b - MARK_LAYOUT.frame.t) / (MARK_LAYOUT.ink.b - MARK_LAYOUT.ink.t);

/** A lockup's file width in logo units, for drawing several at one scale. */
function frameWidth(lockup: Lockup, xStyle: "mono" | "serif" | "italic", holder: "none" | "disc" | "square" = "none") {
  const f = lockupLayout(lockup, "light", { xStyle, holder }).frame;
  return f.r - f.l;
}
/**
 * The logotype rows (plain, disc, square) share one canvas size per x style: the
 * widest of the three, so their clear space reads the same. Other rows keep their own.
 */
function rowWidth(lockup: Lockup, xStyle: "mono" | "serif" | "italic", holder: "none" | "disc" | "square") {
  if (lockup !== "mark") return frameWidth(lockup, xStyle, holder);
  return Math.max(...(["none", "disc", "square"] as const).map((h) => frameWidth("mark", xStyle, h)));
}
const WIDEST_PROPOSAL = Math.max(
  ...(["mark", "horizontal"] as const).flatMap((l) =>
    (["mono", "serif", "italic"] as const).flatMap((s) => [frameWidth(l, s), frameWidth(l, s, "disc"), frameWidth(l, s, "square")]),
  ),
);

/** A chapter of the brand guide, matching the contents nav. */
const CHAPTER = "font-body text-[36px] leading-[40px] text-xco-ink";
/** A part of a chapter (Lock up, Placements, Partnerships). */
const SUB = "font-body text-[28px] leading-[32px] text-xco-ink";
const H2 ="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase";
const LEDE = "font-body text-[24px] text-xco-ink leading-[26px] max-w-2xl";
const LABEL = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";
const NOTE = "font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted";
const RULE = "font-mono text-[0.9375rem] leading-[1.6] text-xco-ink";

/** Each lockup twice: with its logic drawn, then light and dark as they ship. */
function LockupSet({ ids, logic = true }: { ids: Lockup[]; logic?: boolean }) {
  return (
    <div className="space-y-12">
      {ids.map((id) => {
        const l = lockups.find((x) => x.id === id)!;
        return (
          <figure key={id} className="space-y-4 max-w-3xl">
            {logic && (
              <div>
                <LockupFigure lockup={id} />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div style={{ border: "1px solid var(--border-default)" }}>
                <LockupFigure lockup={id} variant="light" logic={false} />
              </div>
              <div style={{ border: "1px solid var(--border-default)" }}>
                <LockupFigure lockup={id} variant="dark" logic={false} />
              </div>
            </div>
            <figcaption className="space-y-1">
              <p className={LABEL}>{l.label}</p>
              <p className={NOTE}>
                {l.note}
                {l.download ? " In the downloads below." : " Not in the downloads: it carries another organisation\u2019s artwork."}
              </p>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}

/** The brand guide's own contents, shown top left. */
type NavItem = { label: string; href?: string; todo?: boolean; children?: NavItem[] };
const BRAND_NAV: NavItem[] = [
  {
    label: "Logo",
    href: "#logo",
    children: [
      { label: "Lock up", href: "#lockups" },
      { label: "Placements", href: "#placements" },
      { label: "Partnerships", href: "#partnerships" },
    ],
  },
  { label: "Typography", href: "#typography" },
  { label: "Colours", href: "#colours" },
  { label: "Patterns", href: "#patterns" },
  { label: "Image treatment", href: "#image-treatment", todo: true },
];

function NavLink({ item }: { item: NavItem }) {
  return (
    <a href={item.href} className={`underline-offset-4 hover:underline whitespace-nowrap${item.todo ? " text-xco-ink-muted" : ""}`}>
      {item.label}
      {item.todo && <span className="font-mono text-xs"> [to come]</span>}
    </a>
  );
}

export default function LogoPage() {
  const g = logoGeometry;

  return (
    <>
    {/* Wide screens: a narrow left margin for the contents column; the right edge stays on the site's content edge. */}
    <div className="doc-wrap lg:w-auto lg:ml-6 lg:mr-[calc((100vw-var(--content))/2)]">
      <header className="flex items-baseline justify-between pt-12 pb-10">
        <h1 className="doc-display text-xco-ink" style={{ fontFamily: "var(--font-body)", letterSpacing: "-0.03em" }}>×CO Brand Guide</h1>
        <WIP variant="version" />
      </header>
    <div className="lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-8">
        {/* Brand guide contents: a column on the left that stays in view while the page scrolls (wide screens); at the top on narrow ones. Typography and Colours live on their own pages; image treatment is still to be written. */}
        <nav aria-label="Brand guide contents" className="pb-8 lg:pb-0 lg:sticky lg:top-8 lg:self-start">
          <ul className="font-body text-[0.9375rem] leading-[1.7] text-xco-ink">
            {BRAND_NAV.map((item) => (
              <li key={item.label}>
                <NavLink item={item} />
                {item.children && (
                  <ul className="pl-4 pb-1">
                    {item.children.map((c) => (
                      <li key={c.label}>
                        <NavLink item={c} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
    <div className="min-w-0">
    <div className="pb-12 space-y-12">
      {/* The two landing animations, each in its own white rectangle on the page grey. The isometric ground opens the guide. */}
      <div style={{ background: "var(--card-bg)" }}>
        <HeroIso />
      </div>
      <div style={{ background: "var(--card-bg)" }}>
        <HeroMark />
      </div>
    </div>
    <div className="pb-24 space-y-32">
      <section id="logo" className="space-y-16 scroll-mt-8">
        <h2 className={CHAPTER}>Logo</h2>
          <div className="max-w-2xl space-y-4">
            <p className="font-body text-[24px] text-xco-ink leading-[26px]">
              The {BRAND_NAME} logotype is constructed, not typeset. Every glyph is drawn from
              one circle radius and one stroke weight, so the mark is exact at any size and
              renders identically with no fonts installed.
            </p>
            <p className="font-body text-[24px] text-xco-ink leading-[26px]">
              The C and the O are the same circle. The C is that circle with an aperture
              cut; the O is closed. Same geometry, different openness — the optionality
              argument stated in the letterforms rather than described alongside them.
            </p>
            <p className="font-body text-[24px] text-xco-ink leading-[26px]">
              The lowercase x is the operator acting on them. Its reduced height is not a
              stylistic choice: it encodes the naming rule as a visual fact.{" "}
              <Link href="/logo/x" className="underline underline-offset-4 hover:text-xco-dusk-ink">
                See the x as operator →
              </Link>
            </p>
          </div>

        {/* The logo and its alternatives */}
        <section id="primary" className="space-y-8">
          <div className="space-y-2">
            <h2 className={H2}>Primary logo</h2>
            <p className={LEDE}>
              The primary logo is the logotype and the extended logo, each in light and dark.
            </p>
          </div>

          {/* Two groups. Each row shows one lockup in light, then dark, every canvas at
              one scale so the xCO is the same size in each. */}
          {(
            [
              {
                title: "Primary",
                rows: [
                  { lockup: "mark", holder: "none" },
                  { lockup: "horizontal", holder: "none" },
                ],
              },
            ] as const
          ).map((group) => (
            <div key={group.title} className="space-y-4">
              <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink uppercase tracking-widest">
                {group.title}
              </p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 items-start max-w-4xl">
                {group.rows.flatMap((row) =>
                  (["light", "dark"] as const).map((variant) => (
                    <div
                      key={`${variant}-${row.lockup}-${row.holder}`}
                      className="min-w-0"
                      style={{ width: `${(rowWidth(row.lockup, "mono", row.holder) / WIDEST_PROPOSAL) * 100}%` }}
                    >
                      <LockupFigure
                        lockup={row.lockup}
                        variant={variant}
                        holder={row.holder}
                        minWidth={rowWidth(row.lockup, "mono", row.holder)}
                        logic={false}
                      />
                    </div>
                  )),
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Construction */}
        <section className="space-y-8">
          <div className="space-y-2">
            <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase">
              Construction
            </h2>
            <p className="font-body text-[24px] text-xco-ink leading-[26px] max-w-2xl">
              Everything derives from the cap height. Change it and the mark scales exactly —
              there are no independent values to keep in sync.
            </p>
          </div>

          <div style={{ border: "1px solid var(--border-default)" }} className="p-6">
            <ConstructionDiagram />
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
            {[
              { k: "Cap height", v: `${g.cap}`, n: "the base unit" },
              { k: "Stroke", v: `${g.stroke}`, n: "single weight, all glyphs" },
              { k: "x-height", v: `${g.xHeight}`, n: "cap ÷ φ" },
              { k: "Radius", v: `${g.radius}`, n: "shared by C and O" },
              { k: "Aperture", v: `${g.aperture}°`, n: "the C's opening" },
              { k: "Gaps", v: `${g.gapXC} / ${String(g.gapCO).replace("-", "\u2212")}`, n: "x→C / C→O, measured" },
            ].map((item) => (
              <div key={item.k} className="space-y-1">
                <dt className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted uppercase tracking-widest">
                  {item.k}
                </dt>
                <dd className="doc-h2 text-xco-ink">{item.v}</dd>
                <dd className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted">
                  {item.n}
                </dd>
              </div>
            ))}
          </dl>

          <div className="max-w-2xl">
            <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
              [proposal] The x→C gap is set from the + the x becomes on hover: the + sits
              exactly as far from the C (7.9) as the C&apos;s cut ends sit from the O. The +
              reaches further than the x, so at rest the x sits a little further off, 14.6 from
              the C. <code className="font-code">npm run logo:spacing</code> measures optical
              balance at rest and reports the pairs uneven; that is the trade for a neat +.
            </p>
          </div>
        </section>

        {/* Scale */}
        <section className="space-y-8">
          <div className="space-y-2">
            <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase">
              Scale
            </h2>
            <p className="font-body text-[24px] text-xco-ink leading-[26px] max-w-2xl">
              The mark holds down to 24px tall. Below that the aperture closes optically and
              the C reads as an O — use the wordmark in live text instead.
            </p>
          </div>

          <div className="max-w-4xl text-xco-ink">
            <GoldenScale />
          </div>
          <p className={NOTE}>
            Each square is the next one&apos;s φ (1.618) times: one square&apos;s height is the
            next one&apos;s width. The logo steps down by φ with it, from 120px to 18px.
          </p>
        </section>

        {/* Clear space */}
        <section id="clear-space" className="space-y-8">
          <div className="space-y-2">
            <h2 className={H2}>Clear space</h2>
            <p className={LEDE}>
              The x is the unit. Clear space is one x, measured from the ink: the x&apos;s
              width at the sides, its height above and below. It is already inside every file, so place the file flush and the
              spacing is correct. Do not add your own padding on top.
            </p>
          </div>

          <div className="max-w-3xl">
            <LockupFigure lockup="mark" />
          </div>
          <p className={NOTE}>
            Shaded: the clear space. Hover to send the x round it. Solid line: the file edge. Dashed line: the ink. The grey
            shadow on each side is the logotype&apos;s own x at full size: its width is the
            clear space at the sides ({Math.round(g.clearX * 10) / 10} units), its height the
            clear space above and below ({Math.round(g.clearY * 10) / 10}), at a cap height of {g.cap}.
          </p>
          <p className={`${RULE} max-w-2xl`}>
            [rule] 1x is the minimum. Give the mark more room when you can, never less. Inside a
            lockup, gaps are ½x or 1x. A partner keeps its own clear space where it is larger:
            Dark Matter Labs asks for one stamp height.
          </p>
        </section>

        {/* Variants */}
        <section id="variants" className="space-y-8">
          <div className="space-y-2">
            <h2 className={H2}>Variants</h2>
            <p className={LEDE}>
              Two modes, light and dark. The x is a deep reddish orange (Signal 600, #B84826) in both, everywhere:
              it is the multiplication, and the only glyph that carries colour. The C and the O
              are deep blue (Field 950) on light, white on dark.
            </p>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-3xl">
            {logoVariants.map((v) => (
              <li key={v.id} className="space-y-3">
                <div style={{ border: "1px solid var(--border-default)" }}>
                  <LockupFigure lockup="mark" variant={v.id} logic={false} />
                </div>
                <p className={LABEL}>{v.label}</p>
                <p className={NOTE}>{v.usage}</p>
              </li>
            ))}
          </ul>
          <p className={`${RULE} max-w-2xl`}>
            [rule] The x is always orange. Never set it in ink, paper or any other colour.
          </p>
        </section>

        <section id="lockups" className="space-y-16 scroll-mt-8">
          <h2 className={SUB}>Lock up</h2>
          {/* Extended logo */}
          <section id="extended" className="space-y-10">
            <div className="space-y-2">
              <h2 className={H2}>Extended logo</h2>
              <p className={LEDE}>
                The full name, Expanding Civilizational Optionality, travels with the logotype in
                one arrangement only: beside it, on three lines stacked to the height of the C
                and O, from cap line to baseline.
              </p>
            </div>
            <LockupSet ids={["horizontal"]} />
            <div className="space-y-3 max-w-3xl">
              <p className={LABEL}>Spacing</p>
              <ExtendedConstruction />
              <p className={NOTE}>
                One gap sets the spacing: the space from the x to the C, {Math.round(LOGO_GAP * 10) / 10} units, is
                repeated from the O to the name. The name&apos;s three lines fill the C and O&apos;s height, cap line to
                baseline, at equal steps.
              </p>
            </div>
            <p className={`${RULE} max-w-2xl`}>
              [rule] Use the logotype alone where the name is already spelled out nearby, and
              the extended logo where it is not. Never set the full name under the logotype.
            </p>
          </section>

          {/* Downloads */}
          <section className="space-y-8">
            <div className="space-y-2">
              <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase">
                Downloads
              </h2>
              <p className="font-body text-[24px] text-xco-ink leading-[26px] max-w-2xl">
                Pick a variant and a lockup, then take the file. SVG is the master format.
              </p>
            </div>

            <LogoDownloads />

            <div className="max-w-2xl space-y-3 pt-2">
              <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                [note] The name lines and the &ldquo;An initiative of&rdquo; label are the one part
                that is live text, set in Untitled Sans, like every label. Dark Matter Labs&apos; logo is DM&apos;s own
                master artwork, drawn as paths: never retype it, and keep its clear space of one
                stamp height. An SVG lockup opened on a machine without Untitled Sans will
                substitute those lines; the glyphs themselves are unaffected. PNG lockups carry
                Untitled Sans in the image itself, so for third parties without the font, send the PNG.
              </p>
            </div>
          </section>
        </section>

        <section id="placements" className="space-y-16 scroll-mt-8">
          <h2 className={SUB}>Placements</h2>
          <section className="space-y-12">
            <IntroBoard />
          </section>

          {/* Watermark (CH-09; the time print is CH-11) */}
          <section id="watermark" className="space-y-8">
            <div className="space-y-2">
              <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase">
                Watermark
              </h2>
              <p className="font-body text-[24px] text-xco-ink leading-[26px] max-w-2xl">
                A fourth, quiet use: the full logo at about 7%, behind a footer, cropped by its
                bottom-right corner. It is felt, not read, so it is never the only place the name
                appears, never sits under a control, and is hidden from screen readers. Text over it
                keeps its contrast. Adopted with CH-09 for d.INO products.
              </p>
            </div>
            <div className="relative overflow-hidden max-w-2xl h-[140px] p-6" style={{ border: "1px solid var(--border-default)" }}>
              <p className="relative font-body text-[16px] text-xco-ink-muted">d.INO is made by xCO, at Dark Matter Labs.</p>
              <div className="absolute pointer-events-none" style={{ right: -40, bottom: -30, opacity: 0.07 }} aria-hidden="true">
                <Logo height={170} color="currentColor" className="text-xco-ink" />
              </div>
            </div>
            <div className="max-w-3xl">
              <ProvisionalChange change={changeLog.find((c) => c.id === "CH-11")!} compact />
            </div>
          </section>
        </section>

        <section id="partnerships" className="space-y-16 scroll-mt-8">
          <h2 className={SUB}>Partnerships</h2>
          {/* With Dark Matter Labs */}
          <section id="with-dml" className="space-y-10">
            <div className="space-y-2">
              <h2 className={H2}>With Dark Matter Labs</h2>
              <p className={LEDE}>
                xCO is an initiative of Dark Matter Labs. The endorsed lockup names the
                relationship in words, in one row under xCO with DM small at the end. A side-by-side lockup is being rebuilt
                and is not offered yet.
              </p>
            </div>
            <LockupSet ids={["endorsed"]} logic={false} />
            <p className={`${RULE} max-w-2xl`}>
              [rule] DM&apos;s logo is DM&apos;s master artwork, drawn as paths. Never retype or
              recolour it: black on light, white on dark. Its clear space is one stamp height, which
              xCO&apos;s 1x already covers.
            </p>
          </section>

          {/* With projects and partners */}
          <section id="with-projects" className="space-y-10">
            <div className="space-y-2">
              <h2 className={H2}>With projects and partners</h2>
              <p className={LEDE}>
                The partner always comes first, on the left, ½x from the x. No × is added: the x
                of xCO is the multiplication, partner × CO, which is why the x is centred in
                height on the C and O. The partner&apos;s mark sits in the cap band. Medulla, which
                co-hosts the event series, is the worked example.
              </p>
            </div>
            <LockupSet ids={["dml-partner", "with-project", "with-partner"]} />
            <ul className={`${RULE} max-w-2xl space-y-2`}>
              <li>[rule] The partner&apos;s mark fits the cap band and is at most {coHost.partnerMaxWidth} caps wide. Scale it down until both are true.</li>
              <li>[rule] A round mark is drawn at {Math.round(coHost.discScale * 100)}% of the cap height, because round forms overshoot optically.</li>
              <li>[rule] Partner marks keep their own colours, drawn as supplied: no added rings, outlines or fills.</li>
            </ul>
          </section>
        </section>

        <section className="space-y-8">
          <div className="space-y-2">
            <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase">
              Misuse
            </h2>
            <p className="font-body text-[24px] text-xco-ink leading-[26px] max-w-2xl">
              The mark carries the system&apos;s claim to precision. Breaking it breaks that claim.
            </p>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {MISUSE.map((m) => (
              <li
                key={m.label}
                className="space-y-2 p-5"
                style={{ borderLeft: "3px solid var(--xco-dusk)", background: "var(--xco-paper-quiet)" }}
              >
                <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                  ✗ {m.label}
                </p>
                <p className="font-mono text-[0.75rem] leading-[1.4] text-xco-ink-muted">
                  {m.note}
                </p>
              </li>
            ))}
          </ul>

          <div className="max-w-3xl space-y-4">
            <ProvisionalChange change={changeLog.find((c) => c.id === "CH-08")!} compact />
            <ProvisionalChange change={changeLog.find((c) => c.id === "CH-10")!} compact />
          </div>
        </section>

        {/* Group marks — their own page since 24 November 2026 */}
        <section className="space-y-2 max-w-2xl">
          <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase">
            Group marks
          </h2>
          <p className="font-body text-[24px] text-xco-ink leading-[26px]">
            One lockup with the C&apos;s aperture rotated, for any family of related
            marks.{" "}
            <Link href="/logo/groups" className="underline underline-offset-4 hover:text-xco-dusk-ink">
              See group marks →
            </Link>
          </p>
        </section>
      </section>

      <section id="typography" className="space-y-16 scroll-mt-8">
        <h2 className={CHAPTER}>Typography</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <p style={{ fontFamily: "var(--font-body)" }} className="text-[48px] leading-[52px] text-xco-ink">Untitled Sans</p>
            <p className={NOTE}>Text, headings and labels.</p>
          </div>
          <div className="space-y-2">
            <p style={{ fontFamily: "var(--font-display)" }} className="text-[48px] leading-[52px] text-xco-ink">Untitled Serif</p>
            <p className={NOTE}>Display.</p>
          </div>
        </div>
        <p className={LEDE}>
          Both from Klim Type Foundry. The logo is drawn, not typeset.{" "}
          <Link href="/typography" className="underline underline-offset-4 hover:text-xco-dusk-ink">
            Full typography →
          </Link>
        </p>
      </section>

      <section id="colours" className="space-y-16 scroll-mt-8">
        <h2 className={CHAPTER}>Colours</h2>
        {/* The brand colours: also the pattern's three. */}
        <ul className="flex flex-wrap gap-6">
            {[
              { name: "White", hex: "#FFFFFF" },
              { name: "Deep blue", hex: "#101F2D" },
              { name: "Red", hex: X_COLOUR },
            ].map((c) => (
              <li key={c.name} className="space-y-2">
                <div className="w-28 h-28" style={{ background: c.hex, border: "1px solid var(--border-default)" }} />
                <p className={NOTE}>
                  {c.name} · {c.hex}
                </p>
              </li>
            ))}
          </ul>
        <p className={LEDE}>
          White, deep blue and red: the logo&apos;s colours and the pattern&apos;s.{" "}
          <Link href="/colour" className="underline underline-offset-4 hover:text-xco-dusk-ink">
            Full colour system →
          </Link>
        </p>
      </section>

      <section id="patterns" className="space-y-16 scroll-mt-8">
        <h2 className={CHAPTER}>Patterns</h2>
        {/* Proposal: a pattern grown from the x */}
        <section id="pattern-from-x" className="space-y-8">
          <div className="space-y-2">
            <h2 className={H2}>Proposed — pattern from the x</h2>
            <p className={LEDE}>
              The x&apos;s two strokes keep going. Repeat the x at the rhythm of xCOx and the
              strokes of neighbouring x&apos;s meet: a lattice of diamonds. Each diamond holds a CO,
              and every crossing is the logo&apos;s own x, its centrelines running on as a 1 pt line. Slope and spacing come from the logotype.
            </p>
          </div>
          <p className={NOTE}>White, deep blue and red. On red, the x&apos;s and lines are the deep blue (#101F2D) and the CO is white.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <PatternFigure variant="light" />
            <PatternFigure variant="dark" />
            <PatternFigure brick />
          </div>
          <p className={NOTE}>The grid alone: the x&apos;s and their lines, the cells left open.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <PatternFigure variant="light" withCO={false} />
            <PatternFigure variant="dark" withCO={false} />
            <PatternFigure brick withCO={false} />
          </div>
          <p className={NOTE}>
            The grid as an ASCII field, for backgrounds: the ramp from /ascii, glyphs in the
            surface&apos;s own colour, densest where the lines cross. The field only, never the
            wordmark.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AsciiPatternFigure variant="light" />
            <AsciiPatternFigure variant="dark" />
            <AsciiPatternFigure brick />
          </div>
          <p className={`${RULE} max-w-2xl`}>
            [proposal] Not adopted. For grounds, covers and wraps, never behind the logo itself.
          </p>
        </section>
      </section>

      <section id="image-treatment" className="space-y-16 scroll-mt-8">
        <h2 className={CHAPTER}>Image treatment</h2>
        <p className={LEDE}>To come.</p>
      </section>
    </div>
    </div>
    </div>
    </div>
    </>
  );
}
