"use client";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, pending: pendingLabel }: { children: React.ReactNode; pending?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn primary" disabled={pending}>
      {pending ? pendingLabel ?? "Working…" : children}
    </button>
  );
}
