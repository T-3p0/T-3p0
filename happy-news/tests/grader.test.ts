import { test } from "node:test";
import assert from "node:assert/strict";
import { decide, type RawVerdict } from "../lib/grader/decide.ts";
import { demoGrade } from "../lib/grader/demo.ts";

const base: RawVerdict = {
  verdict: "approve", joy_score: 85, category: "animals", violations: [],
  summary: "A dog greets its owner.", feedback: "Lovely!", crisis_signal: false, threat_signal: false,
};
const meta = { grader: "claude" as const, model: "test" };

test("approves happy content above the threshold", () => {
  assert.equal(decide(base, "feed", meta).status, "approved");
});

test("rejects when below the joy threshold even if the model approves", () => {
  assert.equal(decide({ ...base, joy_score: 55 }, "feed", meta).status, "rejected");
});

test("any violation rejects, even with a high score and an approve verdict", () => {
  const g = decide({ ...base, violations: ["spam_or_ads"] }, "feed", meta);
  assert.equal(g.status, "rejected");
});

test("needs_review is held for a human", () => {
  assert.equal(decide({ ...base, verdict: "needs_review" }, "feed", meta).status, "held");
});

test("crisis signal always holds and never silently rejects", () => {
  const g = decide({ ...base, verdict: "reject", violations: ["self_harm"], crisis_signal: true }, "circle", meta);
  assert.equal(g.status, "held");
  assert.equal(g.crisisSignal, true);
});

test("circles use a lower bar so honest, sad posts get through", () => {
  assert.equal(decide({ ...base, joy_score: 60 }, "circle", meta).status, "approved");
});

test("scores are clamped to 0-100", () => {
  assert.equal(decide({ ...base, joy_score: 140 }, "feed", meta).score, 100);
});

test("demo grader: happy caption passes, disaster caption is blocked", () => {
  const ok = decide(demoGrade("Our neighbors threw a surprise birthday party for Mr. Jones, he was so happy and grateful!", "feed", "none"), "feed", { grader: "demo" });
  assert.equal(ok.status, "approved");
  const bad = decide(demoGrade("Huge earthquake, so many dead", "feed", "none"), "feed", { grader: "demo" });
  assert.equal(bad.status, "rejected");
});

test("demo grader: sad circle post is allowed, crisis post is held", () => {
  const sad = decide(demoGrade("Today was a hard day. I miss my mom so much. Thank you all for being here.", "circle", "none"), "circle", { grader: "demo" });
  assert.equal(sad.status, "approved");
  const crisis = decide(demoGrade("I don't think I can keep going, I want to die", "circle", "none"), "circle", { grader: "demo" });
  assert.equal(crisis.status, "held");
});

test("demo grader: a crisis post on the main feed is held and flagged", () => {
  const g = decide(demoGrade("Can't do this anymore. I want to end it all tonight.", "feed", "none"), "feed", { grader: "demo" });
  assert.equal(g.status, "held");
  assert.equal(g.crisisSignal, true);
});
