import { login } from "../actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  return (
    <div className="card form narrow">
      <h1>Welcome to Happy News ☀️</h1>
      <p className="muted">Pick a username to get started. (Demo sign-in: real accounts come later.)</p>
      <form action={login} className="stack">
        <input name="name" placeholder="username" required minLength={2} maxLength={24} pattern="[A-Za-z0-9_]+" autoFocus />
        <input type="hidden" name="next" value={next && next.startsWith("/") ? next : "/"} />
        {error && <p className="error">Usernames are 2–24 letters, numbers, or underscores.</p>}
        <button className="btn primary">Continue</button>
      </form>
    </div>
  );
}
