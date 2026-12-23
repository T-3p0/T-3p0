import Link from "next/link";
import { load } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { PostCard, Media } from "@/components/PostCard";
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Feed({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const user = await currentUser();
  const db = load();
  const now = Date.now();
  const live = db.posts.filter((p) => p.grade.status === "approved");
  const stories = live.filter((p) => p.kind === "story" && p.expiresAt && new Date(p.expiresAt).getTime() > now).reverse();
  const category = CATEGORIES.includes(c as Category) ? (c as Category) : null;
  const posts = live.filter((p) => p.kind === "feed" && (!category || p.grade.category === category)).reverse();

  return (
    <>
      {stories.length > 0 && (
        <section className="stories" aria-label="Stories from the last 24 hours">
          {stories.map((s) => (
            <Link key={s.id} href={`/post/${s.id}`} className="story">
              {s.media ? <Media media={s.media} className="story-media" /> : <div className="story-media text">{s.caption.slice(0, 60)}</div>}
              <span>@{s.author}</span>
            </Link>
          ))}
        </section>
      )}

      <nav className="chips">
        <Link href="/" className={`chip ${!category ? "on" : ""}`}>All</Link>
        {CATEGORIES.map((k) => (
          <Link key={k} href={`/?c=${k}`} className={`chip ${category === k ? "on" : ""}`}>{CATEGORY_LABELS[k]}</Link>
        ))}
      </nav>

      {posts.length === 0 ? (
        <div className="card empty">
          <h2>The feed is waiting for its first bit of sunshine.</h2>
          <p>Share something good that happened to you or near you today.</p>
          <Link href="/new" className="btn primary">Share good news</Link>
        </div>
      ) : (
        posts.map((p) => <PostCard key={p.id} post={p} user={user} />)
      )}
    </>
  );
}
