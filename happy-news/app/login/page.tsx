import { login } from "../actions";
import { safeNext } from "@/lib/session";

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <div className="card form narrow">
      <h1>Welcome to Happy News ☀️</h1>
      <p className="muted">Pick a username to get started. (Demo sign-in: real accounts come later.)</p>
      <form action={login} className="stack">
        <input name="name" placeholder="username" required minLength={2} maxLength={24} pattern="[A-Za-z0-9_]+" autoFocus />
        <input name="password" type="password" placeholder="password (moderators only)" autoComplete="current-password" />
        <input type="hidden" name="next" value={safeNext(next)} />
        {error === "name" && <p className="error">Usernames are 2–24 letters, numbers, or underscores.</p>}
        {error === "admin" && <p className="error">That username is reserved for moderators. Enter the moderator password, or pick another name.</p>}
        <button className="btn primary">Continue</button>
      </form>
    </div>
  );
}
