"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Headphones, MessageSquareQuote, PenLine, Sparkles } from "lucide-react";
import { load, save, type State } from "@/lib/store";
import { clampBand } from "@/lib/ielts";
import { DotBackground } from "@/components/ui/background-beams";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { cn } from "@/lib/utils";

const Qs = [
  {
    id: "q1",
    prompt: "I ______ in Da Nang.",
    options: ["live", "lives", "am live", "living"],
    answer: "live",
    skill: "g" as const,
  },
  {
    id: "q2",
    prompt: "Yesterday I ______ a mock test.",
    options: ["take", "took", "taken", "am taking"],
    answer: "took",
    skill: "g" as const,
  },
  {
    id: "q3",
    prompt: "There is little ______ that longer hours help.",
    options: ["evidences", "an evidence", "evidence", "evidencing"],
    answer: "evidence",
    skill: "v" as const,
  },
  {
    id: "q4",
    prompt: "The tour was at 9, but they changed it to 9.30. What time is it?",
    options: ["9:00", "9:30", "Không rõ", "Bị hủy"],
    answer: "9:30",
    skill: "l" as const,
  },
];

const OVERVIEW = [
  { icon: BookOpen, label: "1. Từ → Câu", desc: "Học từ và đặt câu sạch lỗi" },
  { icon: MessageSquareQuote, label: "2. Cụm truyện", desc: "Nhớ ngữ pháp qua ngữ cảnh" },
  { icon: Headphones, label: "3. Nghe hài & nhạc", desc: "Luyện tai & phát âm tự nhiên" },
  { icon: PenLine, label: "4. Nhật ký", desc: "Viết ngắn mỗi ngày giữ nhịp" },
];

