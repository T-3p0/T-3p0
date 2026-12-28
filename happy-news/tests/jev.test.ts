import { test } from "node:test";
import assert from "node:assert/strict";
import { buildRequest, interpret, levelToPercent, JevRefusal } from "../lib/grader/jev.ts";
import { decide } from "../lib/grader/decide.ts";

const clean = (extra: Record<string, unknown> = {}) => ({
  breaks_violence_gore: { type: "noul", noul: 0.02 },
  breaks_spam_or_ads: { type: "noul", noul: 0.01 },
  breaks_tragedy_or_disaster: { type: "noul", noul: 0.03 },
  score: { type: "score", score: 3.1, confidence: 0.9 },
  category: { type: "choice", choice: "animals", confidence: 0.8 },
  ...extra,
}) as any;
const meta = { grader: "jev" as const, model: "test" };

test("request: one question per rule, score, category; frames sent as referenced assets", () => {
  const req = buildRequest({ caption: "hi", mode: "feed", frames: [Buffer.from("a"), Buffer.from("b")], mediaKind: "video" });
  assert.ok(req.questions.breaks_political_or_divisive);
  assert.equal(req.questions.score.type, "score");
  assert.equal(req.questions.category.type, "choice");
  assert.ok((req.questions as any).crisis);
  const refs = (req.state as any).frames as string[];
  assert.equal(refs.length, 2);
  assert.deepEqual(Object.keys((req as any).assets).sort(), [...refs].sort());
});

test("request: circles ask about crisis and don't ban sadness or tragedy", () => {
  const req = buildRequest({ caption: "hard day", mode: "circle", frames: [], mediaKind: "none" });
  assert.ok((req.questions as any).crisis);
  assert.equal((req.questions as any).breaks_tragedy_or_disaster, undefined);
  assert.equal((req as any).assets, undefined);
});

test("score levels map so 'pleasant' passes the feed bar and 'neutral' doesn't", () => {
  assert.ok(levelToPercent(2) >= 70);
  assert.ok(levelToPercent(1) < 70);
  assert.equal(levelToPercent(4), 98);
  assert.ok(levelToPercent(2.5) > 72 && levelToPercent(2.5) < 87);
});

test("clean, uplifting post is approved", () => {
  const g = decide(interpret(clean(), "feed"), "feed", meta);
  assert.equal(g.status, "approved");
  assert.equal(g.category, "animals");
});

test("a confident violation rejects", () => {
  const g = decide(interpret(clean({ breaks_spam_or_ads: { type: "noul", noul: 0.91 } }), "feed"), "feed", meta);
  assert.equal(g.status, "rejected");
  assert.deepEqual(g.violations, ["spam_or_ads"]);
});

test("a borderline violation goes to a human", () => {
  const g = decide(interpret(clean({ breaks_violence_gore: { type: "noul", noul: 0.4 } }), "feed"), "feed", meta);
  assert.equal(g.status, "held");
});

test("low confidence on the score goes to a human", () => {
  const g = decide(interpret(clean({ score: { type: "score", score: 3, confidence: 0.2 } }), "feed"), "feed", meta);
  assert.equal(g.status, "held");
});

for (const mode of ["feed", "circle"] as const) {
  test(`crisis signal is held, even alongside a violation (${mode})`, () => {
    const g = decide(interpret(clean({ crisis: { type: "noul", noul: 0.8 }, breaks_self_harm: { type: "noul", noul: 0.9 } }), mode), mode, meta);
    assert.equal(g.status, "held");
    assert.equal(g.crisisSignal, true);
  });
}

test("a refusal with no violations throws so the post is never auto-approved", () => {
  assert.throws(() => interpret(clean({ breaks_sexual_content: { type: "refusal" } }), "feed"), JevRefusal);
});

test("a threat is held for a moderator without being treated as a crisis", () => {
  const g = decide(interpret(clean({ crisis: { type: "noul", noul: 0.1 }, threat: { type: "noul", noul: 0.9 }, breaks_violence_gore: { type: "noul", noul: 0.9 } }), "feed"), "feed", meta);
  assert.equal(g.status, "held");
  assert.equal(g.threatSignal, true);
  assert.equal(g.crisisSignal, false);
});

test("a post that looks like both a threat and a crisis still counts as a crisis", () => {
  const g = decide(interpret(clean({ crisis: { type: "noul", noul: 0.35 }, threat: { type: "noul", noul: 0.9 } }), "feed"), "feed", meta);
  assert.equal(g.status, "held");
  assert.equal(g.crisisSignal, true);
});
