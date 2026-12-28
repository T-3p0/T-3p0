# ☀️ Happy News

A social app where only good news gets through. Every video, photo, and post is graded by AI
**before** anyone else can see it. Anything violent, tragic, political, hateful, spammy, or
just plain negative never reaches the feed.

## What's in this MVP

- **Happy feed** with categories (Kindness, Animals, Community, Milestones, …) and "Uplift" reactions. There are no dislikes and no comment wars.
- **Uploads**: videos up to 3 minutes (MP4/MOV/WebM), photos, or text. Post to the feed or as a 24-hour story.
- **AI grader, built on Jev**: samples 8 frames across each video and sends them with the caption to [Jev](https://docs.typesafe.ai/api-reference/systemone), TypeSafe's calibrated decision model. Every rule is its own yes/no question with a probability, plus a scored Joy level and a category. The author gets a kind note explaining the result.
- **Support Circles**: peer groups (Anxiety, Grief, Loneliness, Recovery, Low Mood, Parents, Health Journeys, Fresh Starts). Here it's okay not to be okay: the grader uses a separate rubric that welcomes honest struggle but blocks cruelty, dismissiveness, unsafe medical advice, and graphic self-harm content.
- **Crisis safety net**: if a circle message or a main feed post suggests someone may be in danger, it's held (not rejected), the author immediately sees 988 / Crisis Text Line / findahelpline.com resources, and it lands at the top of the moderator queue. Threats against other people are held in their own section of the queue, and their author doesn't see the crisis card.
- **Review queue** (`/admin`) for anything the AI wasn't sure about.

## How grading decides

### The Jev grader (default)

Jev doesn't write text; it answers typed questions with probabilities (`lib/grader/jev.ts`):

- **One yes/no question per rule** ("Is the post about a war, disaster, death, or crime?"). A probability of 50%+ is a violation. 30-50% sends the post to a human.
- **A Joy Score question** with five described levels (upsetting → neutral → pleasant → uplifting → delightful), mapped to 10 / 45 / 72 / 87 / 98. Low confidence sends the post to a human.
- **A category question** (Kindness, Animals, Milestones, …).
- **A crisis question, on the feed and in circles.** 30%+ holds the post and shows crisis resources.

Jev reads images but not video, so videos are sent as 8 evenly spaced still frames (512px short side, within Jev's 256-1568px limit). The app calls TypeSafe's API directly with a `TYPESAFE_API_KEY` from [console.typesafe.ai](https://console.typesafe.ai/keys). Claude (`GRADER=claude`) is still available as an alternative.

### The final call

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
cp .env.example .env.local   # add your TYPESAFE_API_KEY (for Jev)
npm run dev                  # http://localhost:3000
```

Without any API key the app uses a simple keyword **demo grader** that reads captions only and
sends every photo/video to the review queue, so you can click around for free.

Sign in with the username `trill` (or anyone listed in `ADMIN_USERS`) and the `ADMIN_PASSWORD` to see the review queue. In local development with no password set, admin names sign in without one.

```bash
npm test         # grading-decision unit tests
npm run build    # production build
```

## Stack

Next.js 15 (App Router, server actions) · TypeScript · Jev (`jev-latest`) via TypeSafe's API, with Claude (`claude-opus-5-5`) as an alternative · ffmpeg for frame sampling · JSON-file storage.

## Before real users (next steps)

- Real accounts (Supabase Auth / Clerk / Sign in with Apple) instead of the demo username cookie
- Postgres (e.g. Supabase) instead of `data/db.json`; object storage + CDN for media
- Background grading queue so uploads don't wait on the request
- Audio transcription so spoken words are graded too (frames + caption only today)
- Reporting, blocking, and appeals; trained human moderators for crisis follow-up
- Mobile app (React Native / Expo) on top of the same backend
