# Grader simulation

20 made-up accounts from across the US make 60 posts (happy, negative, and deliberately tricky)
through the real app. `accounts.mjs` holds the posts and what should happen to each one.

```bash
npm run build
export DATA_DIR=/tmp/sim-data        # an empty throwaway folder, never your real data/
GRADER=demo npm start                # or GRADER=jev with OPENROUTER_API_KEY set
node sim/run.mjs                     # in a second terminal with the same DATA_DIR
```

Needs Playwright (`npm i -D playwright && npx playwright install chromium`) and ffmpeg.
Results are printed and saved to `$DATA_DIR/results.json`.
