// The guide's sections, in four groups. The system nav and the home page both
// read this list, so neither can drop, rename or reorder a section on its own.

export interface Section {
  href: string;
  /** Short, for the nav. */
  label: string;
  /** In full, for the home page. */
  title: string;
  blurb: string;
}

export interface SectionGroup {
  id: string;
  label: string;
  /** What the group is for, in one line. */
  role: string;
  sections: Section[];
}

export const sectionGroups: SectionGroup[] = [
  {
    id: "foundations",
    label: "Foundations",
    role: "What every surface is built from.",
    sections: [
      { href: "/logo", label: "Logo", title: "Logo", blurb: "Wordmark, lockups, clear space, export." },
      { href: "/brand-architecture", label: "Brands", title: "Brand architecture", blurb: "When Options and Studio lead, and what stays strict." },
      { href: "/typography", label: "Type", title: "Typography", blurb: "Display tight and negative, labels wide and positive." },
      { href: "/colour", label: "Colour", title: "Colour", blurb: "Field, Signal, Matter. Chalk paper, one ember." },
      { href: "/grid", label: "Grid", title: "Grid", blurb: "Golden ratio, Fibonacci spacing, 12 and 24 columns." },
      { href: "/publications", label: "Decks", title: "Publications", blurb: "The summary, decks to read or to present, and papers." },
    ],
  },
  {
    id: "imagery",
    label: "Imagery",
    role: "Pictures that inform, witness or set a state.",
    sections: [
      { href: "/images", label: "Images", title: "Images", blurb: "Choosing an image: diagram, photograph or generated field." },
      { href: "/diagrams", label: "Diagrams", title: "Diagrams", blurb: "Two line weights. Three node types." },
      { href: "/ascii", label: "ASCII", title: "ASCII", blurb: "Generated fields set in glyphs. Ground, never decoration." },
      { href: "/motion", label: "Motion", title: "Motion", blurb: "When a generated field moves, and when it stays still." },
    ],
  },
  {
    id: "voice",
    label: "Voice",
    role: "How xCO writes and marks what it knows.",
    sections: [
      { href: "/tone", label: "Tone", title: "Tone of voice", blurb: "Radical conjecture, held with care. Plain where it is acted on." },
      { href: "/grammar", label: "Grammar", title: "Polyphonic grammar", blurb: "Licences, operators, relations, release gates." },
      { href: "/components", label: "Components", title: "Components", blurb: "Marks, ports, callouts, epistemic tags." },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    role: "How the work gets made, checked and changed.",
    sections: [
      { href: "/across-media", label: "Media", title: "One system across media", blurb: "What holds on every surface, and what changes with the medium." },
      { href: "/rules", label: "Rules", title: "Rules and recommendations", blurb: "Which rules are rules, and who or what checks each one." },
      { href: "/accessibility", label: "Access", title: "Accessibility", blurb: "WCAG 2.2 AA, measured on every build." },
      { href: "/craft", label: "AI", title: "Designing with AI", blurb: "The tells of generated design, and what xCO does instead." },
      { href: "/changes", label: "Changes", title: "Changes", blurb: "Suggested changes stay provisional, and visible, until adopted." },
    ],
  },
];

export const allSections = sectionGroups.flatMap((g) => g.sections);
