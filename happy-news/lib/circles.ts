import type { Circle } from "./types";

export const CIRCLES: Circle[] = [
  { slug: "anxiety-and-stress", name: "Anxiety & Stress", emoji: "🌿", blurb: "For racing minds and heavy days. Share what's weighing on you and what's helping." },
  { slug: "grief-and-loss", name: "Grief & Loss", emoji: "🕊️", blurb: "A gentle place to remember people and pets we've lost, and to sit with each other." },
  { slug: "loneliness", name: "Loneliness & Connection", emoji: "🤝", blurb: "Feeling isolated? Say hi. Someone here will say hi back." },
  { slug: "recovery", name: "Recovery & Sobriety", emoji: "🌅", blurb: "One day at a time. Celebrate streaks, share setbacks, no judgment." },
  { slug: "depression", name: "Low Mood & Depression", emoji: "☀️", blurb: "For the days getting out of bed is the win. Small steps count here." },
  { slug: "parenting", name: "Parents & Caregivers", emoji: "🧸", blurb: "For the tired, loving people taking care of everyone else." },
  { slug: "health-journeys", name: "Health Journeys", emoji: "💪", blurb: "Living with illness, injury, or a diagnosis. Wins, frustrations, and encouragement." },
  { slug: "fresh-starts", name: "Fresh Starts", emoji: "🌱", blurb: "Breakups, moves, career changes, new chapters. Rebuilding together." },
];

export function getCircle(slug: string) {
  return CIRCLES.find((c) => c.slug === slug);
}
