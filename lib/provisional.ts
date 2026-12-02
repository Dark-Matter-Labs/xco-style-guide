// Provisional changes — suggested revisions, shown open to visible iteration.
//
// From the Polyphonic Communication Style Guide v8.1 §11B and the annotation
// contract: "an annotation that proposes a change keeps its target version and
// response state; an adopted revision creates a new version and preserves the
// previous words." This module makes that a working convention for the style
// guide, the wiki and the website. A suggested change is provisional until a
// named person adopts it, and it stays visible — with what it replaces —
// while it is open.
//
// The copy here is written in the plain register (lib/ste.ts), STE-flavoured.

import { highlightTokens, identityScales } from "@/lib/design-tokens";

export type ChangeStatus = "proposed" | "in-review" | "adopted" | "declined" | "superseded";

export const changeStatuses: { id: ChangeStatus; label: string; provisional: boolean; meaning: string }[] = [
  { id: "proposed", label: "Proposed", provisional: true, meaning: "Someone suggested the change. Nobody reviewed it yet." },
  { id: "in-review", label: "In review", provisional: true, meaning: "A named reviewer is reading the change. The current wording still applies." },
  { id: "adopted", label: "Adopted", provisional: false, meaning: "A named person accepted the change. It is the current version. The previous words stay in the record." },
  { id: "declined", label: "Declined", provisional: false, meaning: "A named person did not accept the change. The proposal and the reason stay in the record." },
  { id: "superseded", label: "Superseded", provisional: false, meaning: "A later change replaced this one. Follow the link to the newer record." },
];

export const isProvisional = (s: ChangeStatus) => changeStatuses.find((c) => c.id === s)!.provisional;
export const statusLabel = (s: ChangeStatus) => changeStatuses.find((c) => c.id === s)!.label;

/** The convention, as rules. Each is one instruction. */
export const provisionalRules = [
  { n: "01", rule: "Mark the change where it lives.", detail: "Show a suggested change at its target — the sentence, token, page or section. A log entry alone is not enough." },
  { n: "02", rule: "Say that it is provisional.", detail: "Write the status in words: [PROVISIONAL / proposed]. The lavender fill supports the label. It never carries the meaning alone." },
  { n: "03", rule: "Keep the previous wording visible.", detail: "Show what the change replaces, next to the proposal. A reader must see both to judge the change." },
  { n: "04", rule: "Name who proposed it, when and why.", detail: "Give a person or group, a date and one reason. Do not write “it was decided”." },
  { n: "05", rule: "Give a route to respond.", detail: "Link the pull request, comment thread or steward. An open change asks for a reply." },
  { n: "06", rule: "Adopt by a named decision.", detail: "Adoption creates a new version. Record who adopted it and when. Keep the previous words." },
  { n: "07", rule: "Keep declined and superseded changes.", detail: "Do not delete a proposal. Its record shows how the thinking moved." },
  { n: "08", rule: "Never present a provisional change as current.", detail: "Until adoption, the current wording applies. Say so where the two could be confused." },
] as const;

export interface ChangeRecord {
  id: string;
  title: string;
  /** Where the change lives — a page, token, section or address. */
  target: string;
  href?: string;
  status: ChangeStatus;
  proposedBy: string;
  date: string;
  why: string;
  /** What the change replaces, when there is a previous wording. */
  previous?: string;
  proposed?: string;
  /** Who decided, when, and any note. */
  decision?: string;
  respond?: { label: string; href: string };
}

const PR = (n: number) => ({ label: `PR #${n}`, href: `https://github.com/Dark-Matter-Labs/xco-style-guide/pull/${n}` });

