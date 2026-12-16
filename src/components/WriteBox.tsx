"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { scoreWriting } from "@/lib/score/write";
import { savePaper } from "@/lib/store";
import { useEight } from "@/lib/useEight";

export default function WriteBox({
  prompt,
  min,
  data,
  onScored,
}: {
  prompt: string;
  min: number;
  data?: string;
  minutes?: number;
  onScored?: (band: number) => void;
}) {
  const { s, commit } = useEight();
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const kind = min >= 220 ? "t2" : "t1";
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const mark = text.trim().length > 40 ? scoreWriting(text, min, kind) : null;

  function send() {
    if (!mark) return;
    if (s) commit(savePaper(s, { kind, prompt, text, auto: mark }));
    setSubmitted(true);
    onScored?.(mark.band);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-lime">
          {kind === "t1" ? "IELTS Writing Task 1" : "IELTS Writing Task 2"}
        </p>
        <p className="mt-2 font-serif text-lg leading-relaxed text-white">{prompt}</p>
        {data && (
          <p className="mt-3 rounded-xl border border-white/[0.06] bg-zinc-950/70 p-3 font-serif text-sm text-mute">
            {data}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-mute">Máy tự chấm thử 4 tiêu chí — band chính thức do thầy Hiệp chấm</span>
        <span
          className={`rounded-full px-2.5 py-0.5 font-semibold ${
            words >= min ? "bg-emerald-500/15 text-emerald-300" : "bg-white/[0.06] text-mute"
          }`}
        >
          {words} / {min} từ
        </span>
      </div>

      <textarea
        className="field min-h-56 font-serif leading-relaxed"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSubmitted(false);
        }}
        placeholder={kind === "t1" ? "The chart illustrates…" : "This essay argues that…"}
      />

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-lime" disabled={words < 40} onClick={send}>
          <Send className="h-4 w-4" /> Nộp cho thầy
        </button>
        {words < 40 && <span className="text-xs text-mute">Cần viết tối thiểu 40 từ để máy chấm thử & nộp bài.</span>}
        {submitted && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Đã nộp bài thành công!
          </span>
        )}
      </div>

      {mark && (
        <div className="rounded-xl border border-lime/25 bg-lime/[0.05] p-5">
          <div className="flex items-baseline gap-3">
            <p className="font-serif text-3xl font-bold text-lime">{mark.band}</p>
            <p className="text-xs text-mute">
              {kind === "t1" ? "TA" : "TR"} {mark.ta} · CC {mark.cc} · LR {mark.lr} · GRA {mark.gra} · máy chấm thử
            </p>
          </div>
          <ul className="mt-3 space-y-1.5 text-sm text-text/90">
            {mark.notes.map((n) => (
              <li key={n}>• {n}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
