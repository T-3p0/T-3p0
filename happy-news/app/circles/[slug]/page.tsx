import { notFound } from "next/navigation";
import Link from "next/link";
import { getCircle } from "@/lib/circles";
import { load } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { toggleHug } from "@/app/actions";
import { timeAgo } from "@/lib/time";
import { CircleComposer } from "./CircleComposer";
import type { CircleMessage } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CirclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const circle = getCircle(slug);
  if (!circle) notFound();
  const user = await currentUser();
  const all = load().circleMessages.filter((m) => m.circle === slug);
  // Approved messages for everyone; your own pending ones for you.
  const visible = all.filter((m) => m.grade.status === "approved" || (m.author === user && m.grade.status === "held"));
  const top = visible.filter((m) => !m.replyTo).reverse();
  const replies = (id: string) => visible.filter((m) => m.replyTo === id);

  const Msg = ({ m }: { m: CircleMessage }) => (
    <div className={`msg ${m.grade.status === "held" ? "dim" : ""}`}>
      <div className="muted small">@{m.author} · {timeAgo(m.createdAt)}{m.grade.status === "held" && " · only you can see this while it's reviewed"}</div>
      <p>{m.body}</p>
      {m.grade.status === "approved" && (
        <form action={toggleHug}>
          <input type="hidden" name="id" value={m.id} />
          <button className={`uplift ${user && m.hugs.includes(user) ? "on" : ""}`} disabled={!user}>🫂 {m.hugs.length || ""} Hug</button>
        </form>
      )}
    </div>
  );

  return (
    <>
      <p><Link href="/circles">← All circles</Link></p>
      <h1>{circle.emoji} {circle.name}</h1>
      <p className="muted">{circle.blurb}</p>
      {user ? <CircleComposer circle={slug} /> : <p className="card"><Link href={`/login?next=/circles/${slug}`}>Sign in</Link> to join the conversation.</p>}
      {top.length === 0 && <p className="muted">No messages yet. You could be the first to say hello.</p>}
      {top.map((m) => (
        <article key={m.id} className="card thread">
          <Msg m={m} />
          <div className="replies">
            {replies(m.id).map((r) => <Msg key={r.id} m={r} />)}
            {user && m.grade.status === "approved" && <CircleComposer circle={slug} replyTo={m.id} placeholder="Offer some support…" />}
          </div>
        </article>
      ))}
    </>
  );
}