/** The style guide's own change record. Newest first. */
export const changeLog: ChangeRecord[] = [
  {
    id: "CH-34",
    title: "Deck margins follow the core deck: 64 px on every side",
    target: "Foundations / Publications",
    href: "/publications#decks",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "CH-24 drew a 1920 × 1080 master with 89 px side and 55 px top and bottom margins, but the core deck, the deck people actually use, keeps its text 64 px from every edge. Robyn asked for narrow borders at the brand check-in. Two numbers for one thing meant every new deck had to pick one.",
    previous: "89 px left and right, 55 px top and bottom. Text column 1076 px, side column 632 px.",
    proposed: "64 px on every side, as in the core deck. The page number sits in the bottom margin, 24 px from the edge, on the right margin. The text column stays the golden split of the width inside the margins: 1107 px, with a 651 px side column and the same 34 px gutter.",
    decision: "Adopted by Gurden, 2 Dec 2026, to match the core deck (PR #94). The rest of CH-24 stays proposed.",
    respond: PR(94),
  },
  {
    id: "CH-33",
    title: "Rules and recommendations, and the house style as plain text for AI",
    target: "Practice / Rules",
    href: "/rules",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "At the brand check-in (Robyn, Gurden, Anahat, Prateek), cleaning up AI drafts was named as the main cost of the work. The guide is open on purpose, so a model has nothing firm to hold to, and nobody could say which rules must hold and which are advice.",
    previous: "Rules spread across pages, all worded alike. Nothing said which were strict, who checks them, or how to hand them to an AI tool.",
    proposed: "A Rules page in Practice. Each rule is marked as a rule (must hold, and breaking it needs a named person to agree) or a recommendation, and as gated, audited or reviewed. The same list is served as plain text at /rules.txt to paste into a Claude project, a skill or a chat. Designing with AI gains seven tells the team named, such as labels on labels, diagrams that fill space and colour with no logic.",
    decision: "Waiting for a named adopter. The meeting gave Gurden small rules for diagrams and layouts; which items are rules is Gurden's call, and colour and logo items follow Anahat's audit.",
    respond: PR(93),
  },
  {
    id: "CH-32",
    title: "Choosing colour: start from four, same thing same colour, lead with light",
    target: "Foundations / Colour",
    href: "/colour#choosing",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "The palette is a whole colour wheel (Martin's and Indy's combined), so a model cannot choose from it, and nothing keeps a colour meaning the same thing from slide to slide. Feedback Sarah gathered, and Robyn's, says the work reads as dark and fatalistic.",
    previous: "Scales, surfaces, semantic meanings and domain colours, with no guidance on which to reach for first.",
    proposed: "Six draft rules at the top of the Colour page: start from paper, ink, one Field blue and the Signal ember; the same thing keeps the same colour through a piece, with a key; no colour per part of xCO; lead with light grounds and keep dark for a moment; the most important thing gets the strongest colour; life comes from real photographs, not more swatches.",
    decision: "Waiting for a named adopter. Input to the colour audit Anahat is leading; the palette and a light mode beyond orange and blue are hers, and these rules change with them.",
    respond: PR(93),
  },
  {
    id: "CH-31",
    title: "Real photographs, in their own colour, for the world as it is",
    target: "Imagery / Images",
    href: "/images#photographs",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "At the brand check-in Robyn asked for real-world images, for vitality and life, and said black-and-white photographs read as death. The core deck already shows Earthrise in colour, which the old rule forbade.",
    previous: "Every photograph had to be halftoned (our own) or tritoned (outside ones). The planet was the halftone globe. Illustrations were not mentioned.",
    proposed: "A real photograph in its own colour, credited and dated, is the first choice when the point is the world as it is. Halftone and tritone become choices, for texture or to make mixed photographs sit together. Never turn a photograph of living things grey. Stock photography stays out. Illustrations are drawn by a person; AI draws diagrams. ASCII is named as xCO's main generated texture.",
    decision: "Waiting for a named adopter.",
    respond: PR(93),
  },
  {
    id: "CH-30",
    title: "Motion shows a live field beside its chosen still",
    target: "Imagery / Motion",
    href: "/motion#demo",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "The Motion page described its rules but did not show one working. A reader had to imagine what a chosen still is, or a loop that ends where it began.",
    previous: "Rules, a surface-by-surface table and measurements, with no moving example.",
    proposed: "A storm ASCII field beside its chosen still. At rest they are the same frame. Play runs one 8-second loop, which can be stopped and ends on the frame it began. Under reduced motion it does not move. The ASCII page and the demo share one painter and one still phase, so the two cannot drift apart.",
    decision: "Adopted by Gurden, 2 Dec 2026 (merged in PR #89). It illustrates CH-27, which is still proposed: if those rules change, the demo changes with them.",
    respond: PR(89),
  },
  {
    id: "CH-29",
    title: "Link previews: the guide shows a card when shared",
    target: "Site / link previews",
    href: "/",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "The team's asset input asked for things that work when shared on phones. A link to the guide in WhatsApp, Signal, Slack or LinkedIn showed only a title and description, with no image.",
    previous: "Title and description only. No Open Graph or Twitter card image.",
    proposed: "A 1200 × 630 preview card: the xCO mark with the orange x, “Living style guide” in Untitled Serif, the address and the Dark Matter Labs endorsement strip. npm run og redraws it from the logo geometry, and fails above 250 KB, because WhatsApp drops preview images over about 300 KB.",
    decision: "Adopted by Gurden, 2 Dec 2026 (merged in PR #80). Logged afterwards.",
    respond: PR(80),
  },
  {
    id: "CH-28",
    title: "One system across media: constants, a side-by-side table and a check",
    target: "Practice / One system across media",
    href: "/across-media",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "The website, decks and papers are in four or five styles. The rules for each medium now exist, but on separate pages, so nobody could see them side by side or check a new asset against all of them.",
    proposed: "A page in Practice. It lists what never changes (the logo, two faces and their jobs, type behaviour, colour and one ember, proportion, pictures, motion, voice, epistemic marks). It sets every medium side by side: canvas, margin, title, text, smallest text, ground and motion. It ends with an eight-point check to run before anything goes out, including opening the link on a phone from a chat. It names three gaps it does not settle.",
    decision: "Waiting for a named adopter. It restates the figures of CH-23, CH-24, CH-25 and CH-27, and reads CH-21 and CH-22, all still proposed.",
    respond: PR(86),
  },
  {
    id: "CH-27",
    title: "Generative motion: when a field moves, and when it stays still",
    target: "Imagery / Motion",
    href: "/motion",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "What the guide said about motion was spread across the ASCII page, the x's rules, the motion accessibility rule and the deck rules, and none of it said when a generated field should not move at all.",
    proposed: "A Motion page in the Imagery group. Motion answers the reader, the speaker, or a feed that moves anyway; otherwise a field is a chosen still. Surface by surface: web fields follow scroll and settle under text; cards loop for 8 seconds at 30 fps; keynotes move only behind hold slides; diagrams, summaries, knowledge books, papers, email and chat do not move. Nothing unprompted runs past five seconds without a pause, nothing flashes more than three times a second, and one thing moves at a time.",
    decision: "Waiting for a named adopter.",
    respond: PR(85),
  },
  {
    id: "CH-26",
    title: "A Summary instrument that lays the summary out to the Publications rules",
    target: "Instruments / Summary, home page",
    href: "/summary",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "The team's input on xCO's core external assets named the summary the biggest gap. CH-23 gives its rules, but nobody can make one from the guide yet.",
    previous: "The home page's summary route listed rules and no instrument.",
    proposed: "A Summary instrument. It fills the CH-23 page in its order: masthead, claim, why now, what we do, proof so far, next step, footer. It adds word budgets for each part. Page two holds what we do not know yet and terms in plain words. Page three holds sources and about. Every field is checked against the plain register, the banned words and US spelling, and each A4 page is checked to fit. The page says draft until it names an owner and a sign-off. It saves an A4 PDF, or copies Markdown.",
    decision: "Waiting for a named adopter. It depends on CH-23, and reads CH-21 and CH-22 while those are still proposed. The word budgets and pages two and three are first guesses.",
    respond: PR(82),
  },
  {
    id: "CH-25",
    title: "Papers: one shape for long arguments",
    target: "Foundations / Publications",
    href: "/publications#papers",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "The three papers published so far are web pages built three ways. They label versions as “reading v1”, “v8” and “Draft v0.3”; one has a numbered reference list; none names its authors, says how to cite it, or prints cleanly.",
    proposed: "A paper is a web page first and prints to A4 on the summary's grid. Every paper carries a header with status, version, date and named authors; the claim in one sentence and an abstract of 150 words at most; numbered sections, two levels deep; numbered references linked both ways; epistemic tags beside claims; numbered, captioned figures; and back matter with changes, how to cite, licence and owner.",
    decision: "Waiting for a named adopter.",
    respond: PR(84),
  },
  {
    id: "CH-24",
    title: "Two kinds of deck: the knowledge book and the keynote",
    target: "Foundations / Publications",
    href: "/publications#decks",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "A deck read alone and a deck presented on stage need opposite things: one must stand without a speaker, the other must not compete with one. The guide had no rules for slides beyond a 16:9 canvas on the Grid page.",
    proposed: "Decide first which deck you are making. A knowledge book is read alone: sentence titles, up to about 120 words a slide, sources beside each claim, body at 28 px. A keynote is spoken over: one idea per slide, 15 words at most, nothing the room must read below 40 px, light or dark ground. Both share one 1920 × 1080 master with 89 px and 55 px margins. A keynote is never sent on its own.",
    decision: "Waiting for a named adopter.",
    respond: PR(83),
  },
  {
    id: "CH-23",
    title: "Rules for the one-to-three-page summary",
    target: "Foundations / Publications",
    href: "/publications",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-12-02",
    why: "The team named the short summary the biggest gap among xCO's public materials, and most readers open it on a phone from a chat. The guide's grid and type pages were written for the web and said nothing about fixed pages.",
    proposed: "A new Publications page. The summary is A4, one to three pages, with 21 mm margins, a 55 mm side column and a 105 mm text column. Body at 11 pt and nothing below 8 pt. A fixed order: masthead, claim, why now, what we do, proof so far, next step, footer. Ten rules, two of which depend on CH-21 and CH-22.",
    decision: "Waiting for a named adopter.",
    respond: PR(81),
  },
  {
    id: "CH-22",
    title: "Every public asset has one home, one owner and one named sign-off",
    target: "Practice / Changes",
    href: "/changes",
    status: "proposed",
    proposedBy: "Dino",
    date: "2026-12-02",
    why: "Raised in the team's input on xCO's core external assets, logged by Gurden. The website, decks and papers are in four or five styles, partly because each exists in several copies with no owner.",
    proposed: "The guide keeps a short register of public assets: the website, the deck, the summary, the papers. Each has one home, one owner, and one named person who signs it off before it goes out. Everything else is a working draft. The same rule this page already applies to the guide: nothing is adopted without a name.",
    decision: "Waiting for a named adopter.",
    respond: PR(79),
  },
  {
    id: "CH-21",
    title: "Every risk is paired with the future it protects",
    target: "Voice / Tone",
    href: "/tone",
    status: "proposed",
    proposedBy: "Robyn",
    date: "2026-12-02",
    why: "Raised in the team's input on xCO's core external assets, logged by Gurden. Material that dwells on cascading risk and volatility, with no picture of what xCO works towards, reads as alarm, not as a case for action.",
    proposed: "Where a page, slide or paper names a risk, it also names the future that acting on it keeps open, as concretely as the risk itself. Coined terms get a plain explanation the first time they appear.",
    decision: "Waiting for a named adopter.",
    respond: PR(79),
  },
  {
    id: "CH-20",
    title: "An Imagery group, and a home page that starts from the task",
    target: "Home page / navigation / Images, Diagrams, ASCII, Designing with AI",
    href: "/images",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-12-01",
    why: "Diagrams, ASCII and Designing with AI each said something about pictures, but not the same thing or in the same way. The home page listed fourteen sections and ten instruments with no way in from the job at hand, and the nav ran off narrow screens.",
    previous: "A flat nav of thirteen sections. A home page of domain colour, a flat section list and a separate instrument grid. No page for photographs or for choosing a picture.",
    proposed: "Four groups (Foundations, Imagery, Voice, Practice) in the nav and on the home page, each with its instruments. The home page opens with “What are you making?” and lists the open questions for the next version. A new Images page holds “Choosing an image”, image status and seven rules. Images, Diagrams and ASCII open the same way: use it for, not for, instrument. Domain colour moves to the Colour page.",
    decision: "Adopted by Gurden, 1 Dec 2026. The wording of the seven Images rules is a first draft, read off the event cards' image status and the existing pages. Reply on the pull request to change it.",
    respond: PR(77),
  },
  {
    id: "CH-19",
    title: "Three instruments retired; Image Treatment becomes Photo",
    target: "Instruments",
    href: "/photo",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-12-01",
    why: "Three Regimes, Paper Cover and Image Treatment were no longer used. Only Image Treatment's photo upload still earned its place.",
    previous: "Ten instruments, including Three Regimes (Structure, Field, Territory), Paper Cover, and Image Treatment with diagram and photo sources.",
    proposed: "Eight instruments. Photo keeps the upload (up to four images, each at its own aspect ratio) with halftone and tritone. The regimes mark, option field and territory stay as Event Series embeds. Old links redirect.",
    decision: "Adopted by Gurden, 1 Dec 2026.",
    respond: PR(77),
  },
  {
    id: "CH-18",
    title: "Logo lockups, clear space in x units, and light and dark modes",
    target: "Logo / clear space, variants, lockups; every page that names a mode",
    href: "/logo#lockups",
    status: "proposed",
    proposedBy: "Anahat",
    date: "2026-11-25",
    why: "The logo page had no visible clear-space logic, and said clear space was the x-height while the files carried 30 units. Lockups with Dark Matter Labs and with projects were made case by case. The two modes were called Paper and Ink, which readers had to translate to light and dark.",
    previous: "Clear space “equals the x-height” (files padded 30). Three variants: ink, paper, dusk operator. Two lockups: descriptor and DML-endorsed. The x’s feet dip 4.02 below the baseline. Modes named Paper and Ink.",
    proposed: "Clear space is ½x, from the ink, drawn on the page. Four variants: light and dark, each with an orange x. The x lifted 4.02 units, the overhang of its cut feet, so its lowest tips touch the baseline: bottom-aligned with the C and O. Lockups: stack, horizontal, DML-endorsed stack, xCO with DML, xCO × project, with a partner zone. Modes named light and dark everywhere; paper and ink stay as colour names.",
  },
  {
    id: "CH-17",
    title: "Options and Studio may lead, endorsed as an xCO group",
    target: "Brand architecture",
    href: "/brand-architecture",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-11-25",
    why: "xCO Options and xCO Studio had group marks but no rule for when they speak as xCO and when under their own name.",
    previous: "No rule. Group marks were chat avatars only.",
    proposed: "Both are xCO groups, not brands. Each may lead with its own name, with an endorsement strip, “an xCO group” and the logotype, in a zone of its own, as DML endorses xCO; xCO leads funder decks. The logotype, Untitled, the colour rule, the a11y gate and change records are strict. Palette registers and visual modes are recommended. Neither has a mark beyond its group avatar.",
    decision: "Adopted by Gurden, 25 Nov 2026.",
  },
  {
    id: "CH-16",
    title: "Dark Matter Labs shows in an endorsement strip, apart from the mark",
    target: "Logo / Dark Matter Labs",
    href: "/logo#dark-matter-labs",
    status: "adopted",
    proposedBy: "Gurden, from team feedback (Darko, Prateek)",
    date: "2026-11-25",
    why: "Darko could not tell which part of the logo was the logo, DML or xCO. Prateek asked for both: xCO at the centre, but DML holds the brand value today. Four options were drawn on real surfaces: two zones, side by side, an attached endorsement, and a clean mark with a detached strip.",
    previous: "One attached lockup: the descriptor, then \u201cAn initiative of\u201d and DM\u2019s lockup at a quarter of cap height, stacked under the mark. Elsewhere, DML was plain text or absent.",
    proposed: "The xCO mark stands alone. DML appears in an endorsement strip, \u201cAn initiative of\u201d and DM\u2019s own lockup on one line, set in a different zone: footer, back cover, colophon, a signature\u2019s last line. DM\u2019s stamp at least 16px on screen and 6mm in print; below that, xCO alone. The attached lockup stays as a fallback.",
    decision: "Adopted by Gurden, 25 Nov 2026 (option C + A).",
    respond: PR(70),
  },
  {
    id: "CH-15",
    title: "ASCII fields get their own section",
    target: "ASCII",
    href: "/ascii",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-11-25",
    why: "The optionality site and the event cards already use ASCII fields, but the guide said nothing about them. The rules are read off those two implementations.",
    proposed: "A new ASCII page: the density ramp, the six fields, and nine rules. Glyphs are set in Untitled Sans on a square cell, with no solid blocks and one ember accent. The field stays quiet behind text, it is ground and not content, and it is never decoration.",
    decision: "Adopted by Gurden, 25 Nov 2026, by merging PR #72. Rule 09 (no ASCII lettering, logos or box-drawing frames) is this guide's reading, not observed practice. Reply on the PR to change it.",
    respond: PR(72),
  },
  {
    id: "CH-14",
    title: "One colour system: 8.1, with Martin's names as roles",
    target: "Colour / every page that names a colour",
    href: "/colour",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-11-25",
    why: "The colour page showed two vocabularies for the same five colours: the 8.1 scales and a separate diagram palette. It also said colour is syntax and never to mix registers, while the grammar and the diagram kit treat colour as a declared affordance and put a Signal risk node beside Field nodes.",
    previous: "8.1 scales plus a separate diagram palette (navy, ocean, teal, sand, dusk). “Colour here is syntax.” “Never mix registers within a single diagram.”",
    proposed: "One system, the 8.1 scales. navy, ocean, teal, sand and dusk are Martin Perrow / In Studio's role names on 8.1 stops; their May 2026 hues stay as lineage only. Colour is an affordance, declared in each key. One field, one signal replaces the register rule. The grammar mirrors 8.1's grammar, never its palette.",
    decision: "Adopted by Gurden, 25 Nov 2026, with D10 and D11. Indy to confirm as the owner of 8.1. Martin to be told and credited for the names.",
    respond: PR(69),
  },
  {
    id: "CH-13",
    title: "One weight: Untitled at 400",
    target: "Typography / weights",
    href: "/typography",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-11-24",
    why: "Only Untitled Sans 400 ships, but the tokens listed a 500 and every label asked for it. The browser could not show it, so the system described a weight it did not have.",
    previous: "Untitled Sans 400 and 500 (medium); labels set in medium.",
    proposed: "Untitled at 400 only. Hierarchy comes from size, case and tracking, never weight.",
    decision: "Adopted by Gurden, 24 Nov 2026 (D18).",
  },
  {
    id: "CH-12",
    title: "PNG exports set in Untitled, not DM Mono",
    target: "Typography / the PNG export",
    href: "/typography",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-11-24",
    why: "Labels are Untitled Sans, but every PNG from the instruments and the logo downloads set its text in DM Mono, the one face the rasteriser could load. The export now uses the licensed faces the site already serves.",
    previous: "PNG exports render all text in DM Mono, fetched from Google Fonts, until the rasteriser can load Untitled.",
    proposed: "PNG exports render in Untitled Sans and Untitled Serif, decoded from the site's own web fonts. Characters Untitled lacks fall back to Noto, one glyph at a time. DM Mono is for code only.",
    decision: "Adopted by Gurden, 24 Nov 2026 (F01).",
  },
  {
    id: "CH-11",
    title: "Exports may carry a time print: a faint asemic watermark of the minute they were made",
    target: "Logo / Watermark",
    href: "/logo#watermark",
    status: "proposed",
    proposedBy: "Indy",
    date: "2026-11-24",
    why: "Every snapshot that leaves the instruments carries a mark of its moment. The marks are grown from its own words, and the minute is printed in words beside them.",
    previous: "The full logo may appear at about 7% as a decorative footer watermark, cropped by a corner, never at a size where it must be read.",
    proposed: "Exports from the instruments may also carry a time print: an asemic sheet at about 6%, grown from the artwork's own words and seeded by the minute it was made, with that minute printed along one edge. It is decorative and proves nothing.",
    decision: "Waiting for a named adopter.",
    respond: PR(56),
  },
  {
    id: "CH-10",
    title: "The logotype's parts may be used as marks in the asemic script",
    target: "Logo / Misuse",
    href: "/asemic",
    status: "proposed",
    proposedBy: "Gurden",
    date: "2026-11-24",
    why: "The asemic script gives xCO's language personality and character. Its beads are the logotype's O and C, and the x in dusk opens the thread.",
    previous: "Don't reflow it. Never re-space, stack, or reorder the glyphs.",
    proposed: "The O, the C with its 100° aperture, and the x may appear as marks in the asemic script on /asemic. The logotype itself does not change.",
    decision: "Waiting for a named adopter.",
    respond: PR(54),
  },
  {
    id: "CH-09",
    title: "The x may rest as Dino in d.INO; the logo may sit faint as a watermark",
    target: "Logo / x as operator",
    href: "/logo/x#dino",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-11-19",
    why: "d.INO was made by xCO and needs its own identity in the same family. Dino, d.INO's guide, is redrawn from the x, so a person who knows one knows the other.",
    previous: "The x may leave the mark as operator, under the rules on /logo/x. At rest it is always the logo's x, in place.",
    proposed: "Inside d.INO products the x may rest as Dino: its arms grow into legs, tail and neck, and a small x at the crossing, the heart, is the logo's x at rest. The full logo may also appear at about 7% as a decorative footer watermark, cropped by a corner, never at a size where it must be read.",
    decision: "Adopted by Gurden, 19 Nov 2026.",
  },
  {
    id: "CH-08",
    title: "The x may leave the mark",
    target: "Logo / Misuse",
    href: "/logo/x",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-11-16",
    why: "The x is the operator in the logotype. On the website it can act on the page — keep the reader's place, frame, walk and expand — under fixed rules.",
    previous: "Don't reflow it. Never re-space, stack, or reorder the glyphs.",
    proposed: "The x may leave the mark as operator, under the rules on /logo/x. At rest it is always the logo's x, in place.",
    decision: "Adopted by Gurden, 24 Nov 2026.",
  },
  {
    id: "CH-07",
    title: "The plain register — STE by licence",
    target: "Tone of voice / the plain register",
    href: "/tone#plain-register",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-10-06",
    why: "Decision text, instructions and agent prompts must not be misread. Simplified Technical English removes the main causes of misreading.",
    proposed: "Strict STE for Decision text. STE-flavoured for Explanation. Encounter writing exempt.",
    decision: "Adopted by Gurden, merged 2026-10-06.",
    respond: PR(36),
  },
  {
    id: "CH-06",
    title: "Provisional changes, open to visible iteration",
    target: "Changes / the convention",
    href: "/changes",
    status: "adopted",
    proposedBy: "Gurden",
    date: "2026-10-06",
    why: "Suggested changes to the guide, the wiki and the website must show their status and what they replace.",
    decision: "Adopted by Gurden, merged 2026-10-06.",
    respond: PR(36),
  },
  {
    id: "CH-05",
    title: "PB-1 highlight placements",
    target: "Grammar / Proof block / PB-1",
    href: "/grammar/proof",
    status: "proposed",
    proposedBy: "Style guide (authored reading)",
    date: "2026-10-05",
    why: "The 8.1 source file was not available to confirm which phrases carry each highlight role. The roles follow the 8.1 key. The placements are this site's reading.",
    decision: "Closed by Gurden, 24 Nov 2026, in the year-end clean-up. Indy's review was not received.",
    respond: PR(35),
  },
  {
    id: "CH-04",
    title: "Grammar synced to the style guide v8.1",
    target: "Grammar",
    href: "/grammar",
    status: "adopted",
    proposedBy: "Indy",
    date: "2026-10-05",
    why: "v8.1 adds seven references, the page and margin, the proof block, the situated atlas, material worlds and reusable patterns.",
    previous: "Polyphonic Grammar v6.1",
    proposed: "Polyphonic Grammar v8.1",
    decision: "Merged 2026-10-05.",
    respond: PR(35),
  },
  {
    id: "CH-03",
    title: "The v8.1 palette — Field, Signal, Matter",
    target: "Colour / every token",
    href: "/colour",
    status: "adopted",
    proposedBy: "Indy",
    date: "2026-10-05",
    why: "v8.1 sets one colour contract from three identity scales.",
    previous: "paper #f4f1e9 · ink #20201e · dusk #ff5a00",
    proposed: "paper #F6F1E5 · ink #101F24 · dusk #F47743",
    decision: "Adopted in chat, merged 2026-10-05.",
    respond: PR(34),
  },
  {
    id: "CH-02",
    title: "Writing practice — five habits before a text goes out",
    target: "Tone of voice / writing practice",
    href: "/tone#writing-practice",
    status: "adopted",
    proposedBy: "Sarah, with Indy's caveat on attribution",
    date: "2026-10-05",
    why: "Team feedback on brevity, audience, attribution, positionality and a critical pause in AI-assisted drafting.",
    decision: "Adopted and merged 2026-10-05. The open item, Sarah to confirm how she is credited, was closed by Gurden, 24 Nov 2026, in the year-end clean-up.",
    respond: PR(33),
  },
  {
    id: "CH-01",
    title: "Voice principles — “Radical conjecture, held with care.”",
    target: "Tone of voice / voice principles",
    href: "/tone",
    status: "adopted",
    proposedBy: "Indy",
    date: "2026-10-05",
    why: "Indy drafted how xCO's voice should change.",
    decision: "Adopted and merged 2026-10-05. The open item, Indy to review the integrated page, was closed by Gurden, 24 Nov 2026, in the year-end clean-up.",
    respond: PR(31),
  },
];

