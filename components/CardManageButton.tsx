"use client";

import { useTransition } from "react";
import { ArchiveRestore, Trash2 } from "lucide-react";
import { deleteCard, unarchiveCard } from "@/app/actions/cards";

export function DeleteCardButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      className="focus-ring inline-flex items-center gap-2 rounded-full border border-blush/20 px-3 py-2 text-sm text-blush transition hover:bg-blush hover:text-white disabled:opacity-60"
      disabled={pending}
      onClick={() => {
        if (window.confirm("Permanently delete this card?")) startTransition(async () => { await deleteCard(id); });
      }}
    >
      <Trash2 size={16} /> Delete
    </button>
  );
}

export function UnarchiveCardButton({ id }: { id: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      className="focus-ring inline-flex items-center gap-2 rounded-full bg-wine px-3 py-2 text-sm text-white transition hover:bg-blush disabled:opacity-60"
      disabled={pending}
      onClick={() => startTransition(async () => { await unarchiveCard(id); })}
    >
      <ArchiveRestore size={16} /> Unarchive
    </button>
  );
}
