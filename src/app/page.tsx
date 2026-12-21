"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  Layers,
  Map,
  MessageSquareQuote,
  PenLine,
  Play,
  Sparkles,
  Star,
  Timer,
  Trophy,
} from "lucide-react";
import { useEight } from "@/lib/useEight";
import Onboarding from "@/components/Onboarding";
import { due, overallBand, zangToday } from "@/lib/store";
import GuiThay from "@/components/zang/GuiThay";
import DailyChallenge from "@/components/DailyChallenge";
import GrowTree from "@/components/GrowTree";
import BandMeter from "@/components/BandMeter";
import { challengeRecord, levelOf, starCount, weekActivity } from "@/lib/stars";
import { allLessonIds, lessonById, locate, nextTodoLessonId } from "@/lib/content";
import { CardSpotlight } from "@/components/ui/spotlight";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { AnimatedTabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const DAILY_STEPS = [
  { n: 1, href: "/tu", title: "1. Từ → Câu", hint: "8 từ cốt lõi + đặt câu", icon: BookOpen },
  { n: 2, href: "/cum", title: "2. Cụm truyện", hint: "Nhớ cụm & thì qua ngữ cảnh", icon: MessageSquareQuote },
  { n: 3, href: "/hai", title: "3. Nghe hài & nhạc", hint: "Nghe không chữ + nhại âm", icon: Headphones },
  { n: 4, href: "/nhat-ky", title: "4. Nhật ký", hint: "Viết ngắn 20+ từ cuối ngày", icon: PenLine },
];

export default function Today() {
  const { s, commit, ready } = useEight();
  const [statTab, setStatTab] = useState<"band" | "tree">("band");

  if (!ready || !s) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-sm text-mute">
        Đang tải kế hoạch học hôm nay…
      </div>
    );
  }
  if (!s.profile.onboarding) return <Onboarding onDone={commit} />;

  const { done, count } = zangToday(s);
  const stars = starCount(s);
  const lv = levelOf(stars);
  const week = weekActivity(s);
  const allIds = allLessonIds();
  const doneLessons = s.profile.completed.filter((x) => allIds.includes(x)).length;
  const roadmapPct = allIds.length ? Math.round((doneLessons / allIds.length) * 100) : 0;
  const nextId = nextTodoLessonId(s.profile.completed);
  const lesson = nextId ? lessonById(nextId) : null;
  const loc = nextId ? locate(nextId) : null;
  const dueCards = due(s).length;
  const band = overallBand(s);
  const todayStr = new Date().toISOString().slice(0, 10);
  const challengeDone = challengeRecord().day === todayStr;

  const nextDailyStep = DAILY_STEPS.find((x) => !done.has(x.n));

  // Simple 3-goal daily checklist
  const goal1Done = s.profile.minutesToday >= 10;
  const goal2Done = dueCards === 0 || count >= 2;
  const goal3Done = challengeDone || count === 4;
  const goalsDone = [goal1Done, goal2Done, goal3Done].filter(Boolean).length;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
      {/* Compact Header & Clear Daily Progress */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lime">
            Kế hoạch buổi học hôm nay · {goalsDone}/3 mục tiêu
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Chào {s.profile.userName || "bạn"}, cứ đi lần lượt 3 bước dưới đây nhé.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-zinc-950/80 px-3 py-1.5 text-xs">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-bold text-white">{s.profile.streak.count}</span>
            <span className="text-mute">ngày</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-zinc-950/80 px-3 py-1.5 text-xs">
            <Star className="h-3.5 w-3.5 fill-lime text-lime" />
            <span className="font-bold text-white">{stars}</span>
            <span className="text-mute">sao</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-zinc-950/80 px-3 py-1.5 text-xs">
            <Trophy className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-bold text-white">Band {band.toFixed(1)}</span>
          </div>
        </div>
      </motion.div>

      {/* ==================== STEP 1: NEXT LESSON (HERO) ==================== */}
      <section className="mt-7">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-lime text-xs font-bold text-zinc-950">
            1
          </span>
          <h2 className="text-sm font-bold uppercase tracking-wider text-text">
            Bài học chính tiếp theo trong Lộ trình 8.0
          </h2>
        </div>

        <CardSpotlight className="p-6">
          {lesson && nextId ? (
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {loc && (
                    <span className="rounded-full border border-lime/30 bg-lime/10 px-2.5 py-0.5 font-semibold text-lime">
                      Chặng {loc.si + 1}: {loc.stage.title} ({loc.stage.band}) · {loc.unit.title}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-mute">
                    <Clock className="h-3.5 w-3.5" /> ~{lesson.minutes} phút
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">
                  {lesson.title}
                </h3>

                <div className="mt-4 max-w-md">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-mute">Tiến độ lộ trình</span>
                    <span className="font-semibold text-lime">
                      {doneLessons}/{allIds.length} bài ({roadmapPct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-lime via-emerald-400 to-cyan-400"
                      style={{ width: `${Math.max(roadmapPct, 2)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <Link href={`/lesson/${nextId}`}>
                  <MovingBorderButton as="span" className="px-6 py-3 text-sm">
                    <Play className="h-4 w-4 fill-lime text-lime" />
                    <span>Học bài này ngay</span>
                    <ArrowRight className="h-4 w-4 text-lime" />
                  </MovingBorderButton>
                </Link>
                <Link href="/path" className="btn-ghost text-xs">
                  <Map className="h-4 w-4" /> Xem lộ trình
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-semibold text-white">Đã hoàn thành toàn bộ 84 bài lộ trình!</h3>
                <p className="mt-1 text-sm text-mute">Vào Phòng thi thật để luyện 3 bộ Mock IELTS Academic ngay.</p>
              </div>
              <Link href="/exam" className="btn-lime">
                Vào Phòng thi thật <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </CardSpotlight>
      </section>

      {/* ==================== STEP 2: FLASHCARD 3D + 4 DAILY STEPS ==================== */}
      <section className="mt-8">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-lime">
            2
          </span>
          <h2 className="text-sm font-bold uppercase tracking-wider text-text">
            Ôn Flashcard 3D & 4 bước rèn phản xạ mỗi ngày
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* Flashcard 3D Spotlight Launcher */}
          <Link
            href="/flashcards"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/[0.08] via-zinc-950/95 to-zinc-950 p-6 transition-all hover:border-lime/60 hover:shadow-[0_0_36px_-12px_rgba(212,245,98,0.4)] lg:col-span-5"
          >
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-400/15 blur-2xl transition-opacity group-hover:opacity-100" />
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                  <Layers className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200">
                  {dueCards > 0 ? `${dueCards} thẻ đến hạn` : `${s.cards.length} thẻ`}
                </span>
              </div>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-white group-hover:text-lime">
                Flashcard 3D SRS
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-mute">
                Lật thẻ 3D mượt mà, phím tắt Space / 1–4, tự động phát âm và nhắc ôn đúng lúc trước khi quên.
              </p>
            </div>
            <div className="relative z-10 mt-5 inline-flex items-center gap-2 text-sm font-semibold text-lime">
              <span>Mở phiên ôn thẻ 3D ngay</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* 4-Step Daily Checklist */}
          <div className="panel p-5 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-white">Thói quen 4 bước ({count}/4 xong)</p>
                <p className="text-xs text-mute">Mỗi bước chỉ 5–7 phút · làm xong bước nào tự đánh dấu xanh</p>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    className={cn("h-2 w-6 rounded-full", done.has(n) ? "bg-emerald-400" : "bg-white/10")}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2">
              {DAILY_STEPS.map((step) => {
                const isDone = done.has(step.n);
                const isNext = nextDailyStep?.n === step.n;
                const Icon = step.icon;
                return (
                  <Link
                    key={step.n}
                    href={step.href}
                    className={cn(
                      "group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-all",
                      isNext
                        ? "border-lime/50 bg-lime/[0.08] hover:bg-lime/[0.13]"
                        : isDone
                          ? "border-emerald-500/20 bg-emerald-950/15 opacity-75 hover:opacity-100"
                          : "border-white/[0.07] bg-white/[0.02] hover:border-white/20",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                          isDone
                            ? "bg-emerald-500/20 text-emerald-300"
                            : isNext
                              ? "bg-lime text-zinc-950"
                              : "bg-white/[0.05] text-mute",
                        )}
                      >
                        {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">{step.title}</p>
                        <p className="truncate text-xs text-mute">{step.hint}</p>
                      </div>
                    </div>

                    {isNext ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lime px-2.5 py-1 text-[11px] font-bold text-zinc-950">
                        Làm tiếp <ArrowRight className="h-3 w-3" />
                      </span>
                    ) : isDone ? (
                      <span className="shrink-0 text-xs font-semibold text-emerald-400">Đã xong</span>
                    ) : (
                      <ArrowRight className="h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-1 group-hover:text-lime" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== STEP 3: WARM-UP CHALLENGE + PROGRESS & MOCKS ==================== */}
      <section className="mt-8 pb-8">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-lime">
            3
          </span>
          <h2 className="text-sm font-bold uppercase tracking-wider text-text">
            Thử thách nhanh 5 câu & Theo dõi tiến độ
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <DailyChallenge s={s} />

            {/* Quick Exam Room Banner */}
            <Link
              href="/exam"
              className="group panel flex items-center justify-between gap-4 border-cyan-400/25 bg-cyan-950/15 p-5 transition-all hover:border-lime/50"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
                  <Timer className="h-5 w-5" />
                </div>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                    <Sparkles className="h-3.5 w-3.5" /> Mock C (100% English Academic) đã sẵn sàng
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white group-hover:text-lime">
                    Vào Phòng thi thật IELTS (Mock C, A & B)
                  </p>
                  <p className="text-xs text-mute">Bấm giờ + chia đôi màn hình bài đọc Reading</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-1 group-hover:text-lime" />
            </Link>
          </div>

          {/* Unified Compact Progress Panel (No Clutter!) */}
          <div className="space-y-4 lg:col-span-6">
            <div className="panel p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-white">Hồ sơ tiến độ</p>
                <AnimatedTabs
                  value={statTab}
                  onChange={(id) => setStatTab(id as "band" | "tree")}
                  items={[
                    { id: "band", label: "Band 4 kỹ năng" },
                    { id: "tree", label: "Chuỗi 7 ngày & Cây" },
                  ]}
                />
              </div>

              {statTab === "band" ? (
                <div className="[&>.panel]:border-0 [&>.panel]:bg-transparent [&>.panel]:p-0 [&>.panel]:shadow-none">
                  <BandMeter bands={s.profile.bands} />
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-text">
                        Cấp {lv.index + 1} · {lv.level.name}
                      </span>
                      <span className="text-mute">
                        {lv.next ? `Còn ${lv.next.need - stars} sao lên cấp ${lv.index + 2}` : "Đạt cấp tối đa"}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-lime to-emerald-400"
                        style={{ width: `${Math.max(Math.round(lv.progress * 100), 4)}%` }}
                      />
                    </div>
                  </div>
                  <GrowTree stars={stars} />
                  <div className="grid grid-cols-7 gap-1.5">
                    {week.map((d) => (
                      <div
                        key={d.day}
                        title={d.day}
                        className={cn(
                          "flex flex-col items-center justify-center rounded-xl border py-2 text-center text-[11px]",
                          d.active
                            ? "border-lime/40 bg-lime/15 text-lime"
                            : "border-white/[0.06] bg-white/[0.02] text-mute",
                          d.isToday && "ring-1 ring-lime/70",
                        )}
                      >
                        <span className="font-semibold">{d.label}</span>
                        <span className="mt-0.5 text-xs">{d.active ? "✓" : "·"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {s.profile.userId === "zang" && <GuiThay s={s} />}
          </div>
        </div>
      </section>
    </div>
  );
}