export default function Onboarding({ onDone }: { onDone: (s: State) => void }) {
  const [step, setStep] = useState(0);
  const [minutes, setMinutes] = useState<20 | 40 | 60>(40);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [self, setSelf] = useState(3);

  function finish() {
    const correct = Qs.filter((q) => picks[q.id] === q.answer).length;
    const start = clampBand(3 + correct * 0.5 + (self - 3) * 0.25);
    const stageId = start < 4.5 ? "foundation" : start < 6 ? "builder" : start < 7 ? "fluency" : "exam";
    const s = load();
    s.profile.onboarding = true;
    s.profile.minutes = minutes;
    s.profile.stageId = stageId as State["profile"]["stageId"];
    s.profile.bands = { l: start, r: start, w: Math.max(3, start - 0.5), s: Math.max(3, start - 0.5) };
    save(s);
    onDone(s);
  }

  return (
    <DotBackground className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl">
        {/* Stepper Header */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Thiết lập lộ trình · Bước {step + 1}/3</span>
          </div>
          <div className="flex gap-1.5">
            {[0, 1, 2].map((idx) => (
              <span
                key={idx}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  idx === step ? "w-10 bg-lime" : idx < step ? "w-6 bg-emerald-400" : "w-6 bg-white/15",
                )}
              />
            ))}
          </div>
        </div>

        <div className="panel p-6 sm:p-8">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
                  Học lại từ gốc, đi thẳng tới mục tiêu IELTS 8.0.
                </h1>
                <p className="mt-3 text-sm leading-relaxed text-mute">
                  Lộ trình chia nhỏ thành 84 bài mở khóa tuần tự, kết hợp thói quen 4 bước nhẹ nhàng mỗi ngày để em luôn biết rõ mình cần làm gì tiếp theo.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {OVERVIEW.map((o) => {
                    const Icon = o.icon;
                    return (
                      <div
                        key={o.label}
                        className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5"
                      >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-lime/10 text-lime">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-text">{o.label}</p>
                          <p className="mt-0.5 text-xs text-mute">{o.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-8">
                  <MovingBorderButton type="button" onClick={() => setStep(1)} className="px-6 py-3">
                    <span>Bắt đầu thiết lập</span>
                    <ArrowRight className="h-4 w-4 text-lime" />
                  </MovingBorderButton>
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                  Em dành được bao nhiêu phút mỗi ngày?
                </h1>
                <p className="mt-2 text-sm text-mute">
                  Học đều đặn mỗi ngày quan trọng hơn nhiều so với dồn 3 tiếng rồi bỏ giữa chừng.
                </p>

                <div className="mt-6 grid gap-3">
                  {([
                    { m: 20 as const, label: "20 phút / ngày", hint: "Nhẹ nhàng, dễ giữ chuỗi mỗi ngày", badge: "Tối thiểu" },
                    { m: 40 as const, label: "40 phút / ngày", hint: "Cân bằng giữa bài lộ trình và 4 bước", badge: "Khuyên dùng" },
                    { m: 60 as const, label: "60 phút / ngày", hint: "Tăng tốc nhanh, sớm vào phòng luyện đề", badge: "Tăng tốc" },
                  ]).map((opt) => {
                    const active = minutes === opt.m;
                    return (
                      <button
                        key={opt.m}
                        type="button"
                        onClick={() => setMinutes(opt.m)}
                        className={cn(
                          "flex items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all",
                          active
                            ? "border-lime/60 bg-lime/[0.09] shadow-[0_0_24px_-10px_rgba(212,245,98,0.5)]"
                            : "border-white/[0.08] bg-white/[0.02] hover:border-white/20",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex h-10 w-10 items-center justify-center rounded-xl",
                              active ? "bg-lime text-zinc-950" : "bg-white/[0.06] text-mute",
                            )}
                          >
                            <Clock className="h-5 w-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{opt.label}</p>
                            <p className="mt-0.5 text-xs text-mute">{opt.hint}</p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                            active ? "bg-lime text-zinc-950" : "bg-white/[0.06] text-mute",
                          )}
                        >
                          {opt.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-8 flex items-center justify-between">
                  <button type="button" className="btn-ghost" onClick={() => setStep(0)}>
                    <ArrowLeft className="h-4 w-4" /> Quay lại
                  </button>
                  <button type="button" className="btn-lime" onClick={() => setStep(2)}>
                    Tiếp tục <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.25 }}
              >
                <h1 className="font-serif text-2xl font-semibold text-white sm:text-3xl">
                  4 câu nhỏ để xếp đúng chặng đầu tiên
                </h1>
                <p className="mt-1.5 text-sm text-mute">
                  Không phải bài thi — chỉ giúp Eight chọn đúng điểm xuất phát cho em.
                </p>

                <ol className="mt-6 space-y-5">
                  {Qs.map((q, i) => (
                    <li key={q.id} className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                      <p className="text-sm font-semibold text-text">
                        <span className="mr-2 text-lime">0{i + 1}.</span>
                        {q.prompt}
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        {q.options.map((o) => {
                          const on = picks[q.id] === o;
                          return (
                            <button
                              key={o}
                              type="button"
                              onClick={() => setPicks((p) => ({ ...p, [q.id]: o }))}
                              className={cn(
                                "flex items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-all",
                                on
                                  ? "border-lime bg-lime/15 font-medium text-lime"
                                  : "border-white/10 bg-zinc-950/60 text-text/90 hover:border-white/25",
                              )}
                            >
                              <span>{o}</span>
                              {on && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-mute">Tự đánh giá khả năng nói hiện tại (1 mới bắt đầu → 6 gần band 6)</span>
                    <span className="rounded-full bg-lime/15 px-2.5 py-0.5 font-bold text-lime">Mức {self}/6</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    value={self}
                    onChange={(e) => setSelf(Number(e.target.value))}
                    className="mt-3 w-full accent-lime"
                  />
                </div>

                <div className="mt-8 flex items-center justify-between gap-3">
                  <button type="button" className="btn-ghost" onClick={() => setStep(1)}>
                    <ArrowLeft className="h-4 w-4" /> Quay lại
                  </button>
                  <MovingBorderButton
                    type="button"
                    disabled={Qs.some((q) => !picks[q.id])}
                    onClick={finish}
                    className="px-6 py-2.5"
                  >
                    <span>Vào học ngay</span>
                    <ArrowRight className="h-4 w-4 text-lime" />
                  </MovingBorderButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DotBackground>
  );
}
