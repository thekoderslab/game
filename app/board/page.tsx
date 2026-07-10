import { Nav } from "@/components/Nav";
import { BoardClient } from "@/components/BoardClient";
import { requireProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Card } from "@/lib/types";

export default async function BoardPage() {
  const profile = await requireProfile();
  const supabase = createSupabaseServerClient();
  const { data } = await supabase
    .from("cards")
    .select("*")
    .eq("status", "active")
    .order("created_at", { ascending: false });

  return (
    <>
      <Nav profile={profile} />
      <BoardClient cards={(data ?? []) as Card[]} />
    </>
  );
}
