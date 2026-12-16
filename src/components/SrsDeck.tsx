"use client";

import { useState } from "react";
import { CheckCircle2, RotateCw, Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { fmtInterval, nextInterval, type Grade } from "@/lib/srs";
import { due, gradeCard, type State } from "@/lib/store";
import WordPic from "@/components/WordPic";
import ExampleLine from "@/components/ExampleLine";
import Hear from "@/components/Hear";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { cn } from "@/lib/utils";

const GRADE_STYLE: Record<Grade, { label: string; cls: string }> = {
  again: { label: "Học lại", cls: "border-bad/35 bg-bad/10 text-red-200 hover:border-bad" },
  hard: { label: "Còn khó", cls: "border-amber-400/35 bg-amber-400/10 text-amber-200 hover:border-amber-400" },
  good: { label: "Nhớ được", cls: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200 hover:border-emerald-400" },
  easy: { label: "Quá dễ", cls: "border-cyan-400/35 bg-cyan-400/10 text-cyan-200 hover:border-cyan-400" },
};

export default function SrsDeck({
  state,
  onDone,
  doneLabel = "Xong",
}: {
  state: State;
  onDone: (s: State) => void;
  doneLabel?: string;
}) {
  const queue = due(state);
  const [i, setI] = useState(0);
  const [show, setShow] = useState(false);
  const [s, setS] = useState(state);

  if (!queue.length) {
    return (
      <div className="panel p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <p className="mt-3 text-base font-semibold text-white">Không có thẻ nào đến hạn ôn hôm nay!</p>
        <p className="mt-1 text-sm text-mute">Thêm từ mới từ danh sách bên cạnh để nuôi bộ thẻ SRS nhé.</p>
        <button type="button" className="btn-lime mt-5" onClick={() => onDone(s)}>
          {doneLabel}
        </button>
      </div>
    );
  }

  const card = queue[Math.min(i, queue.length - 1)];
  if (!card) {
    return (
      <div className="panel p-7 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lime/15 text-lime">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <p className="mt-3 text-lg font-semibold text-white">Ôn xong toàn bộ thẻ hôm nay rồi!</p>
        <button type="button" className="btn-lime mt-5" onClick={() => onDone(s)}>
          {doneLabel}
        </button>
      </div>
    );
  }

  function mark(g: Grade) {
    const next = gradeCard(s, card.id, g);
    setS(next);
    setShow(false);
    if (i + 1 >= queue.length) onDone(next);
    else setI(i + 1);
  }

  const pct = Math.round(((i + 1) / queue.length) * 100);

  return (
    <div>
      {/* Deck progress bar */}
      <div className="mb-4 flex items-center justify-between gap-3 text-xs">
        <span className="font-semibold text-lime">
          Thẻ {i + 1} / {queue.length}
        </span>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.08]">
          <div className="h-full rounded-full bg-gradient-to-r from-lime to-emerald-400 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-mute">{pct}%</span>
      </div>

      {/* Aceternity 3D Flashcard */}
      <CardContainer>
        <CardBody className="panel relative overflow-hidden border-white/[0.1] p-6 shadow-2xl">
          <CardItem translateZ={20} className="w-full">
            <WordPic word={card.front} vi={card.back} size="md" className="rounded-xl" />
          </CardItem>

          <CardItem translateZ={35} className="mt-5 flex items-center justify-between gap-3">
            <p className="font-serif text-4xl font-semibold text-white">{card.front}</p>
            <button
              type="button"
              onClick={() => speak(card.front)}
              className="btn-ghost !rounded-xl !px-3 !py-2 text-xs text-lime"
            >
              <Volume2 className="h-4 w-4" /> Nghe
            </button>
          </CardItem>

          {!show ? (
            <CardItem translateZ={25} className="mt-8 w-full">
              <button type="button" className="btn-lime w-full py-3" onClick={() => setShow(true)}>
                <RotateCw className="h-4 w-4" /> Lật thẻ xem nghĩa
              </button>
            </CardItem>
          ) : (
            <div className="mt-5 border-t border-white/[0.08] pt-5">
              <p className="text-xl font-semibold text-lime">{card.back}</p>
              {card.example && (
                <div className="mt-2">
                  <ExampleLine en={card.example} />
                  <div className="mt-2">
                    <Hear text={card.example} label="Nghe cả câu" rate={0.88} />
                  </div>
                </div>
              )}

              <p className="mt-6 text-[11px] font-semibold uppercase tracking-wider text-mute">
                Tự chấm mức nhớ — hệ thống sẽ nhắc ôn lại đúng lúc
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(["again", "hard", "good", "easy"] as Grade[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={cn("rounded-xl border px-3 py-2.5 text-center transition-all active:scale-95", GRADE_STYLE[g].cls)}
                    onClick={() => mark(g)}
                  >
                    <span className="block text-sm font-semibold">{GRADE_STYLE[g].label}</span>
                    <span className="mt-0.5 block text-[10px] opacity-75">{fmtInterval(nextInterval(card, g))}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </CardBody>
      </CardContainer>
    </div>
  );
}
