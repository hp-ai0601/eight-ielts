"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CheckSquare, Clock, Gauge, Pause, Play, RotateCcw } from "lucide-react";
import { pauseSpeak, resumeSpeak, speak, stopSpeak } from "@/lib/speech";
import { cn } from "@/lib/utils";

function clock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export default function PlayBar({
  minutes,
  audio,
  rate = 0.9,
  answered,
  total,
  extra,
}: {
  minutes?: number;
  audio?: string;
  rate?: number;
  answered?: number;
  total?: number;
  extra?: ReactNode;
}) {
  const [frozen, setFrozen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [prog, setProg] = useState(0);
  const [left, setLeft] = useState((minutes ?? 0) * 60);

  useEffect(() => {
    setLeft((minutes ?? 0) * 60);
    setFrozen(false);
  }, [minutes]);

  useEffect(() => {
    setAudioOn(false);
    setProg(0);
    stopSpeak();
    return () => stopSpeak();
  }, [audio]);

  useEffect(() => {
    if (frozen || !minutes) return;
    const t = setInterval(() => setLeft((x) => (x > 0 ? x - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [frozen, minutes]);

  function play(slow = false) {
    if (!audio) return;
    setFrozen(false);
    setAudioOn(true);
    setProg(0);
    speak(audio, slow ? Math.min(rate, 0.72) : rate, {
      onProgress: setProg,
      onEnd: () => {
        setAudioOn(false);
        setProg(1);
      },
    });
  }

  function freeze() {
    setFrozen(true);
    pauseSpeak();
  }

  function unfreeze() {
    setFrozen(false);
    if (audioOn) resumeSpeak();
  }

  const hasAudio = !!audio;
  const hasTimer = !!minutes;

  return (
    <div className="playbar">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2.5 px-4 py-3">
        {frozen ? (
          <button type="button" className="btn-lime !py-2 text-xs" onClick={unfreeze}>
            <Play className="h-3.5 w-3.5 fill-current" /> Tiếp tục
          </button>
        ) : (
          <button type="button" className="btn-ghost !py-2 text-xs" onClick={freeze}>
            <Pause className="h-3.5 w-3.5" /> Tạm dừng
          </button>
        )}

        {hasAudio && (
          <>
            <button type="button" className="btn-ghost !py-2 text-xs" onClick={() => play(false)}>
              {audioOn ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {audioOn ? "Phát lại" : "Phát audio"}
            </button>
            <button type="button" className="btn-ghost !py-2 text-xs" onClick={() => play(true)}>
              <Gauge className="h-3.5 w-3.5" /> Chậm
            </button>
            <div className="min-w-[120px] flex-1">
              <div className="h-2 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-lime to-emerald-400 transition-[width] duration-200"
                  style={{ width: `${Math.round(prog * 100)}%` }}
                />
              </div>
            </div>
          </>
        )}

        <div className="ml-auto flex items-center gap-3">
          {typeof answered === "number" && typeof total === "number" && total > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-xs text-mute">
              <CheckSquare className="h-3.5 w-3.5 text-lime" />
              {answered}/{total} câu
            </span>
          )}

          {hasTimer && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold tabular-nums",
                left === 0
                  ? "border-bad/40 bg-bad/10 text-bad"
                  : frozen
                    ? "border-warn/40 bg-warn/10 text-warn"
                    : "border-white/[0.08] bg-white/[0.03] text-text",
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              {clock(left)}
              {frozen ? " · tạm dừng" : left === 0 ? " · hết giờ" : ""}
            </span>
          )}

          {extra}
        </div>
      </div>
    </div>
  );
}
