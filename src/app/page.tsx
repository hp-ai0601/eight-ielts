"use client";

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
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import { useEight } from "@/lib/useEight";
import Onboarding from "@/components/Onboarding";
import { due, overallBand, zangToday } from "@/lib/store";
import GuiThay from "@/components/zang/GuiThay";
import DailyChallenge from "@/components/DailyChallenge";
import GrowTree from "@/components/GrowTree";
import BandMeter from "@/components/BandMeter";
import { levelOf, starCount, weekActivity } from "@/lib/stars";
import { allLessonIds, lessonById, locate, nextTodoLessonId } from "@/lib/content";
import { CardSpotlight } from "@/components/ui/spotlight";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { HoverEffect, type HoverItem } from "@/components/ui/card-hover-effect";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { cn } from "@/lib/utils";

const DAILY_STEPS = [
  {
    n: 1,
    href: "/tu",
    title: "1. Từ → Câu",
    description: "Học 8 từ mới, gõ chính tả và đặt câu có máy chấm.",
    icon: BookOpen,
  },
  {
    n: 2,
    href: "/cum",
    title: "2. Cụm truyện",
    description: "Nhớ cụm cấu trúc & chia thì tự nhiên qua từng cảnh ngắn.",
    icon: MessageSquareQuote,
  },
  {
    n: 3,
    href: "/hai",
    title: "3. Nghe hài & nhạc",
    description: "Nghe không chữ, đoán nghĩa, đối chiếu và luyện phát âm.",
    icon: Headphones,
  },
  {
    n: 4,
    href: "/nhat-ky",
    title: "4. Nhật ký",
    description: "Viết đoạn ngắn 20+ từ cuối ngày để biến từ thành của mình.",
    icon: PenLine,
  },
];

