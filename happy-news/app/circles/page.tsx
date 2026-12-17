import Link from "next/link";
import { CIRCLES } from "@/lib/circles";
import { load } from "@/lib/db";
import { CrisisBanner } from "@/components/CrisisBanner";

export const dynamic = "force-dynamic";

export default function Circles() {
  const db = load();
  return (
    <>
      <h1>Support Circles</h1>
      <p className="muted">
        Small, kind communities for whatever you're going through. Here it's okay not to be okay.
        Every message is checked by AI so these stay safe spaces: honesty welcome, cruelty never.
      </p>
      <CrisisBanner />
      <div className="grid">
        {CIRCLES.map((c) => {
          const count = db.circleMessages.filter((m) => m.circle === c.slug && m.grade.status === "approved").length;
          return (
            <Link key={c.slug} href={`/circles/${c.slug}`} className="card circle-tile">
              <div className="emoji">{c.emoji}</div>
              <h3>{c.name}</h3>
              <p className="muted small">{c.blurb}</p>
              <span className="muted small">{count} messages</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
