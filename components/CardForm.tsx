"use client";

import { useState } from "react";
import { Image, Link as LinkIcon, Save } from "lucide-react";
import { saveCard } from "@/app/actions/cards";
import type { Card } from "@/lib/types";

export function CardForm({ editing }: { editing?: Card | null }) {
  const [mode, setMode] = useState<"url" | "upload">("url");
  const total = editing?.timer_seconds ?? 15 * 60;

  return (
    <form action={saveCard} className="rounded-[8px] border border-white/80 bg-white/70 p-5 shadow-sm">
      <input type="hidden" name="id" value={editing?.id ?? ""} />
      <input type="hidden" name="imageMode" value={mode} />
      <h2 className="font-display text-4xl font-semibold text-wine">{editing ? "Edit card" : "Create card"}</h2>
      <label className="mt-5 block text-sm font-medium text-ink/70" htmlFor="title">Title</label>
      <input className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" id="title" name="title" required defaultValue={editing?.title ?? ""} />
      <label className="mt-5 block text-sm font-medium text-ink/70" htmlFor="description">Description</label>
      <textarea className="focus-ring mt-2 min-h-28 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" id="description" name="description" defaultValue={editing?.description ?? ""} />
      <div className="mt-5 flex rounded-[8px] border border-wine/15 bg-white p-1">
        <button type="button" className={`focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-3 py-2 text-sm ${mode === "url" ? "bg-wine text-white" : "text-wine"}`} onClick={() => setMode("url")}>
          <LinkIcon size={16} /> URL
        </button>
        <button type="button" className={`focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-[6px] px-3 py-2 text-sm ${mode === "upload" ? "bg-wine text-white" : "text-wine"}`} onClick={() => setMode("upload")}>
          <Image size={16} /> Upload
        </button>
      </div>
      {mode === "url" ? (
        <>
          <label className="mt-4 block text-sm font-medium text-ink/70" htmlFor="imageUrl">Image URL</label>
          <input className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" id="imageUrl" name="imageUrl" type="url" defaultValue={editing?.image_url ?? ""} />
        </>
      ) : (
        <>
          <label className="mt-4 block text-sm font-medium text-ink/70" htmlFor="imageFile">Image file</label>
          <input className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" id="imageFile" name="imageFile" type="file" accept="image/*" />
        </>
      )}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium text-ink/70">Minutes
          <input className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" name="minutes" type="number" min="0" max="1440" defaultValue={Math.floor(total / 60)} />
        </label>
        <label className="block text-sm font-medium text-ink/70">Seconds
          <input className="focus-ring mt-2 w-full rounded-[8px] border border-wine/15 bg-white px-4 py-3" name="seconds" type="number" min="0" max="59" defaultValue={total % 60} />
        </label>
      </div>
      <button className="focus-ring mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-wine px-5 py-3 font-semibold text-white transition hover:bg-blush">
        <Save size={18} /> {editing ? "Save changes" : "Create surprise"}
      </button>
    </form>
  );
}
