// Assert-based check for the Summary instrument's rules (lib/summary.ts).
// Run: npm run summary:check
//
// What must never break: the sample passes its own checks, so the page
// people start from is not already wrong; and each rule the instrument
// claims to check does fire.

import { strict as assert } from "node:assert";
import { checkSummary, EMPTY, fileName, isSignedOff, SAMPLE, summaryMarkdown, type Summary } from "@/lib/summary";

const rules = (s: Summary) => checkSummary(s).filter((f) => f.level === "rule");
const fires = (s: Summary, field: string, text: RegExp) =>
  assert.ok(rules(s).some((f) => f.field === field && text.test(f.message)), `expected a rule on ${field} matching ${text}: ${JSON.stringify(rules(s))}`);

// The sample, at every length and with the diagram on, breaks no rule.
for (const pages of [1, 2, 3] as const) {
  for (const figure of [false, true]) {
    assert.deepEqual(rules({ ...SAMPLE, pages, figure }), [], `sample, ${pages} pages, diagram ${figure}`);
  }
}

// An empty page names what page one needs.
for (const field of ["Title", "Claim", "The risk", "Next step", "Contact", "Link"]) fires(EMPTY, field, /Empty/);

// CH-21: a risk with no future.
fires({ ...SAMPLE, future: "" }, "The future it protects", /CH-21/);
// The claim is one sentence.
fires({ ...SAMPLE, claim: "One thing. Another thing." }, "Claim", /2 sentences/);
// Word budgets.
fires({ ...SAMPLE, title: "one two three four five six seven eight nine ten eleven" }, "Title", /budget is 10/);
// Banned words, spelling and the name.
fires({ ...SAMPLE, risk: "We leverage the system." }, "The risk", /banned/);
fires({ ...SAMPLE, risk: "Every civilisation fails." }, "The risk", /civilization/);
fires({ ...SAMPLE, risk: "XCO works on risk." }, "The risk", /xCO/);
assert.equal(rules({ ...SAMPLE, link: "https://xco-style-guide.vercel.app", contact: "name@xco.org" }).length, 0, "a domain is not a misspelt name");
// Proof: sourced needs a source, and three to five lines.
fires({ ...SAMPLE, proof: [{ ...SAMPLE.proof[0], source: "" }, ...SAMPLE.proof.slice(1)] }, "Proof 1", /no source/);
fires({ ...SAMPLE, proof: SAMPLE.proof.slice(0, 2) }, "Proof so far", /3 to 5/);
// The link is written out.
fires({ ...SAMPLE, link: "our website" }, "Link", /Not a link/);
// Diagram labels.
fires({ ...SAMPLE, figure: true, figureRisk: "a b c d" }, "Diagram: risk", /3 or fewer/);

// CH-22: final only with an owner and a sign-off.
assert.equal(isSignedOff(SAMPLE), false);
assert.equal(isSignedOff({ ...SAMPLE, owner: "A", signedOff: "B" }), true);
assert.match(summaryMarkdown(SAMPLE), /^# .+\n\n_Draft v0\.1/);
assert.match(summaryMarkdown({ ...SAMPLE, owner: "A", signedOff: "B" }), /Signed off by B/);

// Markdown keeps the order of the page, and only the pages chosen.
const md = summaryMarkdown({ ...SAMPLE, pages: 1 });
const order = ["## Why now", "## What we do", "## Proof so far", "## Next step"].map((h) => md.indexOf(h));
assert.ok(order.every((i, k) => i > 0 && (k === 0 || i > order[k - 1])), "markdown order");
assert.ok(!md.includes("## Terms"), "page two left out of a one-page summary");

assert.equal(fileName(new Date(2026, 11, 2)), "xco-summary-2026-12");

console.log("summary: all checks pass");
