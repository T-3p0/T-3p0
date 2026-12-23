import Link from "next/link";
import { load } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { PostCard } from "@/components/PostCard";

export const dynamic = "force-dynamic";

const STATUS = { approved: "Live", rejected: "Not approved", held: "In review" };

export default async function Profile({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const user = await currentUser();
  const mine = user === name;
  const posts = load().posts.filter((p) => p.author === name).reverse();
  const live = posts.filter((p) => p.grade.status === "approved");
  const uplifts = live.reduce((n, p) => n + p.uplifts.length, 0);

  return (
    <>
      <section className="card profile">
        <div className="avatar big">{name[0]?.toUpperCase()}</div>
        <div>
          <h1>@{name}</h1>
          <p className="muted">{live.length} posts · ☀️ {uplifts} uplifts received</p>
        </div>
      </section>
      {mine && posts.some((p) => p.grade.status !== "approved") && (
        <section className="card">
          <h2>Your submissions</h2>
          <ul className="list">
            {posts.filter((p) => p.grade.status !== "approved").map((p) => (
              <li key={p.id}>
                <Link href={`/post/${p.id}`}>{p.caption.slice(0, 70) || "(media post)"}</Link>{" "}
                <span className={`chip status-${p.grade.status}`}>{STATUS[p.grade.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {live.map((p) => <PostCard key={p.id} post={p} user={user} />)}
      {live.length === 0 && <p className="muted">No posts yet.</p>}
    </>
  );
}
