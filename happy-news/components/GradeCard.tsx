import type { Grade } from "@/lib/types";

const VIOLATION_LABELS: Record<string, string> = {
  violence_gore: "Violence or injury",
  hate_harassment: "Hate or harassment",
  sexual_content: "Sexual content",
  self_harm: "Self-harm",
  dangerous_acts: "Dangerous acts",
  tragedy_or_disaster: "Tragedy or disaster",
  political_or_divisive: "Politics or divisive topics",
  ragebait_or_mockery: "Ragebait or mockery",
  misinformation: "Misinformation",
  spam_or_ads: "Spam or ads",
  privacy_violation: "Privacy",
  other_negative: "Negative vibe",
};

const TITLES = {
  approved: "✨ You're live! Your post made the feed.",
  rejected: "💛 This one didn't make the feed",
  held: "⏳ A moderator is taking a quick look",
};

export function GradeCard({ grade, label = "Joy Score" }: { grade: Grade; label?: string }) {
  return (
    <section className={`card grade grade-${grade.status}`}>
      <h2>{TITLES[grade.status]}</h2>
      <div className="meter" aria-label={`${label} ${grade.score} out of 100`}>
        <div className="meter-fill" style={{ width: `${grade.score}%` }} />
      </div>
      <p className="score">
        {label}: <strong>{grade.score}</strong>/100
      </p>
      <p>{grade.feedback}</p>
      {grade.violations.length > 0 && (
        <ul className="violations">
          {grade.violations.map((v) => (
            <li key={v} className="chip warn">{VIOLATION_LABELS[v] ?? v}</li>
          ))}
        </ul>
      )}
      <p className="muted small">
        What our reviewer saw: {grade.summary}
        <br />
        Reviewed by {grade.grader === "claude" ? `AI (${grade.model})` : "the demo grader (no API key set)"}
      </p>
    </section>
  );
}
