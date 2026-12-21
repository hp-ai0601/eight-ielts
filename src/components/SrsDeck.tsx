"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue } from "framer-motion";
import {
  CheckCircle2,
  Flame,
  Keyboard,
  Lightbulb,
  Plus,
  RotateCw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { speak } from "@/lib/speech";
import { fmtInterval, nextInterval, type Grade } from "@/lib/srs";
import { addLexItems, due, gradeCard, type State } from "@/lib/store";
import { LEXICON } from "@/lib/lexicon";
import { POS_VI } from "@/lib/pos";
import { mnemonicOf } from "@/lib/mnemonic";
import WordPic from "@/components/WordPic";
import ExampleLine from "@/components/ExampleLine";
import Hear from "@/components/Hear";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { cn } from "@/lib/utils";

const GRADE_META: Record<
  Grade,
  { key: string; label: string; sub: string; cls: string; exitX: number; exitRotate: number }
> = {
  again: {
    key: "1",
    label: "Học lại",
    sub: "Chưa nhớ",
    cls: "border-bad/40 bg-bad/10 text-red-200 hover:border-bad hover:bg-bad/20",
    exitX: -220,
    exitRotate: -10,
  },
  hard: {
    key: "2",
    label: "Còn khó",
    sub: "Hơi ngập ngừng",
    cls: "border-amber-400/40 bg-amber-400/10 text-amber-200 hover:border-amber-400 hover:bg-amber-400/20",
    exitX: -80,
    exitRotate: -4,
  },
  good: {
    key: "3",
    label: "Nhớ được",
    sub: "Ổn áp",
    cls: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200 hover:border-emerald-400 hover:bg-emerald-400/20",
    exitX: 200,
    exitRotate: 8,
  },
  easy: {
    key: "4",
    label: "Quá dễ",
    sub: "Phản xạ ngay",
    cls: "border-cyan-400/40 bg-cyan-400/10 text-cyan-200 hover:border-cyan-400 hover:bg-cyan-400/20",
    exitX: 260,
    exitRotate: 12,
  },
};

function cleanBackMeaning(raw: string) {
  return raw
    .replace(/\/[^/]+\//g, "")
    .replace(/^(danh từ|động từ|tính từ|trạng từ|liên từ|giới từ|cụm từ|cụm động từ)\s*·\s*/i, "")
    .trim();
}

export default function SrsDeck({
  state,
  onDone,
  doneLabel = "Hoàn thành phiên ôn",
}: {
  state: State;
  onDone: (s: State) => void;
  doneLabel?: string;
}) {
  const [s, setS] = useState(state);
  const [queue, setQueue] = useState(() => due(state));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [exitDir, setExitDir] = useState<{ x: number; rotate: number }>({ x: 200, rotate: 8 });
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [goodCount, setGoodCount] = useState(0);
  const [doneSession, setDoneSession] = useState(false);

  const mouseX = useMotionValue(240);
  const mouseY = useMotionValue(160);
  const sheen = useMotionTemplate`radial-gradient(340px circle at ${mouseX}px ${mouseY}px, rgba(212,245,98,0.13), transparent 70%)`;

  const card = queue[i];
  const lexInfo = useMemo(() => {
    if (!card) return null;
    const key = card.front.trim().toLowerCase();
    return LEXICON.find((x) => x.word.toLowerCase() === key) ?? null;
  }, [card]);

  const mnemonic = useMemo(() => (card ? mnemonicOf(card.front) : null), [card]);

  useEffect(() => {
    if (autoSpeak && card && !flipped && !doneSession) {
      speak(card.front);
    }
  }, [autoSpeak, card, flipped, doneSession]);

  const addFreshCards = useCallback(() => {
    const existing = new Set(s.cards.map((c) => c.front.toLowerCase()));
    const fresh = LEXICON.filter((x) => !existing.has(x.word.toLowerCase())).slice(0, 10);
    if (!fresh.length) return;
    const updated = addLexItems(s, fresh);
    setS(updated);
    onDone(updated);
    setQueue(due(updated));
    setI(0);
    setFlipped(false);
    setDoneSession(false);
    setCombo(0);
    setGoodCount(0);
  }, [s, onDone]);

  const mark = useCallback(
    (g: Grade) => {
      if (!card) return;
      const meta = GRADE_META[g];
      setExitDir({ x: meta.exitX, rotate: meta.exitRotate });

      const next = gradeCard(s, card.id, g);
      setS(next);

      if (g === "good" || g === "easy") {
        setGoodCount((c) => c + 1);
        setCombo((c) => {
          const n = c + 1;
          setBestCombo((b) => Math.max(b, n));
          return n;
        });
      } else {
        setCombo(0);
      }

      setFlipped(false);
      if (i + 1 >= queue.length) {
        setDoneSession(true);
        onDone(next);
      } else {
        setI((idx) => idx + 1);
      }
    },
    [card, i, onDone, queue.length, s],
  );

  // Keyboard shortcuts: Space to flip, 1-4 to grade, A to speak
  useEffect(() => {
    if (doneSession || !card) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key.toLowerCase() === "a") {
        e.preventDefault();
        speak(flipped && card.example ? card.example : card.front);
      } else if (flipped) {
        if (e.key === "1") mark("again");
        else if (e.key === "2") mark("hard");
        else if (e.key === "3") mark("good");
        else if (e.key === "4") mark("easy");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, doneSession, flipped, mark]);

  // Empty or completed deck state
  if (!queue.length || doneSession || !card) {
    const accuracy = queue.length ? Math.round((goodCount / queue.length) * 100) : 100;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="panel relative overflow-hidden border-lime/30 p-8 text-center"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(212,245,98,0.14),transparent_65%)]" />
        <div className="relative z-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-lime via-emerald-300 to-cyan-300 text-zinc-950 shadow-[0_0_32px_-4px_rgba(212,245,98,0.65)]">
            {doneSession ? <Trophy className="h-8 w-8" /> : <CheckCircle2 className="h-8 w-8" />}
          </div>
          <h3 className="mt-4 font-serif text-2xl font-semibold text-white">
            {doneSession ? "Xuất sắc! Đã ôn xong toàn bộ phiên thẻ!" : "Hôm nay chưa có thẻ nào đến hạn ôn"}
          </h3>
          <p className="mt-1.5 text-sm text-mute">
            {doneSession
              ? `Em đã nhớ tốt ${goodCount}/${queue.length} thẻ (${accuracy}%) · Chuỗi nhớ dài nhất: ${bestCombo} thẻ liên tiếp.`
              : "Em có thể nạp thêm 10 từ mới từ kho 3.500 từ để luyện flashcard 3D ngay bây giờ."}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <MovingBorderButton type="button" onClick={addFreshCards} className="px-5 py-2.5">
              <Plus className="h-4 w-4 text-lime" />
              <span>Nạp thêm 10 thẻ mới ôn tiếp</span>
            </MovingBorderButton>
            {doneSession && (
              <button type="button" className="btn-ghost" onClick={() => onDone(s)}>
                {doneLabel}
              </button>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  const pct = Math.round(((i + 1) / queue.length) * 100);
  const backMeaning = cleanBackMeaning(card.back) || card.back;
  const ipa = lexInfo?.ipa;
  const pos = lexInfo?.pos;

  return (
    <div className="mx-auto w-full max-w-xl select-none">
      {/* Top HUD: Progress + Combo + Auto-audio */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-bold text-lime tabular-nums">
            Thẻ {i + 1} / {queue.length}
          </span>
          <AnimatePresence>
            {combo >= 2 && (
              <motion.span
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                className="inline-flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-300"
              >
                <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {combo} liên tiếp!
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={() => setAutoSpeak((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
            autoSpeak
              ? "border-lime/40 bg-lime/10 text-lime"
              : "border-white/10 bg-white/[0.03] text-mute hover:text-text",
          )}
        >
          {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          {autoSpeak ? "Tự phát âm: BẬT" : "Tự phát âm: TẮT"}
        </button>
      </div>

      {/* Smooth Gradient Progress Bar */}
      <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-lime via-emerald-400 to-cyan-400"
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />
      </div>

      {/* 3D Stacked Deck Stage */}
      <div className="relative" style={{ perspective: "1400px" }}>
        {/* Back stack layer 2 */}
        {i + 2 < queue.length && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-6 -bottom-3.5 top-5 rounded-3xl border border-white/[0.05] bg-zinc-900/40"
          />
        )}
        {/* Back stack layer 1 */}
        {i + 1 < queue.length && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-3 -bottom-2 top-2.5 rounded-3xl border border-white/[0.07] bg-zinc-900/70"
          />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: exitDir.x, rotate: exitDir.rotate, transition: { duration: 0.24 } }}
            transition={{ type: "spring", stiffness: 280, damping: 26 }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              mouseX.set(e.clientX - rect.left);
              mouseY.set(e.clientY - rect.top);
            }}
            className="relative"
          >
            {/* 3D Rotating Inner Container */}
            <motion.div
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative min-h-[420px] w-full cursor-pointer sm:min-h-[440px]"
              onClick={() => setFlipped((f) => !f)}
            >
              {/* ================= FRONT FACE ================= */}
              <div
                style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.12] bg-zinc-950/95 p-6 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)] sm:p-7"
              >
                <motion.div className="pointer-events-none absolute inset-0" style={{ background: sheen }} />
                <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-[0.16] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />

                {/* Top row */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold text-mute">
                      <Sparkles className="h-3 w-3 text-lime" /> MẶT TRƯỚC
                    </span>
                    {pos && (
                      <span className="rounded-full bg-lime/15 px-2.5 py-1 text-[11px] font-semibold text-lime">
                        {POS_VI[pos]}
                      </span>
                    )}
                  </div>
                  <Hear text={card.front} label="Nghe (A)" />
                </div>

                {/* Center Word + Artwork */}
                <div className="relative z-10 my-auto flex flex-col items-center py-4 text-center">
                  <div className="w-full max-w-[260px] overflow-hidden rounded-2xl border border-white/10 shadow-xl">
                    <WordPic word={card.front} vi={backMeaning} pos={pos} size="sm" className="!h-32" />
                  </div>
                  <h2 className="mt-5 font-serif text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                    {card.front}
                  </h2>
                  {ipa && <p className="mt-2 font-mono text-sm text-mute">{ipa}</p>}
                </div>

                {/* Bottom Flip Hint */}
                <div className="relative z-10 flex items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.03] py-3 text-xs font-medium text-lime">
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Chạm vào thẻ hoặc nhấn Space để lật xem nghĩa</span>
                </div>
              </div>

              {/* ================= BACK FACE ================= */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className="absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border border-lime/35 bg-zinc-950/95 p-6 shadow-[0_30px_90px_-20px_rgba(212,245,98,0.18)] sm:p-7"
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,245,98,0.12),transparent_60%)]" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-serif text-xl font-semibold text-white">
                        {card.front}
                        {ipa && <span className="ml-2 font-mono text-xs font-normal text-mute">{ipa}</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <Hear text={card.front} />
                      <button
                        type="button"
                        onClick={() => setFlipped(false)}
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs text-mute hover:text-text"
                      >
                        Lật lại
                      </button>
                    </div>
                  </div>

                  {/* Luminous Vietnamese Meaning */}
                  <div className="mt-4 rounded-2xl border border-lime/25 bg-lime/[0.08] px-5 py-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-lime/80">Nghĩa tiếng Việt</p>
                    <p className="mt-1 text-2xl font-bold leading-snug text-lime sm:text-3xl">{backMeaning}</p>
                  </div>

                  {/* Example Sentence */}
                  {card.example && (
                    <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                      <ExampleLine en={card.example} />
                      <div className="mt-2">
                        <Hear text={card.example} label="Nghe cả câu" rate={0.88} />
                      </div>
                    </div>
                  )}

                  {/* Mnemonic Hook */}
                  {mnemonic && (
                    <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] p-3 text-xs">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                      <div>
                        <p className="font-semibold text-amber-200">Mẹo nhớ: nghe giống «{mnemonic.sound}»</p>
                        <p className="mt-0.5 text-mute">{mnemonic.img}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Hint footer on card */}
                <p className="relative z-10 mt-4 text-center text-[11px] text-mute">
                  Chọn mức độ nhớ bên dưới để thuật toán SRS tự hẹn lịch ôn tiếp
                </p>
              </div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action Controls Below Card */}
      <div className="mt-5">
        {!flipped ? (
          <MovingBorderButton
            type="button"
            onClick={() => setFlipped(true)}
            containerClassName="w-full"
            className="w-full py-3.5 text-sm"
          >
            <RotateCw className="h-4 w-4 text-lime" />
            <span>Lật thẻ xem đáp án</span>
            <kbd className="ml-1 rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-mute">
              Space
            </kbd>
          </MovingBorderButton>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
          >
            {(["again", "hard", "good", "easy"] as Grade[]).map((g) => {
              const m = GRADE_META[g];
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => mark(g)}
                  className={cn(
                    "group relative flex flex-col items-center rounded-2xl border px-3 py-3 text-center transition-all active:scale-95",
                    m.cls,
                  )}
                >
                  <kbd className="absolute right-2 top-2 rounded bg-black/30 px-1.5 py-0.5 font-mono text-[9px] opacity-70">
                    {m.key}
                  </kbd>
                  <span className="text-sm font-bold">{m.label}</span>
                  <span className="mt-0.5 text-[10.5px] opacity-80">{fmtInterval(nextInterval(card, g))}</span>
                </button>
              );
            })}
          </motion.div>
        )}

        {/* Keyboard Shortcut Bar */}
        <div className="mt-4 hidden items-center justify-center gap-4 text-[11px] text-mute sm:flex">
          <span className="inline-flex items-center gap-1">
            <Keyboard className="h-3.5 w-3.5" /> Phím tắt:
          </span>
          <span>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px]">Space</kbd>{" "}
            Lật thẻ
          </span>
          <span>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px]">A</kbd>{" "}
            Phát âm
          </span>
          <span>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px]">1–4</kbd>{" "}
            Chấm mức nhớ
          </span>
        </div>
      </div>
    </div>
  );
}
