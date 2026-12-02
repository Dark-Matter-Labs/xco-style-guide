// The summary instrument: the one-to-three-page summary, built to the draft
// rules on Publications (CH-23). The team's input on xCO's core external
// assets (round one closed 30 Nov 2026) named the summary the biggest gap.
//
// This file holds what the page is made of, its word budgets and its checks.
// It reads the rules the guide already has:
//   - Publications (CH-23): A4, 21 mm margins, a 55 mm side column for
//     labels and tags, a 105 mm text column, body 11 pt, nothing below 8 pt,
//     a fixed order, one picture at most, one ember accent at most.
//   - Voice: the plain register, STE-flavoured (lib/ste.ts), the banned
//     words, US spelling and the uncertainty markers (lib/design-tokens.ts).
//   - CH-21: every risk is paired with the future it protects, and coined
//     terms are explained (proposed, Robyn).
//   - CH-22: one owner and one named sign-off (proposed, Dino).
//
// What this file adds, and the team has not agreed: the word budgets, and
// what pages two and three hold (CH-26, proposed).

import { bannedWords, spellingCorrections, uncertaintyMarkers } from "@/lib/design-tokens";
import { steLint } from "@/lib/ste";

export type Marker = "sourced" | (typeof uncertaintyMarkers)[number]["id"];

export interface Move { title: string; text: string }
export interface Proof { claim: string; marker: Marker; source: string }
export interface Term { term: string; plain: string }

export interface Summary {
  pages: 1 | 2 | 3;
  ground: "white" | "chalk";
  // Masthead
  series: string;
  // Claim
  title: string;
  claim: string;
  // Why now
  risk: string;
  future: string;
  // What we do: moves, or a diagram, or both
  moves: Move[];
  figure: boolean;
  figureRisk: string;
  figureResponse: string;
  figureFuture: string;
  // Proof so far
  proof: Proof[];
  // Next step
  nextStep: string;
  contact: string;
  link: string;
  // Footer
  owner: string;
  signedOff: string;
  date: string;
  version: string;
  // Page two
  unknowns: string;
  terms: Term[];
  // Page three
  sources: string;
  about: string;
}

/** Word budgets: the page fits because each part has one. First guesses (CH-26). */
export const limits = {
  title: 10,
  claim: 30,
  risk: 55,
  future: 55,
  moveTitle: 5,
  moveText: 25,
  figureLabel: 3,
  proof: 22,
  nextStep: 25,
  unknowns: 80,
  termPlain: 30,
  about: 70,
} as const;

export const MOVES = { min: 2, max: 4 };
export const PROOF = { min: 3, max: 5 };
export const MAX_TERMS = 8;

/** What each page holds. Page one follows the Publications order; two and three are proposed here. */
export const anatomy: { page: 1 | 2 | 3; title: string; parts: { name: string; rule: string }[] }[] = [
  {
    page: 1,
    title: "The page that travels",
    parts: [
      { name: "Masthead", rule: "The xCO logo and, if there is one, the series." },
      { name: "Claim", rule: "The title, then what xCO is and why it matters, in one sentence. It sits in the top third: the part a chat preview shows." },
      { name: "Why now", rule: "The risk, and beside it the future acting on it keeps open, as concrete as the risk (CH-21)." },
      { name: "What we do", rule: "Two to four moves in plain words, a diagram, or both. One picture at most." },
      { name: "Proof so far", rule: "Three to five lines that can be checked. The side column says how sure each one is." },
      { name: "Next step", rule: "What the reader can do, a named person, and a link written out in full." },
      { name: "Footer", rule: "Owner, date and version. Until it is signed off, every page says draft (CH-22)." },
    ],
  },
  {
    page: 2,
    title: "The working",
    parts: [
      { name: "What we do not know yet", rule: "The open questions, plainly. Uncertainty is content." },
      { name: "Terms", rule: "Every coined term on page one, in plain words (CH-21)." },
    ],
  },
  {
    page: 3,
    title: "Sources and about",
    parts: [
      { name: "Sources", rule: "One per line, in full, so the PDF works on paper." },
      { name: "About", rule: "Who xCO is, in a few lines." },
    ],
  },
];

