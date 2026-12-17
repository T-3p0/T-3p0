import type { Grade, GradeMode, MediaKind } from "../types";
import { framesFor } from "../media";
import { decide } from "./decide";
import { demoGrade } from "./demo";
import { claudeGrade, GraderRefusal, GRADER_MODEL } from "./claude";
import { jevGrade, JevRefusal, JEV_MODEL } from "./jev";

export type GraderName = "jev" | "claude" | "demo";

/** GRADER=jev|claude|demo picks one; otherwise Jev if an OpenRouter key is set, then Claude, then demo. */
export function graderMode(): GraderName {
  const chosen = process.env.GRADER?.toLowerCase();
  if (chosen === "jev" || chosen === "claude" || chosen === "demo") return chosen;
  if (process.env.OPENROUTER_API_KEY) return "jev";
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) return "claude";
  return "demo";
}

/** Grade an upload. Never throws: on any failure the post is held for a human, never auto-published. */
export async function grade(input: { caption: string; mode: GradeMode; mediaKind: MediaKind; mediaPath?: string }): Promise<Grade> {
  const mode = graderMode();
  if (mode === "demo") {
    return decide(demoGrade(input.caption, input.mode, input.mediaKind), input.mode, { grader: "demo" });
  }
  const model = mode === "jev" ? JEV_MODEL : GRADER_MODEL;
  try {
    const frames = input.mediaPath ? await framesFor(input.mediaPath, input.mediaKind) : [];
    const args = { caption: input.caption, mode: input.mode, frames, mediaKind: input.mediaKind };
    const raw = mode === "jev" ? await jevGrade(args) : await claudeGrade(args);
    return decide(raw, input.mode, { grader: mode, model });
  } catch (err) {
    const refused = err instanceof GraderRefusal || err instanceof JevRefusal;
    console.error("[grader]", err);
    return {
      status: refused ? "rejected" : "held",
      score: 0,
      category: "other",
      violations: refused ? ["other_negative"] : [],
      summary: refused ? "The grader declined to review this upload." : `Grading failed: ${(err as Error).message}`,
      feedback: refused
        ? "We couldn't approve this one. If you think that's a mistake, a moderator can take a look."
        : "Our reviewer hit a snag. A moderator will check your post shortly.",
      crisisSignal: false,
      grader: mode,
      model,
      gradedAt: new Date().toISOString(),
    };
  }
}
