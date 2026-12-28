import { redirect } from "next/navigation";
import Link from "next/link";
import { load } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/session";
import { moderate } from "../actions";
import { GradeCard } from "@/components/GradeCard";
import { Media } from "@/components/PostCard";
import { getCircle } from "@/lib/circles";
import type { Grade } from "@/lib/types";

export const dynamic = "force-dynamic";

function Decide({ id, type }: { id: string; type: "post" | "circle" }) {
  return (
    <div className="row">
      <form action={moderate}><input type="hidden" name="id" value={id} /><input type="hidden" name="type" value={type} /><input type="hidden" name="decision" value="approve" /><button className="btn primary small">Approve</button></form>
      <form action={moderate}><input type="hidden" name="id" value={id} /><input type="hidden" name="type" value={type} /><input type="hidden" name="decision" value="reject" /><button className="btn small">Reject</button></form>
    </div>
  );
}

export default async function Admin() {
  const user = await currentUser();
  if (!isAdmin(user)) redirect("/");
  const db = load();
  const crisis = db.circleMessages.filter((m) => m.grade.crisisSignal && m.grade.status === "held");
  const heldMsgs = db.circleMessages.filter((m) => !m.grade.crisisSignal && !m.grade.threatSignal && m.grade.status === "held");
  const crisisPosts = db.posts.filter((p) => p.grade.crisisSignal && p.grade.status === "held");
  const heldPosts = db.posts.filter((p) => !p.grade.crisisSignal && !p.grade.threatSignal && p.grade.status === "held");
  const isThreat = (g: Grade) => g.threatSignal && !g.crisisSignal && g.status === "held";
  const threats = [
    ...db.posts.filter((p) => isThreat(p.grade)).map((p) => ({ id: p.id, author: p.author, text: p.caption, media: p.media, where: "on the main feed", type: "post" as const })),
    ...db.circleMessages.filter((m) => isThreat(m.grade)).map((m) => ({ id: m.id, author: m.author, text: m.body, media: undefined, where: `in ${getCircle(m.circle)?.name}`, type: "circle" as const })),
  ];
  const total = db.posts.length;
  const approved = db.posts.filter((p) => p.grade.status === "approved").length;

  return (
    <>
      <h1>Review queue</h1>
      <p className="muted">{total} posts graded · {approved} live · {total - approved} kept off the feed</p>

      {crisis.length + crisisPosts.length > 0 && <h2>🚨 Reach out first ({crisis.length + crisisPosts.length})</h2>}
      {crisisPosts.map((p) => (
        <article key={p.id} className="card crisis strong">
          <div className="muted small">@{p.author} on the main feed · <Link href={`/post/${p.id}`}>open</Link></div>
          {p.media && <Media media={p.media} className="post-media" />}
          <p>{p.caption}</p>
          {p.grade.threatSignal && <p className="small"><strong>⚠️ This may also threaten someone else. If a person could be in immediate danger, contact emergency services.</strong></p>}
          <p className="small">Contact this person with crisis resources. Approve to show it on the feed, or reject to keep it private.</p>
          <Decide id={p.id} type="post" />
        </article>
      ))}
      {crisis.map((m) => (
        <article key={m.id} className="card crisis strong">
          <div className="muted small">@{m.author} in {getCircle(m.circle)?.name}</div>
          <p>{m.body}</p>
          {m.grade.threatSignal && <p className="small"><strong>⚠️ This may also threaten someone else. If a person could be in immediate danger, contact emergency services.</strong></p>}
          <p className="small">Contact this person with crisis resources. Approve to show it in the circle, or reject to keep it private.</p>
          <Decide id={m.id} type="circle" />
        </article>
      ))}

      {threats.length > 0 && <h2>⚠️ Possible threats ({threats.length})</h2>}
      {threats.map((t) => (
        <article key={t.id} className="card">
          <div className="muted small">@{t.author} {t.where}</div>
          {t.media && <Media media={t.media} className="post-media" />}
          <p>{t.text}</p>
          <p className="small">This may threaten someone. If a person could be in immediate danger, contact emergency services.</p>
          <Decide id={t.id} type={t.type} />
        </article>
      ))}

      <h2>Posts waiting ({heldPosts.length})</h2>
      {heldPosts.map((p) => (
        <article key={p.id} className="card">
          <div className="muted small">@{p.author} · <Link href={`/post/${p.id}`}>open</Link></div>
          {p.media && <Media media={p.media} className="post-media" />}
          <p>{p.caption}</p>
          <GradeCard grade={p.grade} />
          <Decide id={p.id} type="post" />
        </article>
      ))}

      <h2>Circle messages waiting ({heldMsgs.length})</h2>
      {heldMsgs.map((m) => (
        <article key={m.id} className="card">
          <div className="muted small">@{m.author} in {getCircle(m.circle)?.name}</div>
          <p>{m.body}</p>
          <p className="muted small">{m.grade.summary}</p>
          <Decide id={m.id} type="circle" />
        </article>
      ))}
    </>
  );
}
