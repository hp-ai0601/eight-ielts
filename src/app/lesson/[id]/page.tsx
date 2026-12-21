"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronRight, Lock, Trophy } from "lucide-react";
import { lessonById, lessonUnlocked, locate, nextTodoLessonId, prevLessonId } from "@/lib/content";
import { addCardsFromLesson, completeLesson } from "@/lib/store";
import { useEight } from "@/lib/useEight";
import LessonView from "@/components/LessonView";
import { MovingBorderButton } from "@/components/ui/moving-border";

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const { s, commit, ready } = useEight();
  const [justFinished, setJustFinished] = useState(false);
  const [nextIdAfterFinish, setNextIdAfterFinish] = useState<string | null>(null);

  const lesson = lessonById(id);
  const loc = locate(id);

  if (!ready || !s) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-sm text-mute">
        Đang tải bài học…
      </div>
    );
  }
  if (!lesson) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center">
        <p className="text-base font-medium text-text">Không tìm thấy bài học này.</p>
        <Link href="/path" className="btn-ghost mt-4 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Về Lộ trình 8.0
        </Link>
      </div>
    );
  }

  const done = s.profile.completed.includes(lesson.id);
  if (!done && !lessonUnlocked(lesson.id, s.profile.completed)) {
    const prev = prevLessonId(lesson.id);
    const prevLesson = prev ? lessonById(prev) : null;
    return (
      <div className="mx-auto flex w-full max-w-lg flex-1 items-center px-5 py-16">
        <div className="panel w-full p-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-lime">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold text-white">Bài học này chưa mở khóa</h1>
          <p className="mt-2 text-sm text-mute">
            Lộ trình được thiết kế tuần tự — hãy hoàn thành bài trước để mở khóa bài này nhé.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            {prevLesson && (
              <Link href={`/lesson/${prev}`} className="btn-lime">
                Học bài trước: {prevLesson.title}
              </Link>
            )}
            <Link href="/path" className="btn-ghost">
              <ArrowLeft className="h-4 w-4" /> Về Lộ trình
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (justFinished) {
    const nextLesson = nextIdAfterFinish ? lessonById(nextIdAfterFinish) : null;
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 items-center px-5 py-16">
        <div className="panel w-full border-lime/35 p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-lime via-emerald-300 to-cyan-300 text-zinc-950 shadow-[0_0_32px_-4px_rgba(212,245,98,0.65)]">
            <Trophy className="h-8 w-8" />
          </div>
          <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Đã hoàn thành bài học
          </p>
          <h1 className="mt-2 font-serif text-2xl font-semibold text-white">{lesson.title}</h1>
          <p className="mt-2 text-sm text-mute">
            Tiến độ đã được lưu và bài tiếp theo trong Lộ trình 8.0 đã được mở khóa!
          </p>

          <div className="mt-7 flex flex-col items-center gap-3">
            {nextIdAfterFinish && nextLesson && (
              <Link href={`/lesson/${nextIdAfterFinish}`} className="w-full">
                <MovingBorderButton as="span" containerClassName="w-full" className="w-full py-3">
                  <span>Học tiếp: {nextLesson.title}</span>
                  <ArrowRight className="h-4 w-4 text-lime" />
                </MovingBorderButton>
              </Link>
            )}
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/path" className="btn-ghost text-xs">
                Xem Lộ trình 8.0
              </Link>
              <Link href="/" className="btn-ghost text-xs">
                Về trang Hôm nay
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 pb-28 sm:px-6 lg:px-10 lg:py-9">
      <div className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-mute">
        <Link href="/path" className="inline-flex items-center gap-1 font-medium text-text hover:text-lime">
          <ArrowLeft className="h-3.5 w-3.5" />
          Lộ trình 8.0
        </Link>
        {loc && (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-mute/60" />
            <span>
              Chặng {loc.si + 1}: {loc.stage.title}
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-mute/60" />
            <span className="text-lime">{loc.unit.title}</span>
          </>
        )}
      </div>

      <LessonView
        lesson={lesson}
        onComplete={({ minutes, skillBand, skill }) => {
          let next = addCardsFromLesson(s, lesson);
          next = completeLesson(next, lesson, minutes, skill && skillBand ? { [skill]: skillBand } : undefined);
          commit(next);
          setNextIdAfterFinish(nextTodoLessonId(next.profile.completed));
          setJustFinished(true);
        }}
      />
    </div>
  );
}
