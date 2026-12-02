import { colors, surfaceTokens, semanticMeanings } from "@/lib/design-tokens";
import { WIP } from "@/components/WIP";
import { Mark } from "@/components/xco";
import { contrastRatio, formatRatio } from "@/lib/a11y/contrast";
import { colorIn } from "@/lib/a11y/css-tokens";
import { onSwatch, swatchLabel } from "./swatch";
import { IdentityScales, NamedRoles, Proportion, Trace, Highlights, Routes } from "./IdentitySections";

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

// The four domains, each with its shape. Colour reinforces; shape carries.
// Moved here from the home page on 1 Dec 2026.
const DOMAINS = [
  { id: "bio" as const,     shape: "circle",   role: "Biophysical. Thresholds, cascades, irreversible loss." },
  { id: "inst" as const,    shape: "square",   role: "Institutional. Mandate, authority, commitment, method." },
  { id: "tech" as const,    shape: "triangle", role: "Technological. Operation, inference, divergence." },
  { id: "culture" as const, shape: "diamond",  role: "Cultural. Subject, witness, refusal, affect." },
];

// Dark mode, read from the shipped CSS rather than restated.
const INVERSE_PAPER = colorIn("dark", "--xco-paper");
const INVERSE_INK = colorIn("dark", "--xco-ink");

// Ratios are measured from the shipped CSS at build time, never typed: the
// hand-written "16.5:1 / 6.5:1 / 4.56:1" that stood here had drifted to wrong.
const onPaper = (token: string) => formatRatio(contrastRatio(colorIn("light", token), colorIn("light", "--xco-paper")));

