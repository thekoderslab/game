"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function parseTimer(formData: FormData) {
  const minutes = Number(formData.get("minutes") ?? 0);
  const seconds = Number(formData.get("seconds") ?? 0);
  return Math.max(10, Math.min(24 * 60 * 60, minutes * 60 + seconds));
}

async function uploadImage(file: File | null, userId: string) {
  if (!file || file.size === 0) return null;
  const supabase = createSupabaseServerClient();
  const extension = file.name.split(".").pop() || "jpg";
  const path = `${userId}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("card-images").upload(path, file, {
    cacheControl: "3600",
    upsert: false
  });
  if (error) throw new Error(error.message);
  const { data } = supabase.storage.from("card-images").getPublicUrl(path);
  return data.publicUrl;
}

export async function saveCard(formData: FormData) {
  const profile = await requireProfile();
  const supabase = createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const imageMode = String(formData.get("imageMode") ?? "url");
  const pastedUrl = String(formData.get("imageUrl") ?? "").trim();
  const file = formData.get("imageFile") as File | null;

  if (!title) throw new Error("Title is required.");

  const imageUrl = imageMode === "upload" ? await uploadImage(file, profile.id) : pastedUrl || null;
  const payload = {
    title,
    description,
    image_url: imageUrl,
    timer_seconds: parseTimer(formData)
  };

  if (id) {
    const { error } = await supabase.from("cards").update(payload).eq("id", id).eq("created_by", profile.id);
    if (error) throw new Error(error.message);
  } else {
    const { data: other } = await supabase.from("profiles").select("id").neq("id", profile.id).single();
    const { error } = await supabase.from("cards").insert({
      ...payload,
      created_by: profile.id,
      assigned_to: other?.id ?? null,
      status: "active"
    });
    if (error) throw new Error(error.message);
  }

  revalidatePath("/board");
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function completeCard(cardId: string) {
  await requireProfile();
  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("cards")
    .update({ status: "archived", completed_at: new Date().toISOString() })
    .eq("id", cardId);

  if (error) return { ok: false, message: error.message };
  revalidatePath("/board");
  revalidatePath("/dashboard/archive");
  return { ok: true };
}

export async function deleteCard(cardId: string) {
  const profile = await requireProfile();
  const supabase = createSupabaseServerClient();
  const { data: card } = await supabase
    .from("cards")
    .select("image_url")
    .eq("id", cardId)
    .eq("created_by", profile.id)
    .single();

  const { error } = await supabase.from("cards").delete().eq("id", cardId).eq("created_by", profile.id);
  if (error) return { ok: false, message: error.message };

  const marker = "/storage/v1/object/public/card-images/";
  if (card?.image_url?.includes(marker)) {
    const objectPath = decodeURIComponent(card.image_url.split(marker)[1] ?? "");
    if (objectPath) await supabase.storage.from("card-images").remove([objectPath]);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/archive");
  return { ok: true };
}

export async function unarchiveCard(cardId: string) {
  const profile = await requireProfile();
  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("cards")
    .update({ status: "active", completed_at: null })
    .eq("id", cardId)
    .eq("created_by", profile.id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/board");
  revalidatePath("/dashboard/archive");
  return { ok: true };
}
