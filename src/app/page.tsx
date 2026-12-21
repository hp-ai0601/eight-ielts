"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  Flame,
  Layers,
  Map,
  Play,
  Sparkles,
  Trophy,
  Zap,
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
import { cn } from "@/lib/utils";

const DAILY_STEPS = [
  { n: 1, href: "/tu", title: "1. Từ → Câu" },
  { n: 2, href: "/cum", title: "2. Cụm truyện" },
  { n: 3, href: "/hai", title: "3. Nghe hài & nhạc" },
  { n: 4, href: "/nhat-ky", title: "4. Nhật ký" },
];

export default function Today() {
  const { s, commit, ready } = useEight();
  const [openChallenge, setOpenChallenge] = useState(false);
  const [openStats, setOpenStats] = useState(false);

  if (!ready || !s) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-sm text-mute">
        Đang mở không gian học…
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

  const nextDaily = DAILY_STEPS.find((x) => !done.has(x.n)) ?? DAILY_STEPS[0];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:py-12">
      {/* Calm Greeting + 1-line status */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <p className="text-xs font-medium text-mute">
            Xin chào <span className="font-semibold text-white">{s.profile.userName || "bạn"}</span>
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Hôm nay chỉ cần học bài này.
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setOpenStats((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-text transition-colors hover:border-lime/40"
        >
          <Flame className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-semibold">{s.profile.streak.count} ngày</span>
          <span className="text-white/15">·</span>
          <Trophy className="h-3.5 w-3.5 text-cyan-400" />
          <span className="font-semibold">Band {band.toFixed(1)}</span>
          <ChevronDown className={cn("h-3.5 w-3.5 text-mute transition-transform", openStats && "rotate-180")} />
        </button>
      </motion.div>

      {/* THE ONE FOCUS CARD */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.05 }}
        className="mt-6"
      >
        <CardSpotlight className="p-7 sm:p-9">
          {lesson && nextId ? (
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime px-3 py-1 font-bold text-zinc-950">
                  <Sparkles className="h-3.5 w-3.5" />
                  Bài {doneLessons + 1} / {allIds.length}
                </span>
                {loc && (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-mute">
                    Chặng {loc.si + 1}: {loc.stage.title} · {loc.unit.title}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-mute">
                  <Clock className="h-3.5 w-3.5" /> ~{lesson.minutes} phút
                </span>
              </div>

              <h2 className="mt-5 font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
                {lesson.title}
              </h2>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-mute">
                Học xong bài này, hệ thống sẽ tự mở bài tiếp theo trong lộ trình 0 → IELTS 8.0. Không cần suy nghĩ hôm nay học gì.
              </p>

              {/* Minimal progress bar */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-mute">Tiến độ lộ trình 8.0</span>
                  <span className="font-semibold text-lime">{roadmapPct}%</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-lime via-emerald-400 to-cyan-400 transition-all"
                    style={{ width: `${Math.max(roadmapPct, 2)}%` }}
                  />
                </div>
              </div>

              {/* Single Unmistakable Primary Action */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={`/lesson/${nextId}`}>
                  <MovingBorderButton as="span" className="px-7 py-3.5 text-sm">
                    <Play className="h-4 w-4 fill-lime text-lime" />
                    <span>Bắt đầu học ngay</span>
                    <ArrowRight className="h-4 w-4 text-lime" />
                  </MovingBorderButton>
                </Link>
                <Link href="/path" className="btn-ghost text-xs">
                  <Map className="h-4 w-4" /> Xem cả 84 bài
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                Hoàn thành 100% lộ trình
              </span>
              <h2 className="mt-4 font-serif text-3xl font-semibold text-white">
                Em đã xong cả 84 bài! Giờ vào Phòng thi thật nhé.
              </h2>
              <Link href="/exam" className="btn-lime mt-6 inline-flex">
                Vào Phòng thi Mock A/B/C <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </CardSpotlight>
      </motion.div>

      {/* ONLY 3 QUIET OPTIONAL CARDS BELOW */}
      <div className="mt-6">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-mute/80">
          Hoặc ôn nhanh 5 phút
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {/* 1. Flashcard 3D */}
          <Link
            href="/flashcards"
            className="group panel flex flex-col justify-between p-4 transition-all hover:border-lime/45 hover:bg-zinc-900/70"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                <Layers className="h-4 w-4" />
              </div>
              {dueCards > 0 && (
                <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                  {dueCards} thẻ
                </span>
              )}
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-white group-hover:text-lime">Flashcard 3D</p>
              <p className="mt-0.5 text-xs text-mute">
                {dueCards > 0 ? "Lật thẻ SRS ôn từ cũ" : "Nạp thêm 10 từ mới"}
              </p>
            </div>
          </Link>

          {/* 2. Daily 4 Steps — single smart shortcut to next step */}
          <Link
            href={nextDaily.href}
            className="group panel flex flex-col justify-between p-4 transition-all hover:border-lime/45 hover:bg-zinc-900/70"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime/15 text-lime">
                <BookOpen className="h-4 w-4" />
              </div>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-mute">
                {count}/4 xong
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-white group-hover:text-lime">Luyện 4 bước</p>
              <p className="mt-0.5 truncate text-xs text-mute">Tiếp: {nextDaily.title}</p>
            </div>
          </Link>

          {/* 3. Daily 5-Question Challenge (on-demand!) */}
          <button
            type="button"
            onClick={() => setOpenChallenge((v) => !v)}
            className={cn(
              "group panel flex flex-col justify-between p-4 text-left transition-all hover:border-lime/45 hover:bg-zinc-900/70",
              openChallenge && "border-lime/50 bg-lime/[0.05]",
            )}
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
                <Zap className="h-4 w-4" />
              </div>
              <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-mute">
                {challengeDone ? "Đã xong ✓" : "5 câu"}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm font-semibold text-white group-hover:text-lime">Thử thách nhanh</p>
              <p className="mt-0.5 text-xs text-mute">
                {openChallenge ? "Bấm để thu gọn" : "Khởi động 2 phút kiếm sao"}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Expandable Daily Challenge (only appears when clicked!) */}
      <AnimatePresence>
        {openChallenge && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4">
              <DailyChallenge s={s} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable Detailed Progress & Teacher Sync (cleanly tucked away!) */}
      <AnimatePresence>
        {openStats && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-5 space-y-4">
              <BandMeter bands={s.profile.bands} />
              <div className="panel space-y-4 p-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">
                    Cấp {lv.index + 1} · {lv.level.name} ({stars} sao)
                  </span>
                  <span className="text-mute">
                    {lv.next ? `Còn ${lv.next.need - stars} sao lên cấp ${lv.index + 2}` : "Đạt cấp tối đa"}
                  </span>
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
              {s.profile.userId === "zang" && <GuiThay s={s} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
