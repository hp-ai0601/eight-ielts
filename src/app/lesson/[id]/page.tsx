"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Lock } from "lucide-react";
import { lessonById, lessonUnlocked, locate, prevLessonId } from "@/lib/content";
import { addCardsFromLesson, completeLesson } from "@/lib/store";
import { useEight } from "@/lib/useEight";
import LessonView from "@/components/LessonView";

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { s, commit, ready } = useEight();
  const lesson = lessonById(id);
  const loc = locate(id);

  if (!ready || !s) return null;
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

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 pb-28 sm:px-6 lg:px-10 lg:py-9">
      {/* Breadcrumb navigation */}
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
          router.push("/path");
        }}
      />
    </div>
  );
}
