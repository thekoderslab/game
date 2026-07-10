"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { siteCookieName } from "@/lib/auth";

export async function unlockSite(formData: FormData) {
  const password = String(formData.get("sitePassword") ?? "");
  const expected = process.env.SITE_PASSWORD ?? "Rabia@Hamza6969";

  if (password !== expected) {
    return { ok: false, message: "That is not our little secret." };
  }

  cookies().set(siteCookieName, "unlocked", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30,
    path: "/"
  });

  redirect("/login");
}

export async function login(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const admin = createSupabaseAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select("email,password_set")
    .eq("username", username)
    .single();

  if (!profile) return { ok: false, message: "Use Hamza or Rabia." };
  if (!profile.password_set) return { ok: false, needsPassword: true, message: "Set your password first." };

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: profile.email,
    password
  });

  if (error) return { ok: false, message: "Password did not match." };
  redirect("/board");
}

export async function setFirstPassword(formData: FormData) {
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!["hamza", "rabia"].includes(username)) return { ok: false, message: "Use Hamza or Rabia." };
  if (password.length < 8) return { ok: false, message: "Use at least 8 characters." };
  if (password !== confirm) return { ok: false, message: "The passwords do not match." };

  const admin = createSupabaseAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id,email,password_set")
    .eq("username", username)
    .single();

  if (!profile) return { ok: false, message: "This account has not been seeded yet." };
  if (profile.password_set) return { ok: false, message: "This password is already set. Please log in." };

  const { error: updateError } = await admin.auth.admin.updateUserById(profile.id, { password });
  if (updateError) return { ok: false, message: updateError.message };

  await admin.from("profiles").update({ password_set: true }).eq("id", profile.id);

  const supabase = createSupabaseServerClient();
  const { error: loginError } = await supabase.auth.signInWithPassword({ email: profile.email, password });
  if (loginError) return { ok: false, message: "Password saved, but sign-in failed. Please log in." };

  redirect("/board");
}

export async function logout() {
  const supabase = createSupabaseServerClient();
  await supabase.auth.signOut();
  cookies().delete(siteCookieName);
  redirect("/");
}
