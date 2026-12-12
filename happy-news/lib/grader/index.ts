import type { Grade, GradeMode, MediaKind } from "../types";
import { framesFor } from "../media";
import { decide } from "./decide";
import { demoGrade } from "./demo";
import { claudeGrade, GraderRefusal, GRADER_MODEL } from "./claude";

export function graderMode(): "claude" | "demo" {
  return process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN ? "claude" : "demo";
}

/** Grade an upload. Never throws: on any failure the post is held for a human, never auto-published. */
export async function grade(input: { caption: string; mode: GradeMode; mediaKind: MediaKind; mediaPath?: string }): Promise<Grade> {
  if (graderMode() === "demo") {
    return decide(demoGrade(input.caption, input.mode, input.mediaKind), input.mode, { grader: "demo" });
  }
  try {
    const frames = input.mediaPath ? await framesFor(input.mediaPath, input.mediaKind) : [];
    const raw = await claudeGrade({ caption: input.caption, mode: input.mode, frames, mediaKind: input.mediaKind });
    return decide(raw, input.mode, { grader: "claude", model: GRADER_MODEL });
  } catch (err) {
    const refused = err instanceof GraderRefusal;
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
      grader: "claude",
      model: GRADER_MODEL,
      gradedAt: new Date().toISOString(),
    };
  }
}