// ── Exports for the wiki and the website ─────────────────────────────

const provisionalFill = highlightTokens.find((h) => h.id === "provisional")!;

/** How one change reads in Markdown — a pattern for the wiki. */
export function changeMarkdown(c: ChangeRecord): string {
  const head = `> **[${isProvisional(c.status) ? "PROVISIONAL" : "RECORD"} / ${statusLabel(c.status).toLowerCase()}]** ${c.id} · ${c.target} · proposed by ${c.proposedBy} · ${c.date}`;
  return [
    head,
    ">",
    c.previous && c.proposed ? `> ~~${c.previous}~~ → **${c.proposed}**` : c.proposed ? `> **${c.proposed}**` : null,
    c.previous || c.proposed ? ">" : null,
    `> Why: ${c.why}`,
    c.decision ? `> Decision: ${c.decision}` : null,
    c.respond ? `> Respond: [${c.respond.label}](${c.respond.href})` : null,
  ]
    .filter((l): l is string => l !== null)
    .join("\n");
}

/** The convention as Markdown, with a blank template for wiki pages. */
export function provisionalMarkdown(): string {
  return [
    "## Provisional changes — open to visible iteration",
    "",
    "A suggested change is provisional until a named person adopts it. Show it where it lives, with what it replaces.",
    "",
    ...provisionalRules.map((r) => `${Number(r.n)}. **${r.rule}** ${r.detail}`),
    "",
    "### Statuses",
    "",
    ...changeStatuses.map((s) => `- **${s.label}**${s.provisional ? " (provisional)" : ""} — ${s.meaning}`),
    "",
    "### Template",
    "",
    "```markdown",
    "> **[PROVISIONAL / proposed]** CH-00 · <page or section> · proposed by <name> · <YYYY-MM-DD>",
    ">",
    "> ~~<current wording>~~ → **<proposed wording>**",
    ">",
    "> Why: <one reason>",
    "> Respond: [<pull request or thread>](<link>)",
    "```",
    "",
  ].join("\n");
}

