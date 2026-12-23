"use client";
import { useActionState, useState } from "react";
import { createPost, type CreateState } from "../actions";
import { SubmitButton } from "@/components/SubmitButton";

export function NewPostForm() {
  const [state, action] = useActionState<CreateState, FormData>(createPost, {});
  const [preview, setPreview] = useState<{ url: string; video: boolean } | null>(null);
  return (
    <form action={action} className="card form">
      <div className="seg">
        <label><input type="radio" name="kind" value="feed" defaultChecked /> Post to feed</label>
        <label><input type="radio" name="kind" value="story" /> 24-hour story</label>
      </div>
      <label className="drop">
        <input
          type="file"
          name="media"
          accept="video/mp4,video/quicktime,video/webm,image/jpeg,image/png,image/webp,image/gif"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setPreview(f ? { url: URL.createObjectURL(f), video: f.type.startsWith("video") } : null);
          }}
        />
        {preview ? (
          preview.video ? <video src={preview.url} className="post-media" muted controls /> : <img src={preview.url} className="post-media" alt="" />
        ) : (
          <span>📹 Add a video (up to 3 min) or photo</span>
        )}
      </label>
      <textarea name="caption" rows={4} placeholder="What's the good news? Who, where, what happened?" maxLength={2000} />
      <input name="location" placeholder="Where? (optional)" maxLength={80} />
      {state.error && <p className="error">{state.error}</p>}
      <SubmitButton pending="Our AI is checking for good vibes…">Submit for review</SubmitButton>
      <p className="muted small">
        Every upload is reviewed by AI before it goes live. We look for joy and kindness, and keep out violence, tragedy, politics, ragebait, ads, and cruelty.
      </p>
    </form>
  );
}
