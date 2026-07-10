"use client";

import { useState, useTransition } from "react";
import { Heart, KeyRound, Lock } from "lucide-react";
import { login, setFirstPassword, unlockSite } from "@/app/actions/auth";

export function SiteGate() {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <main className="heart-bg grid min-h-screen place-items-center px-4">
      <form
        action={(formData) => startTransition(async () => {
          const result = await unlockSite(formData);
          if (result?.message) setMessage(result.message);
        })}
        className="w-full max-w-md rounded-[8px] border border-white/80 bg-white/72 p-8 shadow-glow backdrop-blur"
      >
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-full bg-blush/10 text-blush">
          <Heart aria-hidden />
        </div>
        <h1 className="text-center font-display text-5xl font-semibold text-wine">For Hamza & Rabia</h1>
        <label className="mt-8 block text-sm font-medium text-ink/70" htmlFor="sitePassword">
          Enter Password
        </label>
        <input
          className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3"
          id="sitePassword"
          name="sitePassword"
          type="password"
          required
          autoFocus
        />
        {message ? <p className="mt-3 text-sm text-blush">{message}</p> : null}
        <button className="focus-ring mt-6 w-full rounded-[8px] bg-wine px-5 py-3 font-semibold text-white shadow-glow transition hover:bg-blush" disabled={pending}>
          {pending ? "Opening..." : "Enter"}
        </button>
      </form>
    </main>
  );
}

export function LoginPanel() {
  const [mode, setMode] = useState<"login" | "set">("login");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <section className="w-full max-w-5xl overflow-hidden rounded-[8px] border border-white/80 bg-white/70 shadow-glow backdrop-blur md:grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="heart-bg flex min-h-72 flex-col justify-end p-8">
          <p className="text-sm uppercase tracking-[0.25em] text-rosegold">Private board</p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-wine">Little surprises, kept between two people.</h1>
        </div>
        <form
          action={(formData) => startTransition(async () => {
            setMessage("");
            const result = mode === "login" ? await login(formData) : await setFirstPassword(formData);
            if ((result as { needsPassword?: boolean } | undefined)?.needsPassword) setMode("set");
            if (result?.message) setMessage(result.message);
          })}
          className="p-7 sm:p-10"
        >
          <div className="mb-7 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-full bg-blush/10 text-blush">
              {mode === "login" ? <Lock aria-hidden size={20} /> : <KeyRound aria-hidden size={20} />}
            </div>
            <div>
              <h2 className="font-display text-4xl font-semibold text-wine">{mode === "login" ? "Login" : "Set your password"}</h2>
              <p className="text-sm text-ink/60">{mode === "login" ? "Hamza or Rabia only." : "First visit only, then it becomes your login."}</p>
            </div>
          </div>
          <label className="block text-sm font-medium text-ink/70" htmlFor="username">Name</label>
          <select className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" id="username" name="username">
            <option value="hamza">Hamza</option>
            <option value="rabia">Rabia</option>
          </select>
          <label className="mt-5 block text-sm font-medium text-ink/70" htmlFor="password">Password</label>
          <input className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" id="password" name="password" type="password" required />
          {mode === "set" ? (
            <>
              <label className="mt-5 block text-sm font-medium text-ink/70" htmlFor="confirm">Confirm</label>
              <input className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" id="confirm" name="confirm" type="password" required />
            </>
          ) : null}
          {message ? <p className="mt-4 text-sm text-blush">{message}</p> : null}
          <button className="focus-ring mt-7 w-full rounded-[8px] bg-wine px-5 py-3 font-semibold text-white transition hover:bg-blush" disabled={pending}>
            {pending ? "One moment..." : mode === "login" ? "Login" : "Save password"}
          </button>
          <button type="button" className="mt-4 text-sm text-wine underline decoration-wine/30 underline-offset-4" onClick={() => { setMessage(""); setMode(mode === "login" ? "set" : "login"); }}>
            {mode === "login" ? "First time? Set your password" : "Already set? Login"}
          </button>
        </form>
      </section>
    </main>
  );
}
