"use client";
import { useActionState, useRef, useEffect } from "react";
import { postToCircle, type CircleState } from "@/app/actions";
import { SubmitButton } from "@/components/SubmitButton";
import { CrisisBanner } from "@/components/CrisisBanner";

export function CircleComposer({ circle, replyTo, placeholder }: { circle: string; replyTo?: string; placeholder?: string }) {
  const [state, action] = useActionState<CircleState, FormData>(postToCircle, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state.error && state.notice !== "rejected") ref.current?.reset();
  }, [state]);
  return (
    <>
      {state.notice === "crisis" && <CrisisBanner strong />}
      <form ref={ref} action={action} className={replyTo ? "reply-form" : "card form"}>
        <input type="hidden" name="circle" value={circle} />
        {replyTo && <input type="hidden" name="replyTo" value={replyTo} />}
        <textarea name="body" rows={replyTo ? 2 : 4} placeholder={placeholder ?? "Share what's on your heart…"} maxLength={4000} required />
        {state.error && <p className="error">{state.error}</p>}
        {state.notice === "rejected" && <p className="error">💛 {state.feedback}</p>}
        {state.notice === "held" && <p className="muted">⏳ {state.feedback}</p>}
        <SubmitButton pending="Checking…">{replyTo ? "Reply" : "Share with the circle"}</SubmitButton>
      </form>
    </>
  );
}
