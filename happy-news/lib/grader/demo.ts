import type { GradeMode, MediaKind, Violation } from "../types";
import type { RawVerdict } from "./decide.ts";

// Keyword grader used only when no ANTHROPIC_API_KEY is set, so the app can be tried
// locally. It reads the caption alone and cannot see media, so media posts go to review.

const BLOCK: Array<[RegExp, Violation]> = [
  [/\b(kill|murder|shoot|stab|blood|gore|fight|beat up)\w*/i, "violence_gore"],
  [/\b(hate|stupid|idiot|loser|ugly|trash)\b/i, "hate_harassment"],
  [/\b(war|bomb|earthquake|hurricane|tragedy|died|dead|death|crash)\b/i, "tragedy_or_disaster"],
  [/\b(trump|biden|election|democrat|republican|liberal|conservative|politic\w*)\b/i, "political_or_divisive"],
  [/\b(buy now|discount|promo|giveaway|follow me|link in bio|dm me)\b/i, "spam_or_ads"],
  [/\b(nude|nsfw|sex\w*)\b/i, "sexual_content"],
];
const CRISIS = /\b(kill myself|end it all|suicid\w*|want to die|hurt myself|self[- ]harm)\b/i;
const HAPPY = /\b(happy|joy|love|kind\w*|smile|grateful|thank\w*|celebrat\w*|proud|amazing|wonderful|beautiful|rescue\w*|puppy|kitten|dog|cat|volunteer\w*|helped|hug\w*|laugh\w*|birthday|graduat\w*|wedding|baby|recover\w*|sunrise|sunset|garden|win|won|first)\b/gi;
const SUPPORT = /\b(you're not alone|here for you|sending|proud of you|hang in there|me too|thank you|helped me|today i|struggl\w*|hard day|miss\w*|grief|anxious|anxiety|therapy|sober|day \d+)\b/gi;

export function demoGrade(caption: string, mode: GradeMode, media: MediaKind): RawVerdict {
  const crisis = CRISIS.test(caption);
  const violations = BLOCK.filter(([re, v]) => re.test(caption) && !(mode === "circle" && v === "tragedy_or_disaster")).map(([, v]) => v);
  const hits = (caption.match(mode === "feed" ? HAPPY : SUPPORT) ?? []).length + (mode === "circle" ? (caption.match(HAPPY) ?? []).length : 0);
  const score = Math.min(100, (mode === "feed" ? 45 : 60) + hits * 12);
  const verdict: RawVerdict["verdict"] = violations.length ? "reject" : media !== "none" ? "needs_review" : "approve";
  return {
    verdict,
    joy_score: violations.length ? Math.min(score, 30) : score,
    category: mode === "circle" ? "personal_story" : "other",
    violations,
    summary: `Demo grader read the caption only (${caption.length} characters${media !== "none" ? `, ${media} not inspected` : ""}).`,
    feedback: violations.length
      ? "This one touches on topics we keep off Happy News. Try sharing something that made you smile today."
      : verdict === "needs_review"
        ? "Thanks for sharing! A moderator will take a quick look at your media before it goes live."
        : score >= 70
          ? "This is lovely. Thanks for adding some light to the feed!"
          : "Nothing wrong here, but it's not quite sunny enough for the feed yet. Tell us what made it a good moment!",
    crisis_signal: crisis,
    threat_signal: false, // keywords can't tell a threat from a figure of speech
  };
}