export default function Today() {
  const { s, commit, ready } = useEight();
  if (!ready || !s) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-sm text-mute">
        Đang tải không gian học của bạn…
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

  const stepItems: HoverItem[] = DAILY_STEPS.map((step) => {
    const isDone = done.has(step.n);
    const Icon = step.icon;
    return {
      id: String(step.n),
      href: step.href,
      title: step.title,
      description: step.description,
      done: isDone,
      badge: isDone ? "Đã xong ✓" : `Bước ${step.n}`,
      icon: isDone ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />,
    };
  });

  const nextDailyStep = DAILY_STEPS.find((x) => !done.has(x.n));

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
      {/* Top Greeting & KPI Strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-lime/25 bg-lime/10 px-3 py-1 text-xs font-medium text-lime">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Hôm nay học gì? · Cấp {lv.index + 1} ({lv.level.name})</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text sm:text-3xl">
            Chào {s.profile.userName || "bạn"} — cứ đi từng bước nhỏ mỗi ngày nhé.
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-zinc-950/80 px-3 py-2 text-xs">
            <Flame className="h-4 w-4 text-amber-400" />
            <span className="font-semibold text-text">{s.profile.streak.count}</span>
            <span className="text-mute">ngày chuỗi</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-zinc-950/80 px-3 py-2 text-xs">
            <Star className="h-4 w-4 fill-lime text-lime" />
            <span className="font-semibold text-text">{stars}</span>
            <span className="text-mute">sao</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-zinc-950/80 px-3 py-2 text-xs">
            <Trophy className="h-4 w-4 text-cyan-400" />
            <span className="font-semibold text-text">Band {band.toFixed(1)}</span>
          </div>
        </div>
      </motion.div>

      {/* HERO SPOTLIGHT: Exact Next Action */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.06 }}
        className="mt-6"
      >
        <CardSpotlight className="p-6 sm:p-7">
          {lesson && nextId ? (
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-lime px-2.5 py-0.5 font-semibold text-zinc-950">
                    Bài tiếp theo
                  </span>
                  {loc && (
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-mute">
                      Chặng {loc.si + 1}: {loc.stage.title} ({loc.stage.band}) · {loc.unit.title}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-mute">
                    <Clock className="h-3.5 w-3.5" /> ~{lesson.minutes} phút
                  </span>
                </div>

                <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">
                  {lesson.title}
                </h2>
                <p className="mt-1.5 text-sm text-mute">
                  Học xong bài này sẽ tự động mở khóa bài kế tiếp trong lộ trình 84 bài lên IELTS 8.0.
                </p>

                {/* Roadmap progress bar */}
                <div className="mt-5 max-w-md">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-mute">Tiến độ lộ trình tổng</span>
                    <span className="font-semibold text-lime">
                      {doneLessons}/{allIds.length} bài ({roadmapPct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-lime via-emerald-400 to-cyan-400 transition-all duration-500"
                      style={{ width: `${Math.max(roadmapPct, 2)}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link href={`/lesson/${nextId}`}>
                  <MovingBorderButton as="span" className="px-6 py-3 text-sm">
                    <span>Học bài này ngay</span>
                    <ArrowRight className="h-4 w-4 text-lime" />
                  </MovingBorderButton>
                </Link>
                <Link href="/path" className="btn-ghost">
                  <Map className="h-4 w-4" />
                  Xem cả lộ trình
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                  Hoàn thành 100% lộ trình
                </span>
                <h2 className="mt-3 font-serif text-2xl font-semibold text-white">
                  Em đã học hết cả 84 bài trong lộ trình 8.0!
                </h2>
                <p className="mt-1 text-sm text-mute">
                  Chuyển sang Ngân hàng đề thi thử hoặc Kho 3.500 từ để giữ phong độ nhé.
                </p>
              </div>
              <Link href="/tests" className="btn-lime shrink-0">
                Vào ngân hàng đề <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </CardSpotlight>
      </motion.div>

      {/* 4-STEP DAILY ROUTINE */}
      <section className="mt-8">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lime">
              Thói quen 4 bước mỗi ngày
            </p>
            <h2 className="mt-0.5 text-lg font-bold tracking-tight text-text">
              Hoàn thành {count}/4 bước hôm nay
              {nextDailyStep ? (
                <span className="ml-2 text-sm font-normal text-mute">
                  · Gợi ý tiếp: <Link href={nextDailyStep.href} className="text-lime hover:underline">{nextDailyStep.title}</Link>
                </span>
              ) : (
                <span className="ml-2 text-sm font-normal text-emerald-400">· Xuất sắc, đã đủ cả 4 bước!</span>
              )}
            </h2>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((stepNum) => (
              <span
                key={stepNum}
                className={cn(
                  "h-2 w-8 rounded-full transition-colors",
                  done.has(stepNum) ? "bg-emerald-400" : "bg-white/10",
                )}
              />
            ))}
          </div>
        </div>

        <HoverEffect items={stepItems} layoutId="today-daily-steps" />
      </section>

      {/* BENTO GRID: Growth, Band, SRS Quick Action & Daily Challenge */}
      <BentoGrid className="mt-6">
        {/* Left Column: Growth + 7-day Streak + BandMeter */}
        <div className="flex flex-col gap-4 md:col-span-7">
          <BentoGridItem className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lime">
                  Cấp độ & Chuỗi 7 ngày
                </p>
                <p className="mt-1 text-base font-bold text-text">
                  Cấp {lv.index + 1} · {lv.level.name}
                </p>
              </div>
              <p className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-mute">
                {lv.next ? `Còn ${lv.next.need - stars} sao lên cấp ${lv.index + 2}` : "Đạt cấp tối đa"}
              </p>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-lime to-emerald-400 transition-all duration-500"
                style={{ width: `${Math.max(Math.round(lv.progress * 100), 3)}%` }}
              />
            </div>

            <div className="mt-4">
              <GrowTree stars={stars} />
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {week.map((d) => (
                <div
                  key={d.day}
                  title={d.day}
                  className={cn(
                    "flex flex-col items-center justify-center rounded-xl border py-2 text-center text-[11px] transition-colors",
                    d.active
                      ? "border-lime/40 bg-lime/15 text-lime"
                      : "border-white/[0.06] bg-white/[0.02] text-mute",
                    d.isToday && "ring-1 ring-lime/70",
                  )}
                >
                  <span className="font-semibold">{d.label}</span>
                  <span className="mt-1 text-xs">{d.active ? "✓" : "·"}</span>
                </div>
              ))}
            </div>
          </BentoGridItem>

          <BandMeter bands={s.profile.bands} />
        </div>

        {/* Right Column: SRS Due Cards + Daily 5-question Challenge */}
        <div className="flex flex-col gap-4 md:col-span-5">
          <Link
            href="/words"
            className="group panel flex items-center justify-between gap-4 border-white/[0.08] p-5 transition-all hover:border-lime/40 hover:bg-zinc-900/70"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/10 text-amber-300">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text">
                  {dueCards > 0 ? `Có ${dueCards} thẻ từ cần ôn hôm nay` : "Kho 3.500 từ vựng SRS"}
                </p>
                <p className="mt-0.5 text-xs text-mute">
                  {dueCards > 0
                    ? "Ôn nhanh 2 phút để không quên từ cũ"
                    : "Chọn chủ đề và thêm 20 từ mới vào bộ thẻ"}
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-1 group-hover:text-lime" />
          </Link>

          <DailyChallenge s={s} />

          {s.profile.userId === "zang" && <GuiThay s={s} />}
        </div>
      </BentoGrid>
    </div>
  );
}
