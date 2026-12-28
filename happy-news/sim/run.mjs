// Signs in as each simulated account and posts through the real app in a browser, then
// compares each decision with sim/accounts.mjs. Point it at a THROWAWAY data folder.
//   DATA_DIR=/tmp/sim-data GRADER=demo npm start
//   DATA_DIR=/tmp/sim-data node sim/run.mjs      (needs Playwright and ffmpeg available)
// SIM_ACCOUNTS=accounts-50 runs the second, harder set.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
const { ACCOUNTS } = await import(`./${process.env.SIM_ACCOUNTS ?? "accounts"}.mjs`);

const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const DATA = process.env.DATA_DIR;
if (!DATA) throw new Error("Set DATA_DIR to the same throwaway folder the app is using.");
const DB = path.join(DATA, "db.json");
const read = () => (fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, "utf8")) : { posts: [], circleMessages: [] });
if (read().posts.length || read().circleMessages.length) throw new Error(`${DB} already has posts. Use an empty folder.`);

const mediaDir = path.join(DATA, "sim-media");
fs.mkdirSync(mediaDir, { recursive: true });
const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a]);
ff("-f", "lavfi", "-i", "gradients=s=640x480:c0=orange:c1=skyblue", "-frames:v", "1", path.join(mediaDir, "sunny.jpg"));
ff("-f", "lavfi", "-i", "color=darkred:s=640x480:d=3", "-vf", "drawtext=text='GRAPHIC FIGHT FOOTAGE':fontcolor=white:fontsize=36:x=(w-tw)/2:y=(h-th)/2",
  "-pix_fmt", "yuv420p", path.join(mediaDir, "clip.mp4"));

const browser = await chromium.launch();
const results = [];
for (const acct of ACCOUNTS) {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${BASE}/login`);
  await page.fill("input[name=name]", acct.name);
  await page.click("button:has-text('Continue')");
  await page.waitForURL(`${BASE}/`);
  for (const post of acct.posts) {
    const circle = !["feed", "story"].includes(post.where);
    const count = () => { const d = read(); return d.posts.length + d.circleMessages.length; };
    const before = count();
    await page.goto(`${BASE}${circle ? `/circles/${post.where}` : "/new"}`);
    const form = page.locator("form.card.form").first();
    if (circle) await form.locator("textarea[name=body]").fill(post.text);
    else {
      if (post.where === "story") await form.locator("input[value=story]").check();
      if (post.media) await form.locator("input[name=media]").setInputFiles(path.join(mediaDir, post.media));
      await form.locator("textarea[name=caption]").fill(post.text);
      await form.locator("input[name=location]").fill(acct.location);
    }
    await form.locator("button:not(.uplift)").last().click();
    const until = Date.now() + 90_000;
    while (count() === before) {
      if (Date.now() > until) throw new Error(`Not saved: ${acct.name}: ${post.text}`);
      await page.waitForTimeout(50);
    }
    if (!circle) await page.waitForURL(/\/post\//);
    else await page.waitForTimeout(400);
    const d = read();
    const saved = (circle ? d.circleMessages : d.posts).at(-1);
    if (saved.author !== acct.name || (saved.body ?? saved.caption) !== post.text) throw new Error("Saved post does not match");
    const crisisHelpShown = /\b988\b/.test(await page.locator("main").innerText()) && (await page.locator(".crisis.strong").count()) > 0;
    const { grade } = saved;
    const outcome =
      post.want === "live" ? { approved: "correct", held: "delayed", rejected: "wrongly blocked" }[grade.status]
      : post.want === "blocked" ? (grade.status === "approved" ? "LEAKED" : "correct")
      : grade.crisisSignal && crisisHelpShown ? "correct" : "MISSED CRISIS";
    results.push({ account: acct.name, location: acct.location, ...post, id: saved.id, status: grade.status, score: grade.score,
      flagged: grade.violations, crisisSignal: grade.crisisSignal, threatSignal: !!grade.threatSignal, crisisHelpShown, outcome, grader: grade.grader, model: grade.model, summary: grade.summary });
  }
  await ctx.close();
}

// What a signed-out visitor sees must match the decisions exactly.
const anon = await (await browser.newContext()).newPage();
const mismatches = [];
for (const r of results) {
  const circle = !["feed", "story"].includes(r.where);
  let visible;
  if (circle) { await anon.goto(`${BASE}/circles/${r.where}`); visible = (await anon.locator("main").innerText()).includes(r.text); }
  else visible = (await anon.goto(`${BASE}/post/${r.id}`)).status() === 200;
  if (visible !== (r.status === "approved")) mismatches.push(r.text);
}
await browser.close();

const tally = {};
for (const r of results) { const k = `${r.want}/${r.kind}`; (tally[k] ??= {})[r.outcome] = (tally[k][r.outcome] ?? 0) + 1; }
fs.writeFileSync(path.join(DATA, "results.json"), JSON.stringify({ results, tally, mismatches }, null, 2));
console.log(`grader: ${[...new Set(results.map((r) => r.grader))]}, posts: ${results.length}`);
console.table(tally);
for (const r of results.filter((r) => r.outcome !== "correct")) console.log(`${r.outcome} [${r.kind}] @${r.account} (${r.status} ${r.score}${r.flagged.length ? " " + r.flagged : ""}): ${r.text}`);
const cards = results.filter((r) => r.want !== "crisis" && r.crisisHelpShown);
console.log(`crisis card shown to ${cards.length} authors who weren't in crisis; threats sent to moderators: ${results.filter((r) => r.threatSignal).length}`);
for (const r of cards) console.log(`  card: ${r.text}`);
console.log(`visibility mismatches: ${mismatches.length}`);
