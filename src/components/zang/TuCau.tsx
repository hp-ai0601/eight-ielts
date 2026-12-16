"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { ANTONYMS, CLASS_FRAMES, CLASS_WORDS, dayNum, pick, pickMany } from "@/lib/zang/content";
import { ANTONYM_EXTRA, CLASS_SAMPLES, FRAME_VI } from "@/lib/zang/samples";
import { speak } from "@/lib/speech";
import { bumpZangLot, saveZangDraft, saveZangSentence, saveZangSpell, zangLot, type State } from "@/lib/store";
import { POS_VI, posHint } from "@/lib/pos";
import { checkText, type Check } from "@/lib/zang/check";
import ChamCau from "./ChamCau";
import ChinhTa from "./ChinhTa";
import WordPic from "@/components/WordPic";
import ExampleLine from "@/components/ExampleLine";
import Hear from "@/components/Hear";
import Studio, { Pills, RailPick } from "@/components/Studio";

const PER_LOT = 8;

export default function TuCau({ s, onDone }: { s: State; onDone: (next: State) => void }) {
  const n = dayNum();
  const lot = zangLot(s);
  const words = useMemo(() => pickMany(CLASS_WORDS, n + lot * 19, PER_LOT), [n, lot]);
  const pairs = useMemo(() => pickMany(ANTONYMS, n + lot * 13, 3), [n, lot]);
  const frame = pick(CLASS_FRAMES, n + lot);
  const [mode, setMode] = useState<"class" | "antonym">("class");
  const [pane, setPane] = useState("xem");
  const [wi, setWi] = useState(0);
  const [pi, setPi] = useState(0);
  const [text, setText] = useState("");
  const [ok, setOk] = useState("");
  const [mark, setMark] = useState<Check | null>(null);
  const [spelled, setSpelled] = useState<Record<string, boolean>>({});

  const word = words[wi] ?? words[0];
  const pair = pairs[pi] ?? pairs[0];
  const extra = mode === "class" ? (word ? [word.word] : []) : pair ? [pair.a, pair.b] : [];
  const ex = word ? CLASS_SAMPLES[word.word] : undefined;
  const pairEx = pair ? ANTONYM_EXTRA[pair.sample] : undefined;

  function resetMark() {
    setOk("");
    setMark(null);
  }

  function cham() {
    if (!word || !pair) return;
    const t = text.trim();
    if (t.split(/\s+/).length < 5) {
      setOk("Viết đủ một câu đã nhé (khoảng 5 từ trở lên).");
      return;
    }
    const missing = extra.filter((w) => !t.toLowerCase().includes(w.toLowerCase()));
    if (missing.length) {
      setOk(`Câu phải có từ này nữa: ${missing.join(" / ")}`);
      return;
    }
    const c = checkText(t, extra);
    setMark(c);
    onDone(
      saveZangDraft(s, {
        kind: "sentence",
        word: mode === "class" ? word.word : `${pair.a}/${pair.b}`,
        text: t,
        score: c.score,
        spelling: c.spelling.map((x) => `${x.from}→${x.to}`),
        grammar: c.grammar.map((x) => x.vi),
      }),
    );
    setOk(c.clean ? "Câu sạch rồi — bấm «Lưu câu đã đúng» nhé." : "Còn chữ đỏ hoặc sai thì — viết lại đến khi hết đỏ nhé.");
  }

  function cat(cleanText: string, c: Check) {
    if (!word || !pair) return;
    onDone(
      saveZangSentence(s, {
        word: mode === "class" ? word.word : `${pair.a}/${pair.b}`,
        mode,
        text: cleanText,
        score: c.score,
        rewrite: c.rewrite,
        spelling: [],
        grammar: [],
      }),
    );
    setOk("Đã lưu câu thành công!");
    setMark(null);
    setText("");
  }

  const write = (
    <div className="space-y-4">
      <div className="rounded-xl border border-lime/20 bg-lime/[0.05] px-4 py-3 text-xs text-lime">
        Đặt một câu tiếng Anh tự nhiên (từ 5 từ trở lên) có chứa:{" "}
        <span className="font-bold text-white">{extra.join(" / ")}</span>
      </div>
      <textarea
        className={`field min-h-32 ${mark && !mark.clean ? "border-bad" : ""}`}
        placeholder="Ví dụ: I really enjoy..."
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setMark(null);
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-lime" onClick={cham}>
          <CheckCircle2 className="h-4 w-4" /> Chấm câu của em
        </button>
        {ok && <p className={`text-sm font-medium ${mark && !mark.clean ? "text-bad" : "text-lime"}`}>{ok}</p>}
      </div>
      {mark && <ChamCau check={mark} text={text} extra={extra} onClean={cat} />}
    </div>
  );

  return (
    <Studio
      step={1}
      title="Từ → Câu"
      kicker={`Đợt ${lot + 1} · ${mode === "class" ? "8 từ cốt lõi" : "3 cặp trái nghĩa"}`}
      swap={mode === "class" ? "Đổi 8 từ khác" : "Đổi 3 cặp khác"}
      onSwap={() => {
        onDone(bumpZangLot(s));
        setWi(0);
        setPi(0);
        setSpelled({});
        resetMark();
      }}
      next={{ href: "/cum", label: "Sang Bước 2: Cụm truyện" }}
      tabs={
        <Pills
          value={mode}
          onChange={(id) => {
            setMode(id as "class" | "antonym");
            setPane("xem");
            resetMark();
          }}
          items={[
            { id: "class", label: "Từ lớp (8)" },
            { id: "antonym", label: "Trái nghĩa (3)" },
          ]}
        />
      }
      rail={
        mode === "class"
          ? words.map((w, i) => (
              <RailPick
                key={w.word}
                on={i === wi}
                done={!!spelled[w.word]}
                onClick={() => {
                  setWi(i);
                  setPane("xem");
                  resetMark();
                  speak(w.word);
                }}
              >
                <p className="font-serif text-base font-semibold leading-tight text-white">{w.word}</p>
                <p className="mt-0.5 truncate text-xs text-mute">
                  {w.vi} · {POS_VI[w.pos]}
                </p>
              </RailPick>
            ))
          : pairs.map((p, i) => (
              <RailPick
                key={`${p.a}-${p.b}`}
                on={i === pi}
                onClick={() => {
                  setPi(i);
                  setPane("xem");
                  resetMark();
                  speak(`${p.a}. ${p.b}`);
                }}
              >
                <p className="font-serif text-base font-semibold leading-tight text-white">
                  {p.a} <span className="text-lime">↔</span> {p.b}
                </p>
                <p className="mt-0.5 truncate text-xs text-mute">
                  {p.aVi} / {p.bVi}
                </p>
              </RailPick>
            ))
      }
      stage={
        mode === "class" && word ? (
          <div className="mx-auto max-w-2xl space-y-5">
            {/* Word Hero Card */}
            <div className="panel p-6">
              <div className="flex items-start gap-4">
                <WordPic word={word.word} vi={word.vi} pos={word.pos} size="sm" className="!h-24 !w-24 shrink-0 rounded-2xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-serif text-3xl font-semibold leading-none text-white sm:text-4xl">
                      {word.word}
                    </h2>
                    <Hear text={word.word} label="Nghe" />
                  </div>
                  <p className="mt-2 font-mono text-sm text-mute">{word.ipa}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="rounded-md bg-lime/15 px-2 py-0.5 text-xs font-semibold text-lime">
                      {POS_VI[word.pos]}
                    </span>
                    <span className="font-medium text-text">{word.vi}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t border-white/[0.08] pt-5">
                <Pills
                  value={pane}
                  onChange={setPane}
                  items={[
                    { id: "xem", label: "1. Xem & Hiểu" },
                    { id: "go", label: "2. Gõ chính tả" },
                    { id: "viet", label: "3. Đặt câu" },
                  ]}
                />
              </div>

              <div className="mt-5">
                {pane === "xem" && (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime">
                        <Sparkles className="h-3.5 w-3.5" /> Cách dùng
                      </p>
                      <p className="mt-1.5 text-sm text-mute">{posHint(word.pos)}</p>
                      <p className="mt-1.5 text-sm text-text">{FRAME_VI[frame] ?? frame}</p>
                    </div>
                    {ex && (
                      <div>
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold uppercase tracking-wider text-lime">Câu mẫu chuẩn</p>
                          <Hear text={ex.en} rate={0.88} label="Nghe câu" />
                        </div>
                        <ExampleLine en={ex.en} vi={ex.vi} grammar={ex.g} />
                      </div>
                    )}
                    <button type="button" className="btn-lime" onClick={() => setPane("go")}>
                      Bước tiếp: Gõ chính tả <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {pane === "go" && (
                  <div className="space-y-5">
                    <ChinhTa
                      key={`${lot}-${word.word}`}
                      target={word.word}
                      ipa={word.ipa}
                      onResult={(okSpell, wrote) => {
                        if (okSpell) setSpelled((x) => ({ ...x, [word.word]: true }));
                        onDone(saveZangSpell(s, { target: word.word, wrote, ok: okSpell }));
                      }}
                    />
                    <button type="button" className="btn-lime" onClick={() => setPane("viet")}>
                      Bước tiếp: Đặt câu <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                {pane === "viet" && write}
              </div>
            </div>
          </div>
        ) : pair ? (
          <div className="mx-auto max-w-2xl">
            <div className="panel p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-serif text-3xl font-semibold leading-tight text-white">
                    {pair.a} <span className="text-lime">↔</span> {pair.b}
                  </p>
                  <p className="mt-2 text-sm text-mute">{pair.hint}</p>
                </div>
                <div className="flex gap-2">
                  <Hear text={pair.a} label={pair.a} />
                  <Hear text={pair.b} label={pair.b} />
                </div>
              </div>

              <div className="mt-6 border-t border-white/[0.08] pt-5">
                <Pills
                  value={pane}
                  onChange={setPane}
                  items={[
                    { id: "xem", label: "1. Xem & Hiểu" },
                    { id: "go", label: "2. Gõ chính tả" },
                    { id: "viet", label: "3. Đặt câu" },
                  ]}
                />
              </div>

              <div className="mt-5">
                {pane === "xem" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-lime">Câu mẫu</p>
                      <Hear text={pair.sample} rate={0.88} label="Nghe câu" />
                    </div>
                    <ExampleLine en={pair.sample} vi={pairEx?.vi} grammar={pairEx?.g} />
                    <button type="button" className="btn-lime" onClick={() => setPane("go")}>
                      Bước tiếp: Gõ chính tả <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {pane === "go" && (
                  <div className="space-y-6">
                    <ChinhTa
                      key={`${lot}-${pair.a}`}
                      target={pair.a}
                      ipa={pair.aIpa}
                      onResult={(okSpell, wrote) => {
                        if (okSpell) setSpelled((x) => ({ ...x, [pair.a]: true }));
                        onDone(saveZangSpell(s, { target: pair.a, wrote, ok: okSpell }));
                      }}
                    />
                    <ChinhTa
                      key={`${lot}-${pair.b}`}
                      target={pair.b}
                      ipa={pair.bIpa}
                      onResult={(okSpell, wrote) => {
                        if (okSpell) setSpelled((x) => ({ ...x, [pair.b]: true }));
                        onDone(saveZangSpell(s, { target: pair.b, wrote, ok: okSpell }));
                      }}
                    />
                    <button type="button" className="btn-lime" onClick={() => setPane("viet")}>
                      Bước tiếp: Đặt câu <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
                {pane === "viet" && write}
              </div>
            </div>
          </div>
        ) : null
      }
    />
  );
}