/** The instruction an agent follows when it suggests a change to a wiki page. */
export function provisionalPrompt(): string {
  return [
    "SUGGESTED CHANGES ARE PROVISIONAL:",
    "- Do not overwrite the current wording. Show your change as a provisional block at its target.",
    "- Use this form: “> **[PROVISIONAL / proposed]** <id> · <target> · proposed by <agent or person> · <date>”, then “~~current~~ → **proposed**”, then “Why:” with one reason.",
    "- Keep the current wording visible. Do not delete it.",
    "- Do not mark a change adopted. Only a named person adopts a change.",
  ].join("\n");
}

/** A website pattern: semantic del/ins with a status label in words. */
export const provisionalHTML = `<aside class="xco-change" data-status="proposed" aria-label="Provisional change CH-00">
  <p class="xco-change__label">[PROVISIONAL / proposed] CH-00 · proposed by Indy · 2026-10-06</p>
  <p>
    <del class="xco-change__previous">The current wording.</del>
    <ins class="xco-change__proposed">The proposed wording.</ins>
  </p>
  <p class="xco-change__why">Why: one reason, in one sentence.</p>
  <a class="xco-change__respond" href="#">Respond to this change</a>
</aside>`;

export function provisionalCSS(): string {
  return `.xco-change {
  border-left: 2px dashed ${identityScales.field[600]};
  padding: .75rem 1rem;
  margin-block: 1rem;
}
.xco-change__label { font: .75rem/1.5 "Untitled Sans", system-ui, sans-serif; letter-spacing: .04em; }
.xco-change__previous { color: ${identityScales.matter[700]}; text-decoration-thickness: 1px; }
.xco-change__proposed {
  text-decoration: none;
  color: ${identityScales.matter[900]};
  background: ${provisionalFill.hex}; /* 8.1 local role: provisional state */
  padding: .04em .17em;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}
.xco-change__previous::before { content: "Current: "; font-style: italic; }
.xco-change__proposed::before { content: "Proposed: "; font-style: italic; }
.xco-change[data-status="adopted"] { border-left-style: solid; }
.xco-change[data-status="adopted"] .xco-change__proposed { background: none; }`;
}
