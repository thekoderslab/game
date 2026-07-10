"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Heart, Shuffle, Volume2, VolumeX, X } from "lucide-react";
import { completeCard } from "@/app/actions/cards";
import type { Card } from "@/lib/types";

function shuffled(cards: Card[]) {
  return [...cards].sort(() => Math.random() - 0.5);
}

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function BoardClient({ cards }: { cards: Card[] }) {
  const [ordered, setOrdered] = useState(() => shuffled(cards));
  const [selected, setSelected] = useState<Card | null>(null);
  const [left, setLeft] = useState(0);
  const [muted, setMuted] = useState(false);
  const [doneMessage, setDoneMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const progress = useMemo(() => {
    if (!selected) return 0;
    return Math.max(0, Math.min(1, left / selected.timer_seconds));
  }, [left, selected]);

  function stopTimer() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = null;
  }

  function openCard(card: Card) {
    stopTimer();
    setSelected(card);
    setLeft(card.timer_seconds);
    intervalRef.current = setInterval(() => {
      setLeft((current) => {
        const next = Math.max(0, current - 1);
        if (next > 0 && next <= 10 && !muted) {
          audioRef.current?.play().catch(() => undefined);
        }
        if (next === 0) stopTimer();
        return next;
      });
    }, 1000);
  }

  function closeCard() {
    stopTimer();
    setSelected(null);
  }

  function markComplete() {
    if (!selected) return;
    const cardId = selected.id;
    closeCard();
    setOrdered((current) => current.filter((card) => card.id !== cardId));
    startTransition(async () => {
      const result = await completeCard(cardId);
      setDoneMessage(result.ok ? "Done! Saved to their archive." : result.message ?? "Could not complete this card.");
      window.setTimeout(() => setDoneMessage(""), 3200);
    });
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6">
      <audio ref={audioRef} src="/sounds/tick.wav" preload="auto" />
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-rosegold">Shared main board</p>
          <h1 className="font-display text-5xl font-semibold text-wine">Pick a secret card</h1>
        </div>
        <div className="flex gap-2">
          <button className="focus-ring grid h-11 w-11 place-items-center rounded-full bg-white/70 text-wine shadow-sm transition hover:bg-white" onClick={() => setMuted((value) => !value)} aria-label={muted ? "Unmute timer ticks" : "Mute timer ticks"}>
            {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
          <button className="focus-ring inline-flex h-11 items-center gap-2 rounded-full bg-wine px-4 font-semibold text-white transition hover:bg-blush" onClick={() => setOrdered(shuffled(ordered))}>
            <Shuffle size={18} /> Shuffle
          </button>
        </div>
      </div>

      {doneMessage ? <div className="mb-5 rounded-[8px] border border-blush/20 bg-white/75 px-4 py-3 text-blush shadow-sm">{doneMessage}</div> : null}

      {ordered.length === 0 ? (
        <div className="rounded-[8px] border border-white/80 bg-white/65 p-10 text-center shadow-sm">
          <p className="font-display text-3xl text-wine">No tasks yet.</p>
          <p className="mt-2 text-ink/60">Create one from your dashboard.</p>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {ordered.map((card) => (
            <motion.button
              layout
              key={card.id}
              className="focus-ring group aspect-[4/5] rounded-[8px] border border-white/80 bg-white/65 p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-glow"
              onClick={() => openCard(card)}
            >
              <span className="grid h-full place-items-center rounded-[8px] border border-blush/10 bg-gradient-to-br from-white via-petal to-rose-100">
                <Heart className="text-blush transition group-hover:scale-110 group-hover:drop-shadow" size={44} strokeWidth={1.4} />
              </span>
            </motion.button>
          ))}
        </motion.div>
      )}

      <AnimatePresence>
        {selected ? (
          <motion.div className="fixed inset-0 z-50 grid place-items-center bg-wine/35 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.article className="relative max-h-[92vh] w-full max-w-2xl overflow-auto rounded-[8px] border border-white/80 bg-petal p-5 shadow-glow sm:p-7" initial={{ scale: 0.94, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 12 }}>
              <button className="focus-ring absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/80 text-wine" onClick={closeCard} aria-label="Close task">
                <X size={18} />
              </button>
              {selected.image_url ? <img className="mb-5 max-h-72 w-full rounded-[8px] object-cover" src={selected.image_url} alt="" /> : null}
              <h2 className="pr-12 font-display text-5xl font-semibold text-wine">{selected.title}</h2>
              {selected.description ? <p className="mt-3 whitespace-pre-wrap text-ink/75">{selected.description}</p> : null}
              <div className="mt-7 grid gap-5 sm:grid-cols-[12rem_1fr] sm:items-center">
                <div className="relative mx-auto grid h-44 w-44 place-items-center rounded-full" style={{ background: `conic-gradient(${left <= 10 ? "#b94f6f" : "#c79b68"} ${progress * 360}deg, rgba(92,24,50,.1) 0deg)` }}>
                  <div className="grid h-36 w-36 place-items-center rounded-full bg-petal">
                    <span className="font-display text-4xl font-semibold text-wine">{formatTime(left)}</span>
                  </div>
                </div>
                <button className="focus-ring inline-flex items-center justify-center gap-2 rounded-[8px] bg-wine px-5 py-4 font-semibold text-white transition hover:bg-blush disabled:opacity-70" onClick={markComplete} disabled={pending}>
                  <Check size={19} /> Complete
                </button>
              </div>
            </motion.article>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
