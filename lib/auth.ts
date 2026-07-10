import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const siteCookieName = "hr_site_gate";

export function isSiteUnlocked() {
  return cookies().get(siteCookieName)?.value === "unlocked";
}

export async function requireSiteGate() {
  if (!isSiteUnlocked()) {
    redirect("/");
  }
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = createSupabaseServerClient();
  const { data: authData } = await supabase.auth.getUser();
  const user = authData.user;

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id,name,username,password_set")
    .eq("id", user.id)
    .single();

  return data as Profile | null;
}

export async function requireProfile() {
  await requireSiteGate();
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  return profile;
}

export function otherPartnerName(name: Profile["name"]) {
  return name === "Hamza" ? "Rabia" : "Hamza";
}
