import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { CATEGORIES, type GradeMode } from "../types";
import { systemPrompt } from "./rubric";
import type { RawVerdict } from "./decide";

export const GRADER_MODEL = "claude-opus-5-5";

const VerdictSchema = z.object({
  verdict: z.enum(["approve", "reject", "needs_review"]),
  joy_score: z.number(),
  category: z.enum(CATEGORIES),
  violations: z.array(
    z.enum([
      "violence_gore", "hate_harassment", "sexual_content", "self_harm", "dangerous_acts",
      "tragedy_or_disaster", "political_or_divisive", "ragebait_or_mockery", "misinformation",
      "spam_or_ads", "privacy_violation", "other_negative",
    ]),
  ),
  summary: z.string(),
  feedback: z.string(),
  crisis_signal: z.boolean(),
  threat_signal: z.boolean(),
});

let client: Anthropic | null = null;
function getClient() {
  client ??= new Anthropic();
  return client;
}

export class GraderRefusal extends Error {}

export async function claudeGrade(input: { caption: string; mode: GradeMode; frames: Buffer[]; mediaKind: string }): Promise<RawVerdict> {
  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  input.frames.forEach((frame, i) => {
    if (input.frames.length > 1) content.push({ type: "text", text: `Frame ${i + 1} of ${input.frames.length}:` });
    content.push({ type: "image", source: { type: "base64", media_type: "image/jpeg", data: frame.toString("base64") } });
  });
  content.push({
    type: "text",
    text: `Media: ${input.mediaKind === "none" ? "none (text-only post)" : input.mediaKind}\n<caption>\n${input.caption || "(no caption)"}\n</caption>\n\nGrade this ${input.mode === "feed" ? "feed post" : "support circle message"}.`,
  });

  const response = await getClient().beta.messages.parse({
    model: GRADER_MODEL,
    max_tokens: 4000,
    // Routine classification: low effort keeps it fast and cheap.
    output_config: { effort: "low", format: betaZodOutputFormat(VerdictSchema) },
    // If the primary model declines (e.g. on a disturbing upload), let the API retry
    // on a fallback model rather than failing outright.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: systemPrompt(input.mode),
    messages: [{ role: "user", content }],
  });

  if (response.stop_reason === "refusal") {
    // A refusal on user content is itself a strong signal: never auto-approve it.
    throw new GraderRefusal(response.stop_details?.category ?? "refusal");
  }
  if (!response.parsed_output) throw new Error(`Grader returned no verdict (stop_reason=${response.stop_reason})`);
  return response.parsed_output;
}
