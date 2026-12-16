"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { CLASS_WORDS, DIARY_PROMPTS, STORIES, dayNum, pickMany } from "@/lib/zang/content";
import { CLASS_SAMPLES } from "@/lib/zang/samples";
import { bumpZangLot, savePaper, saveZangDiary, saveZangDraft, zangLot, type State } from "@/lib/store";
import { scoreWriting } from "@/lib/score/write";
import { checkText, type Check } from "@/lib/zang/check";
import ChamCau from "./ChamCau";
import ExampleLine from "@/components/ExampleLine";
import Studio, { RailPick } from "@/components/Studio";
import { cn } from "@/lib/utils";

export default function NhatKy({ s, onDone }: { s: State; onDone: (next: State) => void }) {
  const n = dayNum();
  const lot = zangLot(s, "nhat");
  const prompts = useMemo(() => pickMany(DIARY_PROMPTS, n + lot * 9, 4), [n, lot]);
  const words = useMemo(() => pickMany(CLASS_WORDS, n + lot * 19, 4), [n, lot]);
  const beats = useMemo(() => pickMany(STORIES, n + lot * 11, 4), [n, lot]);
  const [pi, setPi] = useState(0);
  const [wi, setWi] = useState(0);
  const [bi, setBi] = useState(0);
  const existing = s.zang.diaries.find((d) => d.day === new Date().toISOString().slice(0, 10));
  const [text, setText] = useState(existing?.text ?? "");
  const [ok, setOk] = useState("");
  const [mark, setMark] = useState<Check | null>(null);
  const prompt = prompts[pi] ?? prompts[0];
  const word = words[wi] ?? words[0];
  const beat = beats[bi] ?? beats[0];
  const count = text.trim() ? text.trim().split(/\s+/).length : 0;
  const extra = word ? [word.word] : [];
  const sample = word ? CLASS_SAMPLES[word.word] : undefined;

  function cham() {
    if (count < 20) {
      setOk("Viết dài khoảng 20 từ trở lên nhé.");
      return;
    }
    const c = checkText(text.trim(), extra, beat?.tense);
    setMark(c);
    onDone(
      saveZangDraft(s, {
        kind: "diary",
        word: beat?.tense,
        text: text.trim(),
        score: c.score,
        spelling: c.spelling.map((x) => `${x.from}→${x.to}`),
        grammar: c.grammar.map((x) => x.vi),
      }),
    );
    setOk(c.clean ? "Bài sạch lỗi rồi — bấm «Lưu câu đã đúng» nhé." : "Còn chữ đỏ hoặc sai thì — viết lại đến khi hết đỏ nhé.");
  }

  function cat(cleanText: string) {
    const auto = scoreWriting(cleanText, 40, "diary");
    onDone(
      savePaper(saveZangDiary(s, cleanText), {
        kind: "diary",
        prompt: prompt?.title ?? "Nhật ký",
        text: cleanText,
        auto,
      }),
    );
    setOk("Đã lưu nhật ký — thầy sẽ xem được ngay!");
    setMark(null);
  }

  return (
    <Studio
      step={4}
      title="Nhật ký tiếng Anh"
      kicker={`Đợt ${lot + 1} · viết từ 20 từ trở lên`}
      swap="Đổi gợi ý khác"
      onSwap={() => {
        onDone(bumpZangLot(s, "nhat"));
        setPi(0);
        setWi(0);
        setBi(0);
        setMark(null);
      }}
      next={{ href: "/", label: "Về trang Hôm nay" }}
      rail={prompts.map((p, idx) => (
        <RailPick key={p.id} on={idx === pi} onClick={() => setPi(idx)}>
          <p className="font-serif text-base font-semibold leading-tight text-white">{p.title}</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-mute">{p.vi}</p>
        </RailPick>
      ))}
      stage={
        <div className="mx-auto max-w-2xl">
          <div className="panel space-y-5 p-6">
            {prompt && (
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime">
                  <Sparkles className="h-3.5 w-3.5" /> Gợi ý chủ đề hôm nay
                </p>
                <p className="mt-1 font-serif text-xl font-semibold text-white">{prompt.title}</p>
                <p className="mt-1 text-sm text-mute">{prompt.vi}</p>
              </div>
            )}

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">
                1. Chọn 1 từ gợi ý để lồng vào bài
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {words.map((w, idx) => (
                  <button
                    key={w.word}
                    type="button"
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium transition-all",
                      idx === wi
                        ? "border-lime bg-lime text-zinc-950 font-semibold"
                        : "border-white/10 bg-white/[0.03] text-text hover:border-white/25",
                    )}
                    onClick={() => setWi(idx)}
                  >
                    {w.word}
                  </button>
                ))}
              </div>
              {word && sample && <ExampleLine en={sample.en} vi={sample.vi} grammar={sample.g} />}
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">2. Chọn thì trọng tâm</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {beats.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium transition-all",
                      idx === bi
                        ? "border-lime bg-lime text-zinc-950 font-semibold"
                        : "border-white/10 bg-white/[0.03] text-text hover:border-white/25",
                    )}
                    onClick={() => setBi(idx)}
                  >
                    {b.tense}
                  </button>
                ))}
              </div>
              {beat && <p className="mt-2 text-xs text-mute">{beat.structureVi}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">3. Viết nhật ký</p>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    count >= 20 ? "bg-emerald-500/15 text-emerald-300" : "bg-white/[0.06] text-mute",
                  )}
                >
                  {count} / 20+ từ
                </span>
              </div>
              <textarea
                className={`field mt-2 min-h-44 leading-relaxed ${mark && !mark.clean ? "border-bad" : ""}`}
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setMark(null);
                }}
                placeholder={prompt ? `${prompt.title} — Dear diary...` : "Dear diary..."}
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn-lime" onClick={cham}>
                <CheckCircle2 className="h-4 w-4" /> Chấm bài nhật ký
              </button>
              {ok && <p className={`text-sm font-medium ${mark && !mark.clean ? "text-bad" : "text-lime"}`}>{ok}</p>}
            </div>

            {mark && <ChamCau check={mark} text={text} extra={extra} tense={beat?.tense} onClean={cat} />}
          </div>
        </div>
      }
    />
  );
}
