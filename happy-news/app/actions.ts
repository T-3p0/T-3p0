"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { adminLoginAllowed, currentUser, isAdmin, normalizeName, safeNext, sessionValue, SESSION_COOKIE } from "@/lib/session";
import { load, newId, update } from "@/lib/db";
import fs from "node:fs";
import { MAX_VIDEO_SECONDS, saveUpload, videoDuration } from "@/lib/media";
import { grade } from "@/lib/grader";
import { getCircle } from "@/lib/circles";
import type { Post } from "@/lib/types";

async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export async function login(formData: FormData) {
  const name = normalizeName(String(formData.get("name") ?? ""));
  const next = safeNext(formData.get("next"));
  if (name.length < 2) redirect(`/login?error=name&next=${encodeURIComponent(next)}`);
  if (isAdmin(name) && !adminLoginAllowed(String(formData.get("password") ?? ""))) {
    redirect(`/login?error=admin&next=${encodeURIComponent(next)}`);
  }
  (await cookies()).set(SESSION_COOKIE, sessionValue(name), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365, secure: process.env.NODE_ENV === "production",
  });
  redirect(next);
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}

export type CreateState = { error?: string };

export async function createPost(_prev: CreateState, formData: FormData): Promise<CreateState> {
  const author = await requireUser();
  const caption = String(formData.get("caption") ?? "").trim().slice(0, 2000);
  const location = String(formData.get("location") ?? "").trim().slice(0, 80) || undefined;
  const kind = formData.get("kind") === "story" ? "story" : "feed";
  const file = formData.get("media");

  let media: Post["media"];
  let mediaPath: string | undefined;
  if (file instanceof File && file.size > 0) {
    try {
      const saved = await saveUpload(file);
      if (saved.kind === "video" && (await videoDuration(saved.fullPath)) > MAX_VIDEO_SECONDS) {
        fs.rmSync(saved.fullPath, { force: true });
        return { error: "Videos can be up to 3 minutes long for now. Try trimming it." };
      }
      media = { kind: saved.kind, file: saved.file, mime: saved.mime };
      mediaPath = saved.fullPath;
    } catch (e) {
      return { error: (e as Error).message };
    }
  }
  if (!media && caption.length < 10) return { error: "Add a photo or video, or write at least a sentence about your good news." };

  const result = await grade({ caption, mode: "feed", mediaKind: media?.kind ?? "none", mediaPath });
  const now = new Date();
  const post: Post = {
    id: newId(),
    author,
    kind,
    caption,
    location,
    media,
    grade: result,
    uplifts: [],
    createdAt: now.toISOString(),
    expiresAt: kind === "story" ? new Date(now.getTime() + 24 * 3600 * 1000).toISOString() : undefined,
  };
  update((db) => db.posts.push(post));
  revalidatePath("/");
  redirect(`/post/${post.id}`);
}

export async function toggleUplift(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  update((db) => {
    const p = db.posts.find((x) => x.id === id);
    if (!p || p.grade.status !== "approved") return;
    p.uplifts = p.uplifts.includes(user) ? p.uplifts.filter((u) => u !== user) : [...p.uplifts, user];
  });
  revalidatePath("/");
  revalidatePath(`/post/${id}`);
}

export type CircleState = { error?: string; notice?: "rejected" | "held" | "crisis"; feedback?: string };

export async function postToCircle(_prev: CircleState, formData: FormData): Promise<CircleState> {
  const author = await requireUser();
  const slug = String(formData.get("circle"));
  if (!getCircle(slug)) return { error: "That circle doesn't exist." };
  const body = String(formData.get("body") ?? "").trim().slice(0, 4000);
  const replyTo = String(formData.get("replyTo") ?? "") || undefined;
  if (body.length < 2) return { error: "Write a little something first." };
  if (replyTo && !load().circleMessages.some((m) => m.id === replyTo && m.circle === slug && m.grade.status === "approved")) {
    return { error: "That conversation isn't available anymore." };
  }

  const result = await grade({ caption: body, mode: "circle", mediaKind: "none" });
  update((db) =>
    db.circleMessages.push({ id: newId(), circle: slug, author, body, replyTo, grade: result, hugs: [], createdAt: new Date().toISOString() }),
  );
  revalidatePath(`/circles/${slug}`);
  if (result.crisisSignal) return { notice: "crisis", feedback: result.feedback };
  if (result.status === "rejected") return { notice: "rejected", feedback: result.feedback };
  if (result.status === "held") return { notice: "held", feedback: result.feedback };
  return {};
}

export async function toggleHug(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  let circle = "";
  update((db) => {
    const m = db.circleMessages.find((x) => x.id === id);
    if (!m) return;
    circle = m.circle;
    m.hugs = m.hugs.includes(user) ? m.hugs.filter((u) => u !== user) : [...m.hugs, user];
  });
  if (circle) revalidatePath(`/circles/${circle}`);
}

export async function moderate(formData: FormData) {
  const user = await requireUser();
  if (!isAdmin(user)) redirect("/");
  const id = String(formData.get("id"));
  const type = String(formData.get("type"));
  const decision = formData.get("decision") === "approve" ? "approved" : "rejected";
  update((db) => {
    const item = type === "post" ? db.posts.find((p) => p.id === id) : db.circleMessages.find((m) => m.id === id);
    if (!item) return;
    item.grade = { ...item.grade, status: decision };
    if (type === "post") (item as Post).reviewedBy = user;
  });
  revalidatePath("/admin");
  revalidatePath("/");
}
