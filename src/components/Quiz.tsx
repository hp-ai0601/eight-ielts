"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import type { Question } from "@/lib/content/types";
import { recordMistake } from "@/lib/mistakes";
import { cn } from "@/lib/utils";

export default function Quiz({
  questions,
  onDone,
  onFilled,
  onReveal,
  source = "Bài luyện tập",
}: {
  questions: Question[];
  onDone: (ok: number) => void;
  onFilled?: (n: number) => void;
  onReveal?: (ok: number) => void;
  source?: string;
}) {
  const [pick, setPick] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const [ok, setOk] = useState<number | null>(null);

  const keys = useMemo(() => questions.map((q, i) => q.id || String(i)), [questions]);

  function setAns(key: string, v: string) {
    if (revealed) return;
    const next = { ...pick, [key]: v };
    setPick(next);
    onFilled?.(Object.values(next).filter((x) => x.trim()).length);
  }

  function submit() {
    let n = 0;
    questions.forEach((q, i) => {
      const raw = (pick[keys[i]] ?? "").trim();
      const a = raw.toLowerCase();
      if (a && a === q.answer.trim().toLowerCase()) {
        n += 1;
      } else {
        recordMistake({
          prompt: q.prompt,
          yourAnswer: raw || "(bỏ trống)",
          correctAnswer: q.answer,
          options: q.options,
          why: q.why,
          source,
        });
      }
    });
    setOk(n);
    setRevealed(true);
    onReveal?.(n);
  }

  if (!questions.length) return null;
  const filled = Object.values(pick).filter((x) => x.trim()).length;

  return (
    <div className="mt-6">
      {/* Sticky Question Navigator */}
      <div className="sticky top-0 z-20 -mx-1 mb-5 rounded-2xl border border-white/[0.08] bg-zinc-950/90 p-3.5 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-text">
              Đã trả lời <span className="text-lime">{filled}/{questions.length}</span> câu
            </p>
            <p className="text-[11px] text-mute">Bấm số câu để nhảy nhanh tới câu tương ứng</p>
          </div>
          {!revealed && (
            <button type="button" className="btn-lime !py-2 text-xs" onClick={submit}>
              Nộp bài chấm điểm
            </button>
          )}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {questions.map((q, i) => {
            const k = keys[i];
            const a = pick[k];
            const right = revealed && a?.trim().toLowerCase() === q.answer.trim().toLowerCase();
            const wrong = revealed && a && !right;
            return (
              <a
                key={k}
                href={`#q-${k}`}
                className={cn(
                  "grid h-7 w-7 place-items-center rounded-lg text-xs font-semibold transition-all",
                  right
                    ? "bg-emerald-400 text-zinc-950"
                    : wrong
                      ? "bg-bad text-zinc-950"
                      : a
                        ? "border border-lime/60 bg-lime/15 text-lime"
                        : "border border-white/10 bg-white/[0.03] text-mute hover:border-white/25 hover:text-text",
                )}
              >
                {i + 1}
              </a>
            );
          })}
        </div>
      </div>

      {/* Questions List */}
      <ol className="space-y-4">
        {questions.map((q, i) => {
          const k = keys[i];
          const a = pick[k] ?? "";
          const correct = a.trim().toLowerCase() === q.answer.trim().toLowerCase();
          return (
            <li
              key={k}
              id={`q-${k}`}
              className="panel scroll-mt-28 p-5"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-lime">
                  Câu {i + 1}/{questions.length}
                </span>
              </div>
              <p className="mt-2.5 text-base font-medium leading-relaxed text-white">{q.prompt}</p>

              {q.options ? (
                <div className="mt-4 grid gap-2">
                  {q.options.map((o, idx) => {
                    const on = a === o;
                    const isAnswer = revealed && o === q.answer;
                    const isWrongPick = revealed && on && o !== q.answer;
                    return (
                      <button
                        key={o}
                        type="button"
                        disabled={revealed}
                        onClick={() => setAns(k, o)}
                        className={cn(
                          "flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all",
                          isAnswer
                            ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                            : isWrongPick
                              ? "border-bad/60 bg-bad/15 text-red-200"
                              : on
                                ? "border-lime bg-lime/15 font-medium text-lime"
                                : "border-white/[0.08] bg-white/[0.02] text-text hover:border-white/25 hover:bg-white/[0.05]",
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold",
                              on && !revealed
                                ? "bg-lime text-zinc-950"
                                : isAnswer
                                  ? "bg-emerald-400 text-zinc-950"
                                  : isWrongPick
                                    ? "bg-bad text-zinc-950"
                                    : "bg-white/[0.07] text-mute",
                            )}
                          >
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{o}</span>
                        </span>
                        {isAnswer && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                        {isWrongPick && <XCircle className="h-4 w-4 shrink-0 text-bad" />}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <input
                  className="field mt-4"
                  placeholder="Nhập câu trả lời của em…"
                  value={a}
                  onChange={(e) => setAns(k, e.target.value)}
                  disabled={revealed}
                />
              )}

              {revealed && (
                <div
                  className={cn(
                    "mt-4 rounded-xl border p-3.5 text-sm",
                    correct
                      ? "border-emerald-500/30 bg-emerald-500/10"
                      : "border-bad/30 bg-bad/10",
                  )}
                >
                  <p className={cn("font-semibold", correct ? "text-emerald-300" : "text-red-300")}>
                    {correct ? "Chính xác!" : `Chưa đúng — đáp án là: ${q.answer}`}
                  </p>
                  {q.why && <p className="mt-1 text-xs leading-relaxed text-text/85">{q.why}</p>}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {!revealed ? (
        <button type="button" className="btn-lime mt-6 w-full sm:w-auto" onClick={submit}>
          Nộp bài · đã làm {filled}/{questions.length} câu
        </button>
      ) : (
        <div className="panel mt-6 flex flex-wrap items-center justify-between gap-4 border-lime/35 bg-lime/[0.06] p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-lime">Kết quả bài làm</p>
            <p className="mt-1 font-serif text-3xl font-bold text-white">
              {ok}/{questions.length} câu đúng
            </p>
          </div>
          <button type="button" className="btn-lime" onClick={() => onDone(ok ?? 0)}>
            Hoàn thành & lưu tiến độ <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