export default function ColourPage() {
  return (
    <div className="doc-wrap py-12 space-y-20">
      <header className="flex items-baseline justify-between pb-6">
        <h1 className="doc-display text-xco-ink">Colour</h1>
        <WIP variant="version" />
      </header>

      {/* Principle */}
      <section className="max-w-2xl space-y-4">
        <p className="font-body text-[24px] text-xco-ink leading-[26px]">
          Chalk paper — never pure white. Blue-black ink — never pure black. Both come
          from Matter, one of three identity scales; Field holds the blue depth and Signal
          the ember. Six semantic meanings are each carried by colour and shape together:
          colour is never the sole carrier. The brand lives in structure and type, not
          colour variety.
        </p>
        <p className="font-body text-[24px] text-xco-ink leading-[26px]">
          Colour is an affordance, declared locally. The scales and their proportion
          make xCO recognizable; what a colour means is named in each composition&apos;s
          key, beside a shape or a line. When a colour stops doing something you can
          name, remove it.
        </p>
      </section>

      {/* Choosing colour. Draft rules from the brand check-in of 2 December 2026,
          proposed in CH-32 as input to Anahat's colour audit: how to choose, not which hexes. */}
      <section id="choosing" className="max-w-2xl space-y-4 scroll-mt-28">
        <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase mb-4">
          Choosing colour
        </h2>
        <p className="font-body text-[24px] text-xco-ink leading-[26px]">
          The scales below are a spectrum, so xCO can work across many contexts. Most work needs a
          handful of them. Start small, and reach further only for a job you can name.
        </p>
        <ol className="space-y-3">
          {[
            "Start from four: paper, ink, one Field blue and the Signal ember. Blues and oranges are what already work.",
            "The same thing keeps the same colour through the whole piece. If the option foundry is ember on slide two, it is ember on slide twenty. A key says what each colour means.",
            "Do not give each part of xCO its own colour. The parts change and overlap, and the code would break with them.",
            "Lead with light grounds. Dark is for a moment, such as a cover, a pause or a statement, not the whole piece. Light, space and colour read as possibility. A dark piece reads as warning.",
            "The thing to look at gets the strongest colour on the page. Never give the most important item the palest one.",
            "Life comes from real photographs in their own colour, not from adding swatches.",
          ].map((rule, i) => (
            <li key={rule} className="flex items-baseline gap-4">
              <span className="font-mono text-[0.9375rem] leading-[1.6] text-xco-dusk-ink shrink-0">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-body text-[24px] text-xco-ink leading-[26px]">{rule}</span>
            </li>
          ))}
        </ol>
        <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
          <span className="text-xco-dusk-ink">[draft]</span> Proposed in CH-32 as input to the colour
          audit Anahat is leading. The palette itself, and a light mode beyond orange and blue, are hers.
        </p>
      </section>

      <IdentityScales />

      {/* Surfaces */}
      <section>
        <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase mb-8">
          Surfaces
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {(Object.entries(surfaceTokens) as [keyof typeof surfaceTokens, typeof surfaceTokens[keyof typeof surfaceTokens]][]).map(([name, token]) => {
            // The swatch ground is a fixed hex, so its label must be a fixed
            // colour too. A theme token here inverts in dark mode and puts
            // light text on a light swatch.
            const labelColor = onSwatch(token.hex);
            return (
            <div key={name}>
              <div
                className="h-32 flex flex-col justify-end p-4"
                style={{ backgroundColor: token.hex, border: "1px solid var(--border-default)" }}
              >
                <p className="font-mono text-[0.9375rem] leading-[1.6]" style={{ color: labelColor }}>
                  {token.hex}
                </p>
                <p className="font-mono text-[0.9375rem] leading-[1.6]" style={{ color: labelColor }}>
                  {hexToRgb(token.hex)}
                </p>
              </div>
              <div className="pt-3 space-y-1">
                <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                  paper-{name}
                </p>
                <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                  {token.cssVar}
                </p>
                <p className="font-body text-[24px] text-xco-ink leading-[26px]">
                  {token.usage}
                </p>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* Ink */}
      <section>
        <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase mb-8">
          Ink
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl">
          {[
            {
              name: "ink",
              hex: colors.ink.hex,
              cssVar: colors.ink.cssVar,
              usage: colors.ink.usage,
              contrast: onPaper("--xco-ink"),
            },
            {
              name: "ink-secondary",
              hex: colors.inkMuted.hex,
              cssVar: colors.inkMuted.cssVar,
              usage: "Secondary text, labels. Use for hierarchy, not decoration.",
              contrast: onPaper("--xco-ink-muted"),
            },
            {
              name: "ink-weak",
              hex: colorIn("light", "--xco-ink-weak"),
              cssVar: "--xco-ink-weak",
              usage: "Captions, annotations, placeholder text only.",
              contrast: onPaper("--xco-ink-weak"),
            },
          ].map((item) => (
            <div key={item.name}>
              <div
                className="h-32 flex flex-col justify-end p-4"
                style={{ backgroundColor: item.hex }}
              >
                <p className="font-mono text-[0.9375rem] leading-[1.6]" style={swatchLabel(item.hex)}>
                  {item.hex}
                </p>
                <p className="font-mono text-[0.9375rem] leading-[1.6]" style={swatchLabel(item.hex)}>
                  {item.contrast} on paper
                </p>
              </div>
              <div className="pt-3 space-y-1">
                <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                  {item.name}
                </p>
                <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                  {item.cssVar}
                </p>
                <p className="font-body text-[24px] text-xco-ink leading-[26px]">
                  {item.usage}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Semantic meanings */}
      <section>
        <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase mb-4">
          Semantic Meanings
        </h2>
        <p className="font-body text-[24px] text-xco-ink leading-[26px] mb-8 max-w-2xl">
          Six meanings, each with two channels: colour and shape. The shape is the primary
          identifier — colour reinforces but never substitutes. This ensures meaning is
          accessible regardless of colour vision.
        </p>
        <p className="font-body text-[24px] text-xco-ink leading-[26px] mb-8 max-w-2xl">
          Hue carries domain, never epistemic status. The meanings keep to that: they name
          what a thing does in a diagram, not how sure we are of it, so evidence status
          stays in line, label and source. Their colours are Field, Signal and Matter
          stops, never TRACE, and their shapes are line glyphs, never a domain&apos;s solid
          circle, square, triangle or diamond, so a meaning never reads as a domain.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {semanticMeanings.map((m) => {
            const textColor = onSwatch(m.hex);
            return (
              <div key={m.name}>
                <div
                  className="h-40 flex flex-col justify-between p-4"
                  style={{ backgroundColor: m.hex }}
                >
                  <span
                    className="text-[40px] leading-none font-body"
                    style={{ color: textColor }}
                  >
                    {m.shape}
                  </span>
                  <div>
                    <p
                      className="font-mono text-[0.9375rem] leading-[1.6]"
                      style={swatchLabel(m.hex)}
                    >
                      {m.hex}
                    </p>
                    <p
                      className="font-mono text-[0.9375rem] leading-[1.6]"
                      style={swatchLabel(m.hex)}
                    >
                      {m.shapeLabel} · {m.stop}
                    </p>
                  </div>
                </div>
                <div className="pt-4 space-y-1">
                  <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink capitalize">
                    {m.name}
                  </p>
                  <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
                    {m.cssVar}
                  </p>
                  <p className="font-body text-[24px] text-xco-ink leading-[26px]">
                    {m.usage}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 max-w-2xl">
          <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink">
            [rule] Always pair colour with its shape. A legend should list both the colour
            swatch and the shape symbol. Never ask the viewer to distinguish meanings by
            colour alone.
          </p>
        </div>
      </section>

      <NamedRoles />

      <Proportion />

      <Trace />

      <Highlights />

      <Routes />

      <section id="domains" className="scroll-mt-28">
        <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase mb-4">
          Domain Colour
        </h2>
        <p className="font-body text-[24px] text-xco-ink leading-[26px] mb-8 max-w-2xl">
          Four jurisdictions, and a shape apiece. The pale tint is a ground that ink sits on; the
          saturated value is a stroke, border or fill; and the <code className="font-code text-[0.9375rem]">-ink</code> token
          is the only form allowed to be text.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {DOMAINS.map((d) => (
            <div key={d.id}>
              <div className="h-24" style={{ background: `var(--domain-${d.id})`, borderBottom: "1px solid var(--rule)" }} />
              <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink flex items-center gap-2 mt-3">
                <Mark domain={d.id} size="sm" />
                {d.id} · {d.shape}
              </p>
              <p className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink-muted mt-1">{d.role}</p>
            </div>
          ))}
        </div>
        <p
          className="font-body text-[24px] text-xco-ink leading-[26px] mt-10 max-w-2xl px-6 py-5"
          style={{ borderLeft: "4px solid var(--domain-inst)", background: "color-mix(in srgb, var(--domain-inst) 9%, transparent)" }}
        >
          Colour cannot carry domain alone. Under deuteranopia, institutional and cultural collapse toward
          each other. So the shape channel is not decoration: it is what survives when hue is gone, in print
          and under forced colours.
        </p>
      </section>

      {/* Dark mode */}
      <section className="max-w-2xl pb-8">
        <h2 className="font-mono text-[0.9375rem] leading-[1.6] text-xco-ink tracking-widest uppercase mb-4">
          Inverse Register
        </h2>
        <p className="font-body text-[24px] text-xco-ink leading-[26px] mb-4">
          Dark mode is the cool deep field: Field 950 ground ({INVERSE_PAPER}) with
          chalk ink ({INVERSE_INK}). It exists as a reader preference (dark mode) and as an authored choice
          for high-contrast sections using <code className="font-code text-[0.9375rem]">data-mode="dark"</code>.
        </p>
        <p className="font-body text-[24px] text-xco-ink leading-[26px] mb-4">
          Semantic meanings, the named roles and the domain marks are fixed — they do not
          swap. Everything that is a ground or a text colour does: the four paper surfaces,
          the three inks, the ink-safe accents (dusk-ink, ocean-ink, teal-ink), the domain
          tints, grounds and inks, and the rule, border and grain tokens.
        </p>
        <div
          className="p-6 space-y-2"
          style={{ backgroundColor: INVERSE_PAPER, color: INVERSE_INK }}
        >
          <p className="font-mono text-[0.9375rem] leading-[1.6]">
            paper: {INVERSE_PAPER} — ink: {INVERSE_INK}
          </p>
          <p className="font-body text-[24px] leading-[26px]">
            Same type system. Same semantic colours. Inverted ground.
          </p>
        </div>
      </section>
    </div>
  );
}
