export type Violation =
  | "violence_gore"
  | "hate_harassment"
  | "sexual_content"
  | "self_harm"
  | "dangerous_acts"
  | "tragedy_or_disaster"
  | "political_or_divisive"
  | "ragebait_or_mockery"
  | "misinformation"
  | "spam_or_ads"
  | "privacy_violation"
  | "other_negative";

export const CATEGORIES = [
  "kindness",
  "community",
  "animals",
  "nature",
  "science_and_progress",
  "milestones",
  "health_and_recovery",
  "creativity",
  "funny",
  "personal_story",
  "other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  kindness: "Kindness",
  community: "Community",
  animals: "Animals",
  nature: "Nature",
  science_and_progress: "Science & Progress",
  milestones: "Milestones",
  health_and_recovery: "Health & Recovery",
  creativity: "Creativity",
  funny: "Funny",
  personal_story: "Personal Story",
  other: "Good Vibes",
};

/** "feed" = the public happy feed. "circle" = a support circle, where struggles are welcome but cruelty isn't. */
export type GradeMode = "feed" | "circle";

export type GradeStatus = "approved" | "rejected" | "held";

export interface Grade {
  status: GradeStatus;
  score: number; // Joy Score for feed, Support Score for circles (0-100)
  category: Category;
  violations: Violation[];
  summary: string; // what the grader saw
  feedback: string; // kind note to the author
  crisisSignal: boolean; // the author may be in danger: they see crisis resources
  threatSignal?: boolean; // the author may be threatening someone: moderators see it first
  grader: "jev" | "claude" | "demo";
  model?: string;
  gradedAt: string;
}

export type MediaKind = "video" | "image" | "none";

export interface Post {
  id: string;
  author: string;
  kind: "feed" | "story";
  caption: string;
  location?: string;
  media?: { kind: MediaKind; file: string; mime: string };
  grade: Grade;
  uplifts: string[]; // usernames who uplifted
  createdAt: string;
  expiresAt?: string; // stories disappear after 24h
  reviewedBy?: string;
}

export interface Circle {
  slug: string;
  name: string;
  blurb: string;
  emoji: string;
}

export interface CircleMessage {
  id: string;
  circle: string;
  author: string;
  body: string;
  replyTo?: string;
  grade: Grade;
  hugs: string[];
  createdAt: string;
}

export interface DB {
  posts: Post[];
  circleMessages: CircleMessage[];
}
