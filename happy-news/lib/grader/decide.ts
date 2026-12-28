import type { Category, Grade, GradeMode, Violation } from "../types.ts";

export interface RawVerdict {
  verdict: "approve" | "reject" | "needs_review";
  joy_score: number;
  category: Category;
  violations: Violation[];
  summary: string;
  feedback: string;
  crisis_signal: boolean; // the author may be in danger
  threat_signal: boolean; // the author may be a danger to someone else
}

export function thresholdFor(mode: GradeMode) {
  const fromEnv = Number(process.env.JOY_THRESHOLD);
  const feed = Number.isFinite(fromEnv) && fromEnv > 0 ? fromEnv : 70;
  return mode === "feed" ? feed : 50;
}

/**
 * The model gives an opinion; code makes the final call. A post only goes live when the
 * model approves it AND it clears the score threshold AND it breaks no rule.
 */
export function decide(raw: RawVerdict, mode: GradeMode, meta: Pick<Grade, "grader" | "model">): Grade {
  const score = Math.max(0, Math.min(100, Math.round(raw.joy_score)));
  const violations = [...new Set(raw.violations)];
  let status: Grade["status"];
  // Both go to a human. Crisis wins when a post looks like both, so the author still sees help.
  if (raw.crisis_signal || raw.threat_signal) status = "held";
  else if (violations.length > 0 || raw.verdict === "reject") status = "rejected";
  else if (raw.verdict === "needs_review") status = "held";
  else if (score < thresholdFor(mode)) status = "rejected";
  else status = "approved";

  return {
    status,
    score,
    category: raw.category,
    violations,
    summary: raw.summary.slice(0, 400),
    feedback: raw.feedback.slice(0, 600),
    crisisSignal: raw.crisis_signal,
    threatSignal: raw.threat_signal,
    grader: meta.grader,
    model: meta.model,
    gradedAt: new Date().toISOString(),
  };
}
