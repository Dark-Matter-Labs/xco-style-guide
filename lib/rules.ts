// Which of the guide's rules are rules, which are recommendations, and how each
// is checked. One list feeds the Rules page and /rules.txt, the copy written for
// AI tools, so the two cannot drift. Draft, proposed in CH-33 after the brand
// check-in of 2 December 2026.

export type Level = "rule" | "recommended";

// gate: an automatic check that stops a merge. audit: an automatic report that
// flags but does not stop. review: a named person looks before it goes out.
export type Check = "gate" | "audit" | "review";

export type GuideRule = {
  area: string;
  text: string;
  level: Level;
  check: Check;
  href: string;
};

export const LEVELS: Record<Level, { label: string; means: string }> = {
  rule: {
    label: "Rule",
    means: "Must hold on everything that goes out under xCO. Breaking one needs a reason, written down, and a named person to agree.",
  },
  recommended: {
    label: "Recommended",
    means: "What good xCO work usually does. Leave it when the work is better for it, and say why if asked.",
  },
};

export const CHECKS: Record<Check, { label: string; means: string }> = {
  gate: { label: "Gate", means: "Checked automatically on every build of this site. A failure stops the merge." },
  audit: { label: "Audit", means: "Checked automatically, and reported. It does not stop anything." },
  review: { label: "Review", means: "A named person checks it before it goes out. No tool can." },
};

export const RULES: GuideRule[] = [
  // Layout
  { area: "Layout", text: "Every page and slide has a margin, and text stays inside it. Only a full-bleed picture crosses it.", level: "rule", check: "review", href: "/grid" },
  { area: "Layout", text: "Every slide except the covers carries its page number, and the number matches its place in the deck.", level: "rule", check: "review", href: "/publications#decks" },
  { area: "Layout", text: "Place things on the column grid. Repeated elements keep their places from page to page.", level: "recommended", check: "review", href: "/grid" },
  { area: "Layout", text: "Use the whole page. Lead the eye across and down, not along one line.", level: "recommended", check: "review", href: "/craft" },
  // Logo
  { area: "Logo", text: "Use the logo files from the Logo page. Never redraw, retype or recolour the logo, and keep its clear space.", level: "rule", check: "review", href: "/logo" },
  // Type
  { area: "Type", text: "Two faces with fixed jobs: serif for titles and statements, sans for everything else.", level: "rule", check: "review", href: "/typography" },
  { area: "Type", text: "No text smaller than the smallest size its medium allows.", level: "rule", check: "review", href: "/across-media" },
  // Colour
  { area: "Colour", text: "Text meets WCAG 2.2 AA contrast on its ground.", level: "rule", check: "gate", href: "/accessibility" },
  { area: "Colour", text: "Colour never carries meaning alone. Pair it with a shape, a line or a word.", level: "rule", check: "review", href: "/colour" },
  { area: "Colour", text: "One ember accent on a surface, at most.", level: "rule", check: "review", href: "/colour" },
  { area: "Colour", text: "The same thing keeps the same colour through a whole piece, and a key says what each colour means.", level: "recommended", check: "review", href: "/colour#choosing" },
  { area: "Colour", text: "Lead with light grounds. Keep dark for a moment: a cover, a pause, a statement.", level: "recommended", check: "review", href: "/colour#choosing" },
  // Pictures
  { area: "Pictures", text: "Every picture says what it is: a record, transformed, or generated. Say it in the alt text.", level: "rule", check: "review", href: "/images#status" },
  { area: "Pictures", text: "Never present a generated picture as a record. No AI photorealism of people, places or events.", level: "rule", check: "review", href: "/images" },
  { area: "Pictures", text: "When the point is the world as it is, use a real photograph, in its own colour.", level: "recommended", check: "review", href: "/images#photographs" },
  { area: "Pictures", text: "Draw an idea that recurs, such as a stack, a logic chain or a cascade, the same way every time.", level: "recommended", check: "review", href: "/diagrams" },
  { area: "Pictures", text: "A diagram has to add meaning the words do not. If it only fills space, cut it.", level: "recommended", check: "review", href: "/craft" },
  // Motion
  { area: "Motion", text: "Reduced motion shows the chosen still. Nothing flashes more than three times a second.", level: "rule", check: "review", href: "/motion" },
  // Words
  { area: "Words", text: "A person reads every word before it goes out.", level: "rule", check: "review", href: "/tone" },
  { area: "Words", text: "It names its version and its owner, and someone named signed it off.", level: "rule", check: "review", href: "/across-media#check" },
  { area: "Words", text: "Say the plain thing: “Contents”, not “Seven parts and an annex”. One label above a title, at most.", level: "recommended", check: "review", href: "/craft" },
  // Accessibility
  { area: "Accessibility", text: "On this site, every text colour pairing and focus ring is measured against WCAG 2.2 AA.", level: "rule", check: "gate", href: "/accessibility" },
  { area: "Accessibility", text: "Every page of this site is checked in a real browser for target size, alt text, control names, headings and reduced motion.", level: "rule", check: "audit", href: "/accessibility" },
];

export const AREAS = Array.from(new Set(RULES.map((r) => r.area)));

/** The rules as plain text, for a Claude project, a skill or a chat. */
export function rulesAsText(site: string): string {
  const lines = [
    "# xCO house style: rules and recommendations",
    "",
    `Source: ${site}/rules. Draft. Check the page for the current version before relying on this copy.`,
    "",
    "Follow every RULE. Follow a RECOMMENDED item unless the work is better without it, and say so when you leave one.",
    "When a rule and a request conflict, say so instead of breaking the rule quietly.",
    "",
  ];
  for (const area of AREAS) {
    lines.push(`## ${area}`, "");
    for (const r of RULES.filter((x) => x.area === area)) {
      lines.push(`- ${r.level === "rule" ? "RULE" : "RECOMMENDED"}: ${r.text} (${site}${r.href})`);
    }
    lines.push("");
  }
  lines.push("A person checks the result before it goes out. These rules get a draft close; they do not replace that check.", "");
  return lines.join("\n");
}
