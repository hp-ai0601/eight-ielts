"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles, XCircle, Zap } from "lucide-react";
import { LEXICON } from "@/lib/lexicon";
import { challengeRecord, logChallengeDay } from "@/lib/stars";
import { recordMistake } from "@/lib/mistakes";
import Hear from "@/components/Hear";
import type { State } from "@/lib/store";
import { cn } from "@/lib/utils";

type Q =
  | { kind: "mcq"; word: string; vi: string; options: string[]; pick?: string }
  | { kind: "fill"; word: string; vi: string; sentence: string; answer?: string };

const today = () => new Date().toISOString().slice(0, 10);

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let x = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 1103515245 + 12345) % 2147483648;
    const j = x % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function blankOf(sentence: string, word: string): string | null {
  const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  if (!re.test(sentence)) return null;
  return sentence.replace(re, "_____");
}

export default function DailyChallenge({ s }: { s: State }) {
  const day = today();
  const already = challengeRecord();
  const doneToday = already.day === day;

  const qs = useMemo<Q[]>(() => {
    const seed = hash(day);
    const cleanVi = (raw: string) =>
      raw
        .replace(/\/[^/]+\//g, "")
        .replace(/^(danh từ|động từ|tính từ|trạng từ|liên từ|giới từ|cụm từ|cụm động từ)\s*·\s*/i, "")
        .trim();
    const fromCards = s.cards
      .filter((c) => c.front && c.back)
      .map((c) => ({ word: c.front, vi: cleanVi(c.back), example: c.example ?? "" }))
      .filter((c) => c.vi.length > 0);
    const fromLex = shuffle(LEXICON.filter((x) => x.example && x.vi), seed)
      .slice(0, 40)
      .map((x) => ({
        word: x.word,
        vi: x.vi,
        example: x.example,
      }));
    const pool = shuffle(fromCards.length >= 5 ? fromCards : fromLex, seed + 7);
    const viPool = shuffle(LEXICON, seed + 13).map((x) => x.vi);
    const out: Q[] = [];
    for (const it of pool) {
      if (out.length >= 5) break;
      if (out.length % 2 === 0) {
        const distract = viPool.filter((v) => v !== it.vi).slice(0, 3);
        if (distract.length < 3) continue;
        out.push({ kind: "mcq", word: it.word, vi: it.vi, options: shuffle([it.vi, ...distract], seed + out.length) });
      } else {
        const blank = it.example ? blankOf(it.example, it.word) : null;
        if (!blank) {
          const distract = viPool.filter((v) => v !== it.vi).slice(0, 3);
          if (distract.length < 3) continue;
          out.push({ kind: "mcq", word: it.word, vi: it.vi, options: shuffle([it.vi, ...distract], seed + out.length) });
        } else {
          out.push({ kind: "fill", word: it.word, vi: it.vi, sentence: blank });
        }
      }
    }
    return out;
  }, [day, s.cards]);

  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Q[]>(qs);
  const [typed, setTyped] = useState("");
  const [okCount, setOkCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = answers[i];

  if (!qs.length) return null;

  if (doneToday && !finished) {
    return (
      <div className="panel border-emerald-500/25 bg-emerald-950/15 p-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          <span>Thử thách hôm nay đã hoàn thành</span>
        </div>
        <p className="mt-2 text-sm text-text/90">
          Hôm nay em đã nhận được <span className="font-semibold text-lime">{already.stars} sao</span> từ thử thách nhanh. Mai quay lại sẽ có 5 câu mới nhé!
        </p>
      </div>
    );
  }

  function grade(correct: boolean) {
    if (!q) return;
    if (correct) {
      setOkCount((n) => n + 1);
    } else if (q.kind === "mcq") {
      recordMistake({
        prompt: `Nghĩa tiếng Việt của từ "${q.word}" là gì?`,
        yourAnswer: q.pick ?? "(bỏ trống)",
        correctAnswer: q.vi,
        options: q.options,
        why: `${q.word} = ${q.vi}`,
        source: "Thử thách nhanh 5 câu",
      });
    } else {
      recordMistake({
        prompt: `Điền từ vào câu: ${q.sentence} (nghĩa: ${q.vi})`,
        yourAnswer: q.answer ?? "(bỏ trống)",
        correctAnswer: q.word,
        why: `Đáp án là "${q.word}" (${q.vi}).`,
        source: "Thử thách nhanh 5 câu",
      });
    }
    if (i + 1 >= answers.length) {
      const stars = (okCount + (correct ? 1 : 0)) * 2 + Math.max(0, answers.length - okCount - (correct ? 1 : 0));
      logChallengeDay(stars);
      setFinished(true);
    } else {
      setI(i + 1);
      setTyped("");
    }
  }

  if (finished || !q) {
    const earned = okCount * 2 + Math.max(0, answers.length - okCount);
    return (
      <div className="panel border-lime/30 bg-lime/[0.05] p-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lime">
          <Sparkles className="h-4 w-4" />
          <span>Hoàn thành thử thách hôm nay</span>
        </div>
        <p className="mt-2 font-serif text-3xl font-semibold text-white">
          Đúng {okCount}/{answers.length} câu
        </p>
        <p className="mt-1.5 text-sm text-mute">
          {okCount === answers.length
            ? "Tuyệt vời — đạt tối đa sao luôn!"
            : okCount >= 3
              ? "Làm tốt lắm — mấy câu sai mai ôn lại là nhớ ngay."
              : "Không sao cả — sai ở đây để nhớ sâu hơn khi đi thi."}
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 text-xs font-semibold text-lime">
          +{earned} sao (sai vẫn được sao cố gắng)
        </div>
      </div>
    );
  }

  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-lime">
          <Zap className="h-3.5 w-3.5" />
          <span>Thử thách nhanh 5 câu</span>
        </div>
        <div className="flex items-center gap-1">
          {answers.map((_, idx) => (
            <span
              key={idx}
              className={cn(
                "h-1.5 rounded-full transition-all",
                idx === i ? "w-5 bg-lime" : idx < i ? "w-2 bg-emerald-400" : "w-2 bg-white/15",
              )}
            />
          ))}
        </div>
      </div>

      {q.kind === "mcq" ? (
        <>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <div>
              <p className="font-serif text-2xl font-semibold text-white">{q.word}</p>
              <p className="mt-0.5 text-xs text-mute">Chọn nghĩa tiếng Việt đúng</p>
            </div>
            <Hear text={q.word} />
          </div>

          <div className="mt-3 grid gap-2">
            {q.options.map((op, idx) => {
              const chosen = q.pick === op;
              const right = q.pick != null && op === q.vi;
              const wrong = chosen && op !== q.vi;
              return (
                <button
                  key={op}
                  type="button"
                  disabled={q.pick != null}
                  onClick={() => {
                    setAnswers(answers.map((x, idx2) => (idx2 === i ? { ...x, pick: op } : x)));
                  }}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all",
                    right
                      ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                      : wrong
                        ? "border-bad/60 bg-bad/15 text-red-200"
                        : "border-white/[0.08] bg-white/[0.02] text-text hover:border-white/25 hover:bg-white/[0.05]",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/[0.07] text-[10px] font-bold text-mute">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{op}</span>
                  </span>
                  {right && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                  {wrong && <XCircle className="h-4 w-4 shrink-0 text-bad" />}
                </button>
              );
            })}
          </div>
          {q.pick != null && (
            <button type="button" className="btn-lime mt-4 w-full" onClick={() => grade(q.pick === q.vi)}>
              {i + 1 >= answers.length ? "Xem kết quả" : "Câu tiếp theo"}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </>
      ) : (
        <>
          <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
            <p className="text-xs text-mute">Điền từ còn thiếu vào chỗ trống:</p>
            <p className="mt-1.5 font-serif text-base leading-relaxed text-white">{q.sentence}</p>
            <p className="mt-2 text-xs text-lime">Gợi ý nghĩa: {q.vi}</p>
          </div>
          <div className="mt-3 flex gap-2">
            <input
              className="field"
              value={q.answer ?? typed}
              disabled={q.answer != null}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && q.answer == null && typed.trim()) {
                  setAnswers(answers.map((x, idx) => (idx === i ? { ...x, answer: typed.trim() } : x)));
                }
              }}
              placeholder="Gõ từ tiếng Anh…"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            <Hear text={q.word} />
          </div>
          {q.answer == null ? (
            <button
              type="button"
              className="btn-lime mt-3 w-full"
              disabled={!typed.trim()}
              onClick={() => setAnswers(answers.map((x, idx) => (idx === i ? { ...x, answer: typed.trim() } : x)))}
            >
              Kiểm tra
            </button>
          ) : (
            <>
              <p
                className={cn(
                  "mt-3 flex items-center gap-1.5 text-sm font-medium",
                  q.answer.toLowerCase() === q.word.toLowerCase() ? "text-emerald-400" : "text-bad",
                )}
              >
                {q.answer.toLowerCase() === q.word.toLowerCase() ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Chính xác!
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" /> Đáp án đúng là “{q.word}”.
                  </>
                )}
              </p>
              <button
                type="button"
                className="btn-lime mt-3 w-full"
                onClick={() => grade(q.answer?.toLowerCase() === q.word.toLowerCase())}
              >
                {i + 1 >= answers.length ? "Xem kết quả" : "Câu tiếp theo"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
