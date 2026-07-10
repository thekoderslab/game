import Link from "next/link";
import { DeleteCardButton, UnarchiveCardButton } from "@/components/CardManageButton";
import { Nav } from "@/components/Nav";
import { requireProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Card } from "@/lib/types";

export default async function ArchivePage() {
  const profile = await requireProfile();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("cards")
    .select("*")
    .eq("created_by", profile.id)
    .eq("status", "archived")
    .order("completed_at", { ascending: false });
  const cards = (data ?? []) as Card[];

  return (
    <>
      <Nav profile={profile} />
      <main className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
        <Link className="text-sm font-semibold text-wine underline decoration-wine/30 underline-offset-4" href="/dashboard">Back to dashboard</Link>
        <p className="mt-6 text-sm uppercase tracking-[0.25em] text-rosegold">Only yours to manage</p>
        <h1 className="font-display text-5xl font-semibold text-wine">Archive</h1>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.length === 0 ? (
            <div className="rounded-[8px] border border-white/80 bg-white/65 p-8 text-ink/60 sm:col-span-2 lg:col-span-3">Nothing completed yet.</div>
          ) : (
            cards.map((card) => (
              <article key={card.id} className="overflow-hidden rounded-[8px] border border-white/80 bg-white/70 shadow-sm">
                {card.image_url ? <img className="h-44 w-full object-cover" src={card.image_url} alt="" /> : <div className="heart-bg h-44" />}
                <div className="p-4">
                  <h2 className="font-display text-3xl font-semibold text-wine">{card.title}</h2>
                  <p className="mt-1 text-sm text-ink/55">{card.completed_at ? new Date(card.completed_at).toLocaleDateString() : "Completed"}</p>
                  <div className="mt-4 flex gap-2">
                    <UnarchiveCardButton id={card.id} />
                    <DeleteCardButton id={card.id} />
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </main>
    </>
  );
}
