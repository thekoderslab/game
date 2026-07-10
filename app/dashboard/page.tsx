import Link from "next/link";
import { Pencil } from "lucide-react";
import { CardForm } from "@/components/CardForm";
import { DeleteCardButton } from "@/components/CardManageButton";
import { Nav } from "@/components/Nav";
import { requireProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Card } from "@/lib/types";

export default async function DashboardPage({ searchParams }: { searchParams: { edit?: string } }) {
  const profile = await requireProfile();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("cards")
    .select("*")
    .eq("created_by", profile.id)
    .eq("status", "active")
    .order("created_at", { ascending: false });
  const cards = (data ?? []) as Card[];
  const editing = cards.find((card) => card.id === searchParams.edit) ?? null;

  return (
    <>
      <Nav profile={profile} />
      <main className="mx-auto grid w-full max-w-6xl gap-7 px-4 pb-12 sm:px-6 lg:grid-cols-[26rem_1fr]">
        <aside>
          <CardForm editing={editing} />
          <Link className="mt-4 block rounded-[8px] border border-white/80 bg-white/55 px-4 py-3 text-center font-semibold text-wine transition hover:bg-white" href="/dashboard/archive">
            Open archive
          </Link>
        </aside>
        <section>
          <p className="text-sm uppercase tracking-[0.25em] text-rosegold">Your active cards</p>
          <h1 className="font-display text-5xl font-semibold text-wine">Surprises waiting</h1>
          <div className="mt-6 grid gap-4">
            {cards.length === 0 ? (
              <div className="rounded-[8px] border border-white/80 bg-white/65 p-8 text-ink/60">No active cards yet.</div>
            ) : (
              cards.map((card) => (
                <article key={card.id} className="rounded-[8px] border border-white/80 bg-white/70 p-4 shadow-sm sm:flex sm:items-center sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-3xl font-semibold text-wine">{card.title}</h2>
                    <p className="text-sm text-ink/55">{Math.floor(card.timer_seconds / 60)}m {card.timer_seconds % 60}s</p>
                  </div>
                  <div className="mt-4 flex gap-2 sm:mt-0">
                    <Link className="focus-ring inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm text-wine transition hover:bg-petal" href={`/dashboard?edit=${card.id}`}>
                      <Pencil size={16} /> Edit
                    </Link>
                    <DeleteCardButton id={card.id} />
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </>
  );
}