// ── The sample ───────────────────────────────────────────────────────
// Placeholder text in the shape of a real summary. It says it is a
// placeholder, and every claim in it is marked, so nobody can take it for
// xCO's position.

export const SAMPLE: Summary = {
  pages: 2,
  ground: "white",
  series: "Summary",
  title: "Keep the futures we will need within reach.",
  claim: "Placeholder: one sentence that says what xCO is and why it matters now, for a reader who reads nothing else.",
  risk: "Placeholder. Shocks now arrive in cascades. When one system fails, the options others relied on can close with it. [hypothesis]",
  future: "Placeholder. Places with more than one way to meet their needs, so one failure costs one option, not all of them.",
  moves: [
    { title: "Map the options at risk", text: "Name the futures a place relies on, and the shocks that could close them." },
    { title: "Fund what keeps them open", text: "Put capital behind work that holds more than one future open." },
    { title: "Show the working", text: "Publish how we made each judgment, so others can check it." },
  ],
  figure: false,
  figureRisk: "Cascading failure",
  figureResponse: "Hold options open",
  figureFuture: "Several ways through",
  proof: [
    { claim: "Placeholder: a place, a partner or a number that a reader can check.", marker: "sourced", source: "Author, Title, Year, https://example.org" },
    { claim: "Placeholder: reasoning forward from known facts.", marker: "inference", source: "" },
    { claim: "Placeholder: a claim put forward to be tested.", marker: "hypothesis", source: "" },
  ],
  nextStep: "Placeholder: what the reader can do next, such as a 30-minute call about one place.",
  contact: "Name Surname",
  link: "https://example.org/xco",
  owner: "",
  signedOff: "",
  date: "December 2026",
  version: "v0.1",
  unknowns: "Placeholder: name what you do not know yet, and what would change your mind. A reader trusts a page more when it says where it stops.",
  terms: [
    { term: "Optionality", plain: "How many different futures stay within reach from where we are now." },
  ],
  sources: "Author, Title, Publisher, Year. https://example.org",
  about: "xCO (Expanding Civilizational Optionality) is a Dark Matter Labs programme. Placeholder: replace this with the agreed lines.",
};

export const EMPTY: Summary = {
  ...SAMPLE,
  series: "", title: "", claim: "", risk: "", future: "",
  moves: [{ title: "", text: "" }, { title: "", text: "" }],
  figure: false, figureRisk: "", figureResponse: "", figureFuture: "",
  proof: Array.from({ length: PROOF.min }, () => ({ claim: "", marker: "sourced" as const, source: "" })),
  nextStep: "", contact: "", link: "", owner: "", signedOff: "", version: "v0.1",
  unknowns: "", terms: [{ term: "", plain: "" }], sources: "", about: "",
};

// ── Checks ───────────────────────────────────────────────────────────

