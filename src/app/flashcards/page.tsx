"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Layers, Sparkles } from "lucide-react";
import { useEight } from "@/lib/useEight";
import { due } from "@/lib/store";
import SrsDeck from "@/components/SrsDeck";

export default function FlashcardsPage() {
  const { s, commit, ready } = useEight();

  if (!ready || !s) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-sm text-mute">
        Đang chuẩn bị bộ thẻ Flashcard 3D…
      </div>
    );
  }

  const dueCount = due(s).length;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Flashcard 3D · Ôn tập ngắt quãng SRS</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Ôn thẻ thông minh ({dueCount} thẻ đến hạn · tổng {s.cards.length} thẻ)
          </h1>
        </div>

        <Link href="/words" className="btn-ghost text-xs">
          <Layers className="h-4 w-4" />
          Chọn thêm từ trong Kho 3.500 từ
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center py-2">
        <SrsDeck state={s} onDone={commit} doneLabel="Lưu tiến độ" />
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs text-mute">
        <span className="inline-flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-lime" />
          Thuật toán SRS sẽ tự động đưa thẻ khó quay lại sớm và giãn thẻ đã thuộc ra 3 ngày → 7 ngày → 30 ngày.
        </span>
      </div>
    </div>
  );
}
