# ☀️ Happy News

A social app where only good news gets through. Every video, photo, and post is graded by AI
**before** anyone else can see it. Anything violent, tragic, political, hateful, spammy, or
just plain negative never reaches the feed.

## What's in this MVP

- **Happy feed** with categories (Kindness, Animals, Community, Milestones, …) and "Uplift" reactions. There are no dislikes and no comment wars.
- **Uploads**: videos up to 3 minutes (MP4/MOV/WebM), photos, or text. Post to the feed or as a 24-hour story.
- **AI grader**: samples 8 frames across each video, reads the caption, and returns a Joy Score (0-100), a category, any rule violations, and a kind note to the author explaining the result.
- **Support Circles**: peer groups (Anxiety, Grief, Loneliness, Recovery, Low Mood, Parents, Health Journeys, Fresh Starts). Here it's okay not to be okay: the grader uses a separate rubric that welcomes honest struggle but blocks cruelty, dismissiveness, unsafe medical advice, and graphic self-harm content.
- **Crisis safety net**: if a circle message suggests someone may be in danger, it's held (not rejected), the author immediately sees 988 / Crisis Text Line / findahelpline.com resources, and it lands at the top of the moderator queue.
- **Review queue** (`/admin`) for anything the AI wasn't sure about.

## How grading decides

The model gives an opinion and code makes the final call (`lib/grader/decide.ts`). A post goes live only if:

1. the model's verdict is `approve`, **and**
2. it breaks no rule, **and**
3. its Joy Score is at least `JOY_THRESHOLD` (default 70; support circles use 50).

`needs_review` verdicts, grader errors, and crisis signals are **held for a human**, never auto-published. If the model declines to review an upload, the post is rejected.

The rules themselves are plain English in `lib/grader/rubric.ts`. Edit that file to change what the platform allows.

## Run it

```bash
cd happy-news
npm install
cp .env.example .env.local   # add your ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```

Without an API key the app uses a simple keyword **demo grader** that reads captions only and
sends every photo/video to the review queue, so you can click around for free.

Sign in with the username `trill` (or anyone listed in `ADMIN_USERS`) to see the review queue.

```bash
npm test         # grading-decision unit tests
npm run build    # production build
```

## Stack

Next.js 15 (App Router, server actions) · TypeScript · Claude (`claude-opus-5-5`) via the Anthropic SDK with structured outputs · ffmpeg for frame sampling · JSON-file storage.

## Before real users (next steps)

- Real accounts (Supabase Auth / Clerk / Sign in with Apple) instead of the demo username cookie
- Postgres (e.g. Supabase) instead of `data/db.json`; object storage + CDN for media
- Background grading queue so uploads don't wait on the request
- Audio transcription so spoken words are graded too (frames + caption only today)
- Reporting, blocking, and appeals; trained human moderators for crisis follow-up
- Mobile app (React Native / Expo) on top of the same backend
