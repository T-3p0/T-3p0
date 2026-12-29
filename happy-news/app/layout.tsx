import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { currentUser, isAdmin } from "@/lib/session";
import { logout } from "./actions";

export const metadata: Metadata = {
  title: "Happy News",
  description: "Only good news gets through.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/" className="brand"><img src="/logo.svg" alt="Happy News" width={201} height={40} /></Link>
          <nav>
            <Link href="/">Feed</Link>
            <Link href="/circles">Circles</Link>
            {isAdmin(user) && <Link href="/admin">Review</Link>}
            {user ? (
              <>
                <Link href={`/u/${user}`}>@{user}</Link>
                <form action={logout}><button className="linkish">Sign out</button></form>
              </>
            ) : (
              <Link href="/login">Sign in</Link>
            )}
            <Link href="/new" className="btn primary small">+ Share good news</Link>
          </nav>
        </header>
        <main className="wrap">{children}</main>
        <footer className="foot muted small">
          Every post is checked by AI before anyone sees it. Having a hard time? <Link href="/circles">Find a support circle</Link> or call or text <a href="tel:988">988</a> (US).
        </footer>
      </body>
    </html>
  );
}
