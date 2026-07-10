import Link from "next/link";
import { logout } from "@/app/actions/auth";
import type { Profile } from "@/lib/types";

export function Nav({ profile }: { profile: Profile }) {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
      <Link href="/board" className="font-display text-3xl font-semibold text-wine">
        Hamza & Rabia
      </Link>
      <nav className="flex items-center gap-2 text-sm">
        <Link className="rounded-full px-4 py-2 text-ink/75 transition hover:bg-white/60" href="/board">
          Board
        </Link>
        <Link className="rounded-full px-4 py-2 text-ink/75 transition hover:bg-white/60" href="/dashboard">
          {profile.name}
        </Link>
        <form action={logout}>
          <button className="rounded-full border border-wine/15 bg-white/60 px-4 py-2 text-wine transition hover:bg-white">
            Logout
          </button>
        </form>
      </nav>
    </header>
  );
}
