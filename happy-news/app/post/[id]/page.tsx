import { notFound } from "next/navigation";
import Link from "next/link";
import { load } from "@/lib/db";
import { currentUser, isAdmin } from "@/lib/session";
import { PostCard, Media } from "@/components/PostCard";
import { GradeCard } from "@/components/GradeCard";
import { CrisisBanner } from "@/components/CrisisBanner";

export const dynamic = "force-dynamic";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await currentUser();
  const post = load().posts.find((p) => p.id === id);
  if (!post) notFound();
  const isOwner = user === post.author;
  // Unapproved posts are visible only to their author and moderators.
  if (post.grade.status !== "approved" && !isOwner && !isAdmin(user)) notFound();

  // Someone who may be in danger gets help first, not a score and a list of broken rules.
  const showCrisisHelp = isOwner && post.grade.crisisSignal;

  return (
    <>
      {showCrisisHelp && <CrisisBanner strong />}
      {showCrisisHelp && post.grade.status !== "approved" && (
        <p className="muted">Your post is private for now. Only you and our moderators can see it.</p>
      )}
      {(isAdmin(user) || (isOwner && !showCrisisHelp)) && <GradeCard grade={post.grade} />}
      {post.grade.status === "approved" ? (
        <PostCard post={post} user={user} />
      ) : (
        <article className="card post dim">
          {post.media && <Media media={post.media} className="post-media" />}
          <p className="caption">{post.caption}</p>
        </article>
      )}
      <p><Link href="/">← Back to the feed</Link>{isOwner && !showCrisisHelp && post.grade.status !== "approved" && <> · <Link href="/new">Try another post</Link></>}</p>
    </>
  );
}
