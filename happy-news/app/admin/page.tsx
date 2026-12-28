import { redirect } from "next/navigation";
import Link from "next/link";
import { load } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/session";
import { moderate } from "../actions";
import { GradeCard } from "@/components/GradeCard";
import { Media } from "@/components/PostCard";
import { getCircle } from "@/lib/circles";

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
  const heldMsgs = db.circleMessages.filter((m) => !m.grade.crisisSignal && m.grade.status === "held");
  const crisisPosts = db.posts.filter((p) => p.grade.crisisSignal && p.grade.status === "held");
  const heldPosts = db.posts.filter((p) => !p.grade.crisisSignal && p.grade.status === "held");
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
          <p className="small">Contact this person with crisis resources. Approve to show it on the feed, or reject to keep it private.</p>
          <Decide id={p.id} type="post" />
        </article>
      ))}
      {crisis.map((m) => (
        <article key={m.id} className="card crisis strong">
          <div className="muted small">@{m.author} in {getCircle(m.circle)?.name}</div>
          <p>{m.body}</p>
          <p className="small">Contact this person with crisis resources. Approve to show it in the circle, or reject to keep it private.</p>
          <Decide id={m.id} type="circle" />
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
