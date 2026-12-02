import Link from "next/link";
import { SYSTEM_VERSION } from "@/lib/design-tokens";
import { GRAMMAR_SOURCE } from "@/lib/polyphonic";
import {
  DocSection,
  DocThesis,
  Grain,
  ReadingProgress,
  ModeSwitch,
} from "@/components/doc";
import { Logo } from "@/components/xco";
import { instruments } from "@/lib/instruments";
import { allSections, sectionGroups } from "@/lib/sections";

const deckLink = {
  href: "https://claude.ai/artifact/EBDktYpuHA2aGQCdb94VXN",
  label: "xCO deck",
  meta: "Claude artifact",
};

type Href = { href: string; label: string };

const section = (href: string): Href => {
  const s = allSections.find((x) => x.href === href);
  if (!s) throw new Error(`No section at ${href}: check lib/sections.ts`);
  return { href, label: s.title };
};
const instrument = (href: string): Href => {
  const i = instruments.find((x) => x.href === href);
  if (!i) throw new Error(`No instrument at ${href}: check lib/instruments.ts`);
  return { href, label: i.label };
};

// Start from the thing being made: each route names the rules and the instrument.
const TASKS: { making: string; note: string; rules: Href[]; tools: Href[]; open?: boolean }[] = [
  { making: "A deck to be read", note: "A knowledge book: the whole argument, with sources, read alone.", rules: [{ href: "/publications#decks", label: "Publications: decks" }, section("/diagrams"), section("/tone")], tools: [{ href: deckLink.href, label: "xCO deck ↗" }] },
  { making: "A keynote for a stage", note: "One idea per slide; the speaker carries the argument.", rules: [{ href: "/publications#decks", label: "Publications: decks" }, section("/images"), section("/ascii")], tools: [] },
  { making: "A summary or one-pager", note: "One to three pages that stand on their own and invite a follow-up.", rules: [section("/publications"), section("/tone"), section("/diagrams")], tools: [instrument("/summary")] },
  { making: "A paper", note: "A long argument with its evidence: a web page that prints to A4.", rules: [{ href: "/publications#papers", label: "Publications: papers" }, section("/grammar"), section("/components")], tools: [] },
  { making: "A diagram", note: "Drawn from the grammar, so it can be checked.", rules: [section("/diagrams"), section("/grammar"), section("/colour")], tools: [] },
  { making: "An event or social card", note: "One card per format, with the logo, a template and an image.", rules: [section("/images"), section("/ascii"), section("/motion"), section("/logo")], tools: [instrument("/event-series")] },
  { making: "A picture for a page", note: "Choose by what it must do: inform, witness or set a state.", rules: [section("/images"), section("/ascii")], tools: [instrument("/photo"), instrument("/growth"), instrument("/chaos"), instrument("/asemic")] },
  { making: "Writing", note: "Plain where it is acted on; marked where it is unsure.", rules: [section("/tone"), section("/grammar"), section("/components")], tools: [instrument("/text-highlight")] },
  { making: "Code that uses the tokens", note: "Colours, type and spacing as files and prompts.", rules: [section("/colour"), section("/typography")], tools: [instrument("/design-export")] },
];

// What the next version of the guide has to settle (raised 1 Dec 2026).
const OPEN: { title: string; note: string; started?: Href }[] = [
  { title: "Generative motion: when, and when not", note: "Drafted: Motion says, surface by surface, when a generated field moves and when it stays still, waiting to be adopted.", started: section("/motion") },
  { title: "Decks and publications", note: "Margins, type scale and grids for fixed pages. The grid and type pages are written for the web. Drafted: Publications has rules for the summary, both kinds of deck, and papers, waiting to be adopted. The Summary instrument lays a summary out.", started: section("/publications") },
  { title: "Images and native diagrams", note: "Started: Images now says which picture to use and how each says what it is.", started: section("/images") },
  { title: "One system across media", note: "Web, decks, papers and cards should read as one thing, not as separate projects. Much of it is first opened on a phone, from a link in WhatsApp or Signal: the link preview, the PDF and the smallest text have to work there. Drafted: one page sets the media side by side, with a check to run before anything goes out.", started: section("/across-media") },
];

