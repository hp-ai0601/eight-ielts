"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  Lock,
  Mic,
  PenTool,
  Play,
  Sparkles,
  Type,
} from "lucide-react";
import { STAGES, allLessonIds, lessonById, lessonUnlocked, nextTodoLessonId } from "@/lib/content";
import { useEight } from "@/lib/useEight";
import { Timeline, type TimelineEntry } from "@/components/ui/timeline";
import { AnimatedTabs } from "@/components/ui/tabs";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { CardSpotlight } from "@/components/ui/spotlight";
import { cn } from "@/lib/utils";

const KIND_META: Record<string, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  vocab: { label: "Từ vựng", icon: BookOpen },
  grammar: { label: "Ngữ pháp", icon: Type },
  listen: { label: "Nghe", icon: Headphones },
  read: { label: "Đọc", icon: BookOpen },
  speak: { label: "Nói", icon: Mic },
  write: { label: "Viết", icon: PenTool },
};

export default function PathPage() {
  const { s, ready } = useEight();
  const [selectedStageId, setSelectedStageId] = useState<string | null>(null);

  if (!ready || !s) return null;

  const allIds = allLessonIds();
  const completedSet = new Set(s.profile.completed);
  const totalDone = allIds.filter((x) => completedSet.has(x)).length;
  const overallPct = allIds.length ? Math.round((totalDone / allIds.length) * 100) : 0;
  const nextTodo = nextTodoLessonId(s.profile.completed);
  const nextLesson = nextTodo ? lessonById(nextTodo) : null;

  // Default to the stage containing the next todo lesson, or profile stageId
  const defaultStageId =
    STAGES.find((st) => st.units.some((u) => u.lessons.includes(nextTodo ?? "")))?.id ??
    s.profile.stageId ??
    STAGES[0].id;

  const activeStage = STAGES.find((x) => x.id === (selectedStageId ?? defaultStageId)) ?? STAGES[0];
  const stageLessonIds = activeStage.units.flatMap((u) => u.lessons);
  const stageDoneCount = stageLessonIds.filter((id) => completedSet.has(id)).length;
  const stagePct = stageLessonIds.length ? Math.round((stageDoneCount / stageLessonIds.length) * 100) : 0;

  const timelineEntries: TimelineEntry[] = activeStage.units.map((u) => {
    const uDone = u.lessons.filter((id) => completedSet.has(id)).length;
    const isUnitComplete = u.lessons.length > 0 && uDone === u.lessons.length;
    const isUnitActive = u.lessons.includes(nextTodo ?? "");

    return {
      id: u.id,
      title: u.title,
      subtitle: u.why,
      badge: `${uDone}/${u.lessons.length} bài`,
      completed: isUnitComplete,
      active: isUnitActive,
      content: (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {u.lessons.map((lid) => {
            const l = lessonById(lid);
            if (!l) return null;
            const ok = completedSet.has(lid);
            const open = ok || lessonUnlocked(lid, s.profile.completed);
            const isNext = lid === nextTodo;
            const meta = KIND_META[l.kind] ?? { label: "Bài học", icon: BookOpen };
            const KindIcon = meta.icon;

            if (!open) {
              return (
                <div
                  key={lid}
                  className="flex items-center gap-3 rounded-xl border border-white/[0.05] bg-zinc-950/40 px-4 py-3.5 opacity-60"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] text-mute">
                    <Lock className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-mute">{l.title}</p>
                    <p className="mt-0.5 text-[11px] text-mute/70">
                      {l.kicker || meta.label} · {l.minutes} phút · Chưa mở khóa
                    </p>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={lid}
                href={`/lesson/${lid}`}
                className={cn(
                  "group relative flex items-center gap-3 rounded-xl border px-4 py-3.5 transition-all duration-200",
                  isNext
                    ? "border-lime/60 bg-lime/[0.08] shadow-[0_0_28px_-10px_rgba(212,245,98,0.55)] hover:bg-lime/[0.13]"
                    : ok
                      ? "border-emerald-500/25 bg-emerald-950/20 hover:border-emerald-400/50"
                      : "border-white/10 bg-zinc-950/80 hover:border-lime/40",
                )}
              >
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                    isNext
                      ? "border-lime bg-lime text-zinc-950"
                      : ok
                        ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                        : "border-white/10 bg-white/[0.04] text-text group-hover:text-lime",
                  )}
                >
                  {ok ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : isNext ? (
                    <Play className="h-4 w-4 fill-current" />
                  ) : (
                    <KindIcon className="h-4 w-4" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className={cn("truncate text-sm font-semibold", ok ? "text-emerald-100" : "text-text")}>
                      {l.title}
                    </p>
                    {isNext && (
                      <span className="shrink-0 rounded-full bg-lime px-2 py-0.5 text-[10px] font-bold text-zinc-950">
                        Học ngay
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 flex items-center gap-2 text-[11px] text-mute">
                    <span>{l.kicker || meta.label}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {l.minutes} phút
                    </span>
                    {ok && <span className="text-emerald-400">· Đã xong</span>}
                  </p>
                </div>

                <ArrowRight className="h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-1 group-hover:text-lime" />
              </Link>
            );
          })}
        </div>
      ),
    };
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
      {/* Header Spotlight */}
      <CardSpotlight className="p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Lộ trình tuần tự · 0 → IELTS 8.0</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              84 bài học theo 5 chặng rõ ràng
            </h1>
            <p className="mt-1.5 text-sm text-mute">
              Không cần đoán hôm nay học gì — hoàn thành bài hiện tại để tự động mở bài kế tiếp.
            </p>
            <div className="mt-4 max-w-md">
              <div className="flex items-center justify-between text-xs">
                <span className="text-mute">Tiến độ toàn lộ trình</span>
                <span className="font-semibold text-lime">
                  {totalDone}/{allIds.length} bài ({overallPct}%)
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-lime via-emerald-400 to-cyan-400"
                  style={{ width: `${Math.max(overallPct, 2)}%` }}
                />
              </div>
            </div>
          </div>

          {nextTodo && nextLesson && (
            <Link href={`/lesson/${nextTodo}`} className="shrink-0">
              <MovingBorderButton as="span" className="px-5 py-3">
                <span className="text-left">
                  <span className="block text-[10px] font-medium uppercase tracking-wider text-lime">
                    Tiếp tục bài kế tiếp
                  </span>
                  <span className="block text-sm font-semibold text-white">{nextLesson.title}</span>
                </span>
                <ArrowRight className="h-4 w-4 text-lime" />
              </MovingBorderButton>
            </Link>
          )}
        </div>
      </CardSpotlight>

      {/* Stage Selector Tabs */}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <AnimatedTabs
          value={activeStage.id}
          onChange={setSelectedStageId}
          items={STAGES.map((st) => {
            const ids = st.units.flatMap((u) => u.lessons);
            const d = ids.filter((id) => completedSet.has(id)).length;
            return {
              id: st.id,
              label: `${st.title} (${st.band})`,
              badge: `${d}/${ids.length}`,
            };
          })}
        />
      </div>

      {/* Selected Stage Banner */}
      <div className="panel mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-lime">
            Chặng {activeStage.title} · Band {activeStage.band}
          </p>
          <p className="mt-1 text-sm text-text/90">{activeStage.promise}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-bold text-text">
              {stageDoneCount}/{stageLessonIds.length} bài
            </p>
            <p className="text-[11px] text-mute">{stagePct}% chặng này</p>
          </div>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-lime"
              style={{ width: `${stagePct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Aceternity Timeline of Units & Lessons */}
      <div className="mt-7 pb-10">
        <Timeline data={timelineEntries} />
      </div>
    </div>
  );
}
