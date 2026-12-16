"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  Clock,
  Headphones,
  Info,
  Mic,
  PenTool,
  Sparkles,
  Timer,
} from "lucide-react";
import { EXAM, answersToBand } from "@/lib/ielts";
import { mockTests } from "@/lib/bank";
import BandMeter from "@/components/BandMeter";
import { useEight } from "@/lib/useEight";
import Studio, { RailPick } from "@/components/Studio";
import { CardSpotlight } from "@/components/ui/spotlight";
import { cn } from "@/lib/utils";

const SKILL_ICON = {
  "mock-l": Headphones,
  "mock-r": BookOpen,
  "mock-w": PenTool,
  "mock-s": Mic,
} as const;

export default function ExamPage() {
  const { s, ready } = useEight();
  const [pane, setPane] = useState<"mocks" | "lich" | "doi" | "guide">("mocks");
  const [l, setL] = useState(30);
  const [r, setR] = useState(28);

  if (!ready || !s) return null;

  const mocks = mockTests();
  const mockA = mocks.filter((m) => m.id.startsWith("mock-a-"));
  const mockB = mocks.filter((m) => m.id.startsWith("mock-b-"));
  const doneCount = mocks.filter((m) => s.testsDone.includes(m.id)).length;

  const renderMockPack = (title: string, badge: string, desc: string, list: typeof mocks) => (
    <div className="panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="rounded-full bg-lime/15 px-2.5 py-0.5 text-[11px] font-semibold text-lime">{badge}</span>
          <h2 className="mt-2 font-serif text-xl font-semibold text-white">{title}</h2>
          <p className="mt-0.5 text-xs text-mute">{desc}</p>
        </div>
        <span className="text-xs font-semibold text-mute">
          {list.filter((x) => s.testsDone.includes(x.id)).length}/{list.length} kỹ năng
        </span>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {list.map((m) => {
          const isDone = s.testsDone.includes(m.id);
          const Icon = SKILL_ICON[m.kind as keyof typeof SKILL_ICON] ?? Timer;
          const lastAttempt = s.attempts.find((a) => a.testId === m.id);
          return (
            <Link
              key={m.id}
              href={`/tests/${m.id}`}
              className={cn(
                "group flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all hover:border-lime/50 hover:bg-white/[0.04]",
                isDone ? "border-emerald-500/30 bg-emerald-950/20" : "border-white/[0.08] bg-white/[0.02]",
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                    isDone ? "bg-emerald-500/20 text-emerald-300" : "bg-lime/10 text-lime",
                  )}
                >
                  {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white group-hover:text-lime">{m.title}</p>
                  <p className="mt-0.5 flex items-center gap-2 text-[11px] text-mute">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {m.minutes} phút
                    </span>
                    {m.questions && <span>· {m.questions.length} câu</span>}
                    {lastAttempt && (
                      <span className="font-semibold text-emerald-300">
                        · {lastAttempt.ok}/{lastAttempt.total}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-1 group-hover:text-lime" />
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <Studio
      title="Phòng thi thử IELTS"
      kicker={`Academic · Đã hoàn thành ${doneCount}/${mocks.length} bài thi thử`}
      next={{ href: "/tests", label: "Ngân hàng 1.000+ đề" }}
      rail={
        <>
          <RailPick on={pane === "mocks"} onClick={() => setPane("mocks")}>
            <p className="font-serif text-base font-semibold leading-tight text-white">Đề thi thử Mock A & B</p>
            <p className="mt-0.5 text-[11px] text-lime">{mocks.length} bài đủ 4 kỹ năng</p>
          </RailPick>
          <RailPick on={pane === "lich"} onClick={() => setPane("lich")}>
            <p className="font-serif text-base font-semibold leading-tight text-white">Band & Lịch thi</p>
            <p className="mt-0.5 text-[11px] text-mute">Cấu trúc 2h45p chuẩn</p>
          </RailPick>
          <RailPick on={pane === "doi"} onClick={() => setPane("doi")}>
            <p className="font-serif text-base font-semibold leading-tight text-white">Quy đổi điểm → Band</p>
            <p className="mt-0.5 text-[11px] text-mute">Listening / Reading / 40</p>
          </RailPick>
          <RailPick on={pane === "guide"} onClick={() => setPane("guide")}>
            <p className="font-serif text-base font-semibold leading-tight text-white">Lưu ý trước khi thi</p>
            <p className="mt-0.5 text-[11px] text-mute">Chiến lược làm mock</p>
          </RailPick>
        </>
      }
      stage={
        <div className="mx-auto max-w-3xl space-y-5">
          {pane === "mocks" && (
            <>
              <CardSpotlight className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Làm đề thi thử có bấm giờ ngay tại đây</p>
                    <p className="mt-1 text-xs leading-relaxed text-mute">
                      Mỗi bộ Mock gồm đủ 4 kỹ năng với đồng hồ đếm ngược ở thanh dưới. Listening & Reading chấm điểm ngay khi nộp; Writing & Speaking chấm thử tự động và gửi thầy Hiệp xem.
                    </p>
                  </div>
                </div>
              </CardSpotlight>

              {renderMockPack(
                "Bộ đề Mock Academic A",
                "Đề thi thử A · Đủ 4 kỹ năng",
                "Listening 4 phần (40 câu) · Reading 3 đoạn (40 câu) · Writing Task 1 & 2 · Speaking Part 1–3",
                mockA,
              )}

              {renderMockPack(
                "Bộ đề Mock Academic B",
                "Đề thi thử B · Đủ 4 kỹ năng",
                "Listening 4 phần (40 câu) · Reading 40 câu · Writing Task 1 & 2 · Speaking Part 1–3",
                mockB,
              )}
            </>
          )}

          {pane === "lich" && (
            <div className="space-y-4">
              <BandMeter bands={s.profile.bands} />
              <div className="panel p-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime">
                  <Info className="h-3.5 w-3.5" /> Lịch thi IELTS Academic chuẩn
                </p>
                <p className="mt-2 text-sm leading-7 text-mute">
                  Ba kỹ năng thi liên tiếp trong cùng một buổi không nghỉ giữa giờ: Listening{" "}
                  <span className="font-semibold text-text">{EXAM.listening.minutes} phút</span> → Reading{" "}
                  <span className="font-semibold text-text">{EXAM.reading.minutes} phút</span> → Writing{" "}
                  <span className="font-semibold text-text">{EXAM.writing.minutes} phút</span>. Kỹ năng Speaking{" "}
                  <span className="font-semibold text-text">{EXAM.speaking.minutes} phút</span> thi riêng với giám khảo.
                </p>
              </div>
            </div>
          )}

          {pane === "doi" && (
            <div className="panel space-y-5 p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lime">
                <Calculator className="h-4 w-4" /> Bảng quy đổi số câu đúng sang Band IELTS
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <label className="block text-sm font-medium text-text">Listening đúng bao nhiêu câu / 40</label>
                  <input
                    className="field mt-2"
                    type="number"
                    min={0}
                    max={40}
                    value={l}
                    onChange={(e) => setL(Math.max(0, Math.min(40, Number(e.target.value))))}
                  />
                  <p className="mt-3 text-2xl font-bold text-lime">≈ Band {answersToBand(l)}</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
                  <label className="block text-sm font-medium text-text">Reading đúng bao nhiêu câu / 40</label>
                  <input
                    className="field mt-2"
                    type="number"
                    min={0}
                    max={40}
                    value={r}
                    onChange={(e) => setR(Math.max(0, Math.min(40, Number(e.target.value))))}
                  />
                  <p className="mt-3 text-2xl font-bold text-lime">≈ Band {answersToBand(r)}</p>
                </div>
              </div>
              <p className="text-xs text-mute">
                Tham khảo chuẩn IELTS Academic: khoảng 30/40 câu ≈ Band 7.0; khoảng 35–36/40 câu ≈ Band 8.0.
              </p>
            </div>
          )}

          {pane === "guide" && (
            <div className="panel space-y-4 p-6 text-sm leading-7 text-mute">
              <p className="text-base font-semibold text-white">Khi nào nên bắt đầu thi thử full đề?</p>
              <p>
                Nên làm trọn vẹn bộ Mock sau khi em đã chắc nền ngữ pháp hoặc qua chặng Trôi chảy. Một đề đầy đủ mất khoảng 2 tiếng 45 phút; phần chữa lỗi sau khi nộp quan trọng hơn cả lúc làm bài.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <button type="button" className="btn-lime" onClick={() => setPane("mocks")}>
                  Mở đề Mock A & B <ArrowRight className="h-4 w-4" />
                </button>
                <Link href="/tests" className="btn-ghost">
                  Luyện lẻ theo 101 chủ đề
                </Link>
                <Link href="/path" className="btn-ghost">
                  Về Lộ trình 8.0
                </Link>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