const LINK = "underline underline-offset-4 decoration-[var(--rule)] hover:decoration-current";

function Links({ items }: { items: Href[] }) {
  return (
    <>
      {items.map((l, i) => (
        <span key={l.href}>
          {i > 0 && <span className="text-xco-ink-muted"> · </span>}
          {l.href.startsWith("http")
            ? <a href={l.href} target="_blank" rel="noopener noreferrer" className={LINK}>{l.label}</a>
            : <Link href={l.href} className={LINK}>{l.label}</Link>}
        </span>
      ))}
    </>
  );
}

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen">
      <Grain />
      <ReadingProgress />

      <div className="fixed top-3.5 right-3.5 z-[200]">
        <ModeSwitch />
      </div>

      {/* ── Masthead ─────────────────────────────────────────────────
          A solid ink rule closes the masthead; every section below is
          separated by a hairline instead. */}
      <header
        className="doc-wrap pt-[76px] pb-[34px]"
        style={{ borderBottom: "1px solid var(--xco-ink)" }}
      >
        <div className="flex items-start gap-[18px] mb-[52px]">
          <Logo inline height={26} color="currentColor" label="xCO" className="text-xco-ink shrink-0" />
          <div className="doc-label pt-1 !text-[10px] !leading-[1.45]" style={{ letterSpacing: "0.14em" }}>
            Expanding<br />Civilizational Optionality
          </div>
        </div>

        <h1 className="doc-display text-xco-ink">The system is the document.</h1>

        <p className="doc-dek mt-[26px]">
          The living style guide for xCO. Start from what you are making: each route below names the
          rules that apply and the instrument that makes it. Or browse the system by group.
        </p>

        <nav aria-label="On this page" className="doc-label mt-[30px] !text-[10px] flex flex-wrap gap-x-5 gap-y-2">
          <a href="#making" className={LINK}>What are you making?</a>
          <a href="#system" className={LINK}>The system</a>
          <a href="#open" className={LINK}>Open questions</a>
          <a href="#deck" className={LINK}>Deck</a>
          <span>{SYSTEM_VERSION} · light and dark mode validated</span>
        </nav>
      </header>

      {/* ── 01 What are you making ─────────────────────────────────── */}
      <DocSection
        id="making"
        kicker="01 / Start here"
        title="What are you making?"
        intro={<p className="doc-intro-copy">Each route lists the rules first, then the instrument. A route marked open has rules still to be written.</p>}
      >
        <ol className="mt-10">
          {TASKS.map((t) => (
            <li key={t.making} className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-10 gap-y-2 py-5" style={{ borderTop: "1px solid var(--rule)" }}>
              <div>
                <p className="font-display text-[22px] leading-[28px] text-xco-ink">
                  {t.making}
                  {t.open && <a href="#open" className="doc-label !text-[9px] ml-3 align-middle">open ↓</a>}
                </p>
                <p className="doc-sans mt-1">{t.note}</p>
              </div>
              <div className="doc-sans space-y-1">
                <p><span className="doc-label !text-[9px] mr-2">Rules</span><Links items={t.rules} /></p>
                {t.tools.length > 0 && <p><span className="doc-label !text-[9px] mr-2">Instrument</span><Links items={t.tools} /></p>}
              </div>
            </li>
          ))}
        </ol>
      </DocSection>

      {/* ── 02 The system ───────────────────────────────────────────── */}
      <DocSection
        id="system"
        kicker="02 / The system"
        title="Four groups, every piece with a name you can type."
        intro={<p className="doc-intro-copy">The same four groups run along the top of every system page.</p>}
      >
        <div className="mt-10 space-y-12">
          {sectionGroups.map((g) => {
            const tools = instruments.filter((i) => i.group === g.id);
            return (
              <section key={g.id} aria-labelledby={`group-${g.id}`} className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-x-10 gap-y-4">
                <div>
                  <h3 id={`group-${g.id}`} className="doc-label !text-[11px] !text-xco-ink">{g.label}</h3>
                  <p className="doc-sans mt-2">{g.role}</p>
                </div>
                <div>
                  <ul className="doc-inv">
                    {g.sections.map(({ href, title, blurb }) => (
                      <li key={href}>
                        <Link href={href} className="group flex flex-wrap items-baseline gap-x-4 gap-y-1">
                          <span className="text-xco-ink group-hover:text-xco-ink-muted transition-colors">{title}</span>
                          <span className="doc-sans !text-[12px]">{blurb}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {tools.length > 0 && (
                    <p className="doc-sans mt-4">
                      <span className="doc-label !text-[9px] mr-2">Instruments</span>
                      <Links items={tools.map(({ href, label }) => ({ href, label }))} />
                    </p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </DocSection>

      {/* ── 03 Open questions ───────────────────────────────────────── */}
      <DocSection
        id="open"
        kicker="03 / Open questions"
        title="What the next version has to settle."
        intro={
          <p className="doc-intro-copy">
            These are not rules yet. A proposal for any of them goes on{" "}
            <Link href="/changes" className={LINK}>Changes</Link>, and stays provisional until someone adopts it.
          </p>
        }
      >
        <ol className="mt-10">
          {OPEN.map((o, i) => (
            <li key={o.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 py-5" style={{ borderTop: "1px solid var(--rule)" }}>
              <span className="doc-label !text-[10px] pt-1">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="font-display text-[20px] leading-[26px] text-xco-ink">{o.title}</p>
                <p className="doc-sans mt-1">
                  {o.note}
                  {o.started && <> <Link href={o.started.href} className={LINK}>{o.started.label} →</Link></>}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </DocSection>

      {/* ── 04 The move ─────────────────────────────────────────────── */}
      <DocSection
        id="move"
        kicker="04 / The move"
        title="Consistency from a grammar, not from sameness."
        intro={
          <>
            <p className="doc-intro-copy mb-[18px]">
              This guide states a rule, shows it applied, and names what it
              refuses. Where a rule is unsettled it is marked, not hidden.
            </p>
            <p className="doc-intro-copy">
              A palette expresses a brand; an encoding carries information, and
              can therefore be <em>wrong</em>. Everything here is built to be
              checkable.
            </p>
          </>
        }
      >
        <DocThesis>{GRAMMAR_SOURCE.maxim}</DocThesis>
      </DocSection>

      {/* ── 05 Deck — dark section ──────────────────────────────── */}
      <DocSection
        id="deck"
        kicker="05 / Deck"
        title="Where the system leaves the repo."
        register="inverse"
        intro={
          <p className="doc-intro-copy">
            The latest xCO deck, built in the system: why now, what xCO builds,
            the proof so far and the capital platform. Present from it, or take
            slides from it.
          </p>
        }
      >
        <div className="doc-hang mt-10">
          <a
            href={deckLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-baseline justify-between gap-4 py-4"
            style={{ borderTop: "1px solid var(--rule)" }}
          >
            <span className="font-display text-[20px] group-hover:text-xco-ink-muted transition-colors">
              {deckLink.label}
            </span>
            <span className="doc-label !text-[9px] shrink-0">{deckLink.meta} ↗</span>
          </a>
        </div>
      </DocSection>

      <footer className="doc-wrap flex flex-wrap justify-between gap-6 pt-[70px] pb-[100px]">
        <p className="doc-label">
          The system is the document · when a rule stops signalling something
          specific, remove it
        </p>
        <p className="doc-label">
          {GRAMMAR_SOURCE.title} {GRAMMAR_SOURCE.version} · {SYSTEM_VERSION}
        </p>
      </footer>
    </main>
  );
}