export const words = (s: string) => (s.match(/[A-Za-z0-9’'-]+/g) ?? []).length;
const sentences = (s: string) => s.split(/(?<=[.!?])\s+(?=\S)/).filter((x) => /\w/.test(x)).length;
const filled = (s: string) => s.trim().length > 0;

export interface Finding {
  /** The field, as the form labels it. */
  field: string;
  level: "rule" | "advisory";
  message: string;
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Word budget, banned words, spelling, the name xCO and the plain register, for one field. */
export function lintText(field: string, text: string, limit?: number): Finding[] {
  const out: Finding[] = [];
  if (!filled(text)) return out;
  const n = words(text);
  if (limit && n > limit) out.push({ field, level: "rule", message: `${n} words. The budget is ${limit}.` });
  for (const w of bannedWords) {
    if (new RegExp(`\\b${esc(w)}\\b`, "i").test(text)) out.push({ field, level: "rule", message: `“${w}” is on the banned list. Say what you mean.` });
  }
  for (const c of spellingCorrections) {
    if (new RegExp(`\\b${esc(c.british)}\\b`, "i").test(text)) out.push({ field, level: "rule", message: `Write “${c.american}”, not “${c.british}”.` });
  }
  if (/(^|[^\w@/.-])(XCO|Xco|xco|XCo)(?![\w.-])/.test(text)) out.push({ field, level: "rule", message: "Write xCO: lower-case x, capital CO." });
  for (const f of steLint(text, "flavoured")) {
    if (f.rule === "synonym-rotation") continue; // advisory in prose, and noisy across short fields
    out.push({ field, level: f.level === "rule" ? "rule" : "advisory", message: f.message.includes(f.match) ? f.message : `${f.message} (“${f.match}”)` });
  }
  return out;
}

const LINK_RE = /\bhttps?:\/\/\S+|\b[\w-]+(\.[\w-]+)+\/?\S*/;

/** Everything the page can check before it goes out. Rules first, then advice. */
export function checkSummary(s: Summary): Finding[] {
  const out: Finding[] = [];
  const need = (field: string, v: string, why = "Page one needs it.") => { if (!filled(v)) out.push({ field, level: "rule", message: `Empty. ${why}` }); };

  // Claim: the top third, and what a chat preview shows.
  need("Title", s.title);
  need("Claim", s.claim);
  out.push(...lintText("Title", s.title, limits.title));
  out.push(...lintText("Claim", s.claim, limits.claim));
  if (filled(s.claim) && sentences(s.claim) > 1) out.push({ field: "Claim", level: "rule", message: `${sentences(s.claim)} sentences. The claim is one.` });

  // Why now, and CH-21: a risk is never alone on the page.
  need("The risk", s.risk);
  out.push(...lintText("The risk", s.risk, limits.risk));
  out.push(...lintText("The future it protects", s.future, limits.future));
  if (filled(s.risk) && !filled(s.future)) {
    out.push({ field: "The future it protects", level: "rule", message: "The risk has no future beside it. Name what acting on it keeps open (CH-21)." });
  } else if (filled(s.risk) && filled(s.future) && words(s.future) < words(s.risk) / 2) {
    out.push({ field: "The future it protects", level: "advisory", message: "Under half the length of the risk. Make the future as concrete as the risk (CH-21)." });
  }

  // What we do.
  const moves = s.moves.filter((m) => filled(m.title) || filled(m.text));
  if (moves.length < MOVES.min && !s.figure) out.push({ field: "What we do", level: "rule", message: `${moves.length} moves and no diagram. Give ${MOVES.min} to ${MOVES.max} moves, or draw the diagram.` });
  s.moves.forEach((m, i) => {
    if (filled(m.text) && !filled(m.title)) out.push({ field: `Move ${i + 1}`, level: "rule", message: "No title. Give it one in a few words." });
    out.push(...lintText(`Move ${i + 1}: title`, m.title, limits.moveTitle));
    out.push(...lintText(`Move ${i + 1}`, m.text, limits.moveText));
  });
  if (s.figure) {
    for (const [field, v] of [["Diagram: risk", s.figureRisk], ["Diagram: response", s.figureResponse], ["Diagram: future", s.figureFuture]] as const) {
      if (!filled(v)) out.push({ field, level: "rule", message: "Empty. Fill it, or turn the diagram off." });
      else if (words(v) > limits.figureLabel) out.push({ field, level: "rule", message: `${words(v)} words. A node label is ${limits.figureLabel} or fewer.` });
    }
  }

  // Proof so far: checkable, and each line says how sure it is.
  const proof = s.proof.filter((p) => filled(p.claim));
  if (proof.length < PROOF.min) out.push({ field: "Proof so far", level: "rule", message: `${proof.length} lines. Give ${PROOF.min} to ${PROOF.max}.` });
  s.proof.forEach((p, i) => {
    if (!filled(p.claim)) return;
    out.push(...lintText(`Proof ${i + 1}`, p.claim, limits.proof));
    if (p.marker === "sourced" && !filled(p.source)) out.push({ field: `Proof ${i + 1}`, level: "rule", message: "Marked as sourced, with no source. Add it, or mark how sure it is." });
  });

  // Next step: a named person and a link in full.
  need("Next step", s.nextStep);
  need("Contact", s.contact, "Name a person.");
  out.push(...lintText("Next step", s.nextStep, limits.nextStep));
  if (!filled(s.link)) out.push({ field: "Link", level: "rule", message: "Empty. Write a link out in full, so it works on paper." });
  else if (!LINK_RE.test(s.link)) out.push({ field: "Link", level: "rule", message: "Not a link. Write it out in full, for example https://…" });

  // CH-22: one owner, one named sign-off.
  if (!filled(s.owner)) out.push({ field: "Owner", level: "advisory", message: "No owner. The page says draft until it has one (CH-22)." });
  if (!filled(s.signedOff)) out.push({ field: "Signed off by", level: "advisory", message: "Not signed off. The page says draft until a named person signs it off (CH-22)." });

  if (s.pages >= 2) {
    out.push(...lintText("What we do not know yet", s.unknowns, limits.unknowns));
    s.terms.forEach((t, i) => {
      if (filled(t.term) && !filled(t.plain)) out.push({ field: `Term ${i + 1}`, level: "rule", message: `“${t.term}” has no plain explanation (CH-21).` });
      out.push(...lintText(`Term ${i + 1}`, t.plain, limits.termPlain));
    });
  }
  if (s.pages >= 3) out.push(...lintText("About", s.about, limits.about));

  return out.sort((a, b) => (a.level === b.level ? 0 : a.level === "rule" ? -1 : 1));
}

/** Final only with an owner and a named sign-off (CH-22). */
export const isSignedOff = (s: Summary) => filled(s.owner) && filled(s.signedOff);

/** The ember goes to one thing: the diagram's risk node when there is a diagram, else the risk's rule. */
export const emberOnRiskRule = (s: Summary) => !s.figure;

/** The file name Publications asks for: xco-summary-YYYY-MM. */
export function fileName(now = new Date()): string {
  return `xco-summary-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

// ── Markdown ─────────────────────────────────────────────────────────
// For an email, a Notion page or the wiki: the same parts, in the same order.

const markerText = (p: Proof) => (p.marker === "sourced" ? (filled(p.source) ? `Source: ${p.source.trim()}` : "") : `[${p.marker}]`);

export function summaryMarkdown(s: Summary): string {
  const L: string[] = [];
  const status = isSignedOff(s)
    ? `${s.version} · ${s.date} · Owner: ${s.owner.trim()} · Signed off by ${s.signedOff.trim()}`
    : `Draft ${s.version} · ${s.date}`;
  L.push(`# ${s.title.trim()}`, "", `_${status}_`, "", `**${s.claim.trim()}**`, "");
  L.push("## Why now", "", s.risk.trim(), "", s.future.trim(), "");
  const moves = s.moves.filter((m) => filled(m.title) || filled(m.text));
  if (moves.length || s.figure) {
    L.push("## What we do", "");
    moves.forEach((m) => L.push(`- **${m.title.trim()}.** ${m.text.trim()}`));
    if (s.figure) L.push("", `_Diagram: ${s.figureRisk.trim()} → ${s.figureResponse.trim()} → ${s.figureFuture.trim()}_`);
    L.push("");
  }
  const proof = s.proof.filter((p) => filled(p.claim));
  if (proof.length) {
    L.push("## Proof so far", "");
    proof.forEach((p) => L.push(`- ${p.claim.trim()}${markerText(p) ? ` ${markerText(p)}` : ""}`));
    L.push("");
  }
  L.push("## Next step", "", s.nextStep.trim(), "", `${s.contact.trim()} · ${s.link.trim()}`, "");
  if (s.pages >= 2) {
    if (filled(s.unknowns)) L.push("## What we do not know yet", "", s.unknowns.trim(), "");
    const terms = s.terms.filter((t) => filled(t.term));
    if (terms.length) {
      L.push("## Terms", "");
      terms.forEach((t) => L.push(`- **${t.term.trim()}**: ${t.plain.trim()}`));
      L.push("");
    }
  }
  if (s.pages >= 3) {
    if (filled(s.sources)) L.push("## Sources", "", ...s.sources.trim().split("\n").filter(filled).map((l) => `- ${l.trim()}`), "");
    if (filled(s.about)) L.push("## About", "", s.about.trim(), "");
  }
  return L.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
