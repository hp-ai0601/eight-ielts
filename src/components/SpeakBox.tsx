"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Mic, Send, Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { listenOnce, scoreSpeak } from "@/lib/score/speak";
import { saveSpeakTake } from "@/lib/store";
import { useEight } from "@/lib/useEight";
import Recorder from "@/components/zang/Recorder";

export default function SpeakBox({
  cue,
  bullets,
  onScored,
}: {
  cue: string;
  bullets?: string[];
  onScored?: (band: number) => void;
}) {
  const { s, commit } = useEight();
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const startedRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (busy && startedRef.current === null) {
      startedRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setSeconds(Math.floor((Date.now() - (startedRef.current ?? Date.now())) / 1000));
      }, 500);
    }
    if (!busy && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [busy]);

  const mark = text.trim().length > 8 ? scoreSpeak(text, cue, seconds || undefined) : null;

  async function hear() {
    setErr("");
    setBusy(true);
    startedRef.current = null;
    setSeconds(0);
    try {
      const t = await listenOnce();
      setText(t);
      setSubmitted(false);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Không nghe được.");
    } finally {
      setBusy(false);
    }
  }

  function send() {
    if (!mark) return;
    if (s) commit(saveSpeakTake(s, { cue, text, auto: mark }));
    setSubmitted(true);
    onScored?.(mark.band);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-lime">Thẻ chủ đề Speaking</p>
        <p className="mt-2 font-serif text-xl leading-snug text-white">{cue}</p>
        {bullets && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-mute">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-ghost" onClick={() => speak(cue)}>
          <Volume2 className="h-4 w-4" /> Nghe câu hỏi
        </button>
        <button type="button" className="btn-lime" disabled={busy} onClick={hear}>
          <Mic className="h-4 w-4" />
          {busy ? `Đang nghe… (${seconds}s)` : "Bấm rồi nói — máy tự chép chữ"}
        </button>
      </div>

      <p className="text-xs text-mute">
        Nên dùng Chrome/Edge hoặc Safari. Em cũng có thể gõ câu trả lời Speaking vào ô bên dưới để máy chấm thử 4 tiêu chí FC / LR / GRA / Pron.
      </p>

      <textarea
        className="field min-h-36"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSubmitted(false);
        }}
        placeholder="I usually…"
      />
      {err && <p className="text-sm text-bad">{err}</p>}
      <Recorder />

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-lime" disabled={!mark} onClick={send}>
          <Send className="h-4 w-4" /> Nộp cho thầy
        </button>
        {!mark && <span className="text-xs text-mute">Cần nói hoặc gõ hơn 8 ký tự để chấm thử & nộp.</span>}
        {submitted && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Đã nộp bài nói thành công!
          </span>
        )}
      </div>

      {mark && (
        <div className="rounded-xl border border-lime/25 bg-lime/[0.05] p-5">
          <div className="flex items-baseline gap-3">
            <p className="font-serif text-3xl font-bold text-lime">{mark.band}</p>
            <p className="text-xs text-mute">
              FC {mark.fc} · LR {mark.lr} · GRA {mark.gra} · Pron {mark.pron} · máy chấm thử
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
