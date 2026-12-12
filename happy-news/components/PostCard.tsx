import Link from "next/link";
import { toggleUplift } from "@/app/actions";
import { CATEGORY_LABELS, type Post } from "@/lib/types";
import { timeAgo } from "@/lib/time";

export function Media({ media, className }: { media: NonNullable<Post["media"]>; className?: string }) {
  const src = `/media/${media.file}`;
  return media.kind === "video" ? (
    <video className={className} src={src} controls playsInline preload="metadata" />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={src} alt="" />
  );
}

export function PostCard({ post, user }: { post: Post; user: string | null }) {
  const uplifted = !!user && post.uplifts.includes(user);
  return (
    <article className="card post">
      <header className="post-head">
        <Link href={`/u/${post.author}`} className="avatar">{post.author[0]?.toUpperCase()}</Link>
        <div>
          <Link href={`/u/${post.author}`} className="author">@{post.author}</Link>
          <div className="muted small">
            {timeAgo(post.createdAt)}
            {post.location ? ` · ${post.location}` : ""}
          </div>
        </div>
        <span className="chip">{CATEGORY_LABELS[post.grade.category]}</span>
      </header>
      {post.media && <Media media={post.media} className="post-media" />}
      {post.caption && <p className="caption">{post.caption}</p>}
      <footer className="post-foot">
        <form action={toggleUplift}>
          <input type="hidden" name="id" value={post.id} />
          <button className={`uplift ${uplifted ? "on" : ""}`} disabled={!user} title={user ? "Uplift" : "Sign in to uplift"}>
            ☀️ {post.uplifts.length > 0 ? post.uplifts.length : ""} Uplift
          </button>
        </form>
        <Link href={`/post/${post.id}`} className="muted small joy">Joy Score {post.grade.score}</Link>
      </footer>
    </article>
  );
}
