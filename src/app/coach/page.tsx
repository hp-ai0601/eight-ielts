"use client";

import { useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { useEight } from "@/lib/useEight";
import { STAGES } from "@/lib/content";
import { overallBand } from "@/lib/store";
import ReactMarkdown from "react-markdown";
import Studio from "@/components/Studio";

const STARTERS = [
  'Sửa giúp em câu này: "I am live in Hanoi since 3 years" — sai ở đâu?',
  "Phân biệt giúp em cách dùng although và despite trong Writing Task 2.",
  "Cho em 5 cụm collocation ăn điểm Band 7.5 chủ đề Education.",
];

export default function CoachPage() {
  const { s, ready } = useEight();
  const [q, setQ] = useState("");
  const [a, setA] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  if (!ready || !s) return null;
  const state = s;
  const stage = STAGES.find((x) => x.id === state.profile.stageId);

  async function send() {
    setBusy(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "coach",
          text: q,
          history: `Tầng ${stage?.title}, overall ${overallBand(state)}, đã học ${state.profile.completed.length} bài, streak ${state.profile.streak.count}.`,
        }),
      });
      if (!res.ok) throw new Error("static");
      const data = await res.json();
      setA(data.content || data.error);
    } catch {
      setA(
        "Hiện trang đang chạy ở bản tĩnh (GitHub Pages) nên chưa kết nối được API Gia sư AI trực tuyến. Bạn có thể tự kiểm tra ngữ pháp/chính tả ở mục **1. Từ → Câu** hoặc chạy app trên Vercel kèm API key để dùng Gia sư AI nhé.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Studio
      title="Gia sư AI"
      kicker={`Chặng ${stage?.title ?? "Nền"} · Band hiện tại ${overallBand(state).toFixed(1)}`}
      next={{ href: "/kho", label: "Kho học liệu" }}
      stage={
        <div className="mx-auto max-w-2xl space-y-5">
          <div className="panel p-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Hỏi chi tiết — nhận lời giải sát trình độ</h2>
                <p className="text-xs text-mute">
                  Dán một câu em vừa viết, đoạn Task 2 cần góp ý, hoặc ngữ pháp còn lấn cấn.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {STARTERS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setQ(st)}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-left text-xs text-mute transition-colors hover:border-lime/40 hover:text-text"
                >
                  <Sparkles className="mr-1 inline h-3 w-3 text-lime" />
                  {st}
                </button>
              ))}
            </div>

            <textarea
              className="field mt-4 min-h-32"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nhập câu hỏi hoặc đoạn tiếng Anh em muốn gia sư sửa…"
            />
            <button type="button" className="btn-lime mt-3" disabled={busy || !q.trim()} onClick={send}>
              <Send className="h-4 w-4" />
              {busy ? "Gia sư đang phân tích…" : "Gửi câu hỏi"}
            </button>
          </div>

          {a && (
            <div className="panel border-lime/25 p-6">
              <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime">
                <Sparkles className="h-3.5 w-3.5" /> Phản hồi từ Gia sư
              </p>
              <div className="prose prose-invert max-w-none text-[15px] leading-7">
                <ReactMarkdown>{a}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      }
    />
  );
}
