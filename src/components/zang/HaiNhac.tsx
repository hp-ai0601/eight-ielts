"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { HAI_SETS, NHAC_SETS, dayNum, pickSet, tracksOf } from "@/lib/zang/content";
import { bumpZangLot, saveZangListen, zangLot, type State } from "@/lib/store";
import Recorder from "./Recorder";
import Hear from "@/components/Hear";
import ExampleLine from "@/components/ExampleLine";
import StoryVocab from "@/components/StoryVocab";
import PronCheck from "@/components/PronCheck";
import { glossInline } from "@/lib/gloss";
import Studio, { Pills, RailPick } from "@/components/Studio";

const STEPS = ["1. Nghĩa", "2. Nghe", "3. Đoán", "4. Đối chiếu", "5. Ghi âm"] as const;

export default function HaiNhac({ s, onDone }: { s: State; onDone: (next: State) => void }) {
  const n = dayNum();
  const lot = zangLot(s, "hai");
  const show = useMemo(() => pickSet(HAI_SETS, n, lot), [n, lot]);
  const album = useMemo(() => pickSet(NHAC_SETS, n, lot), [n, lot]);
  const [kind, setKind] = useState<"hai" | "nhac">("hai");
  const [ti, setTi] = useState(0);
  const [step, setStep] = useState(0);
  const [guess, setGuess] = useState("");
  const pack = kind === "hai" ? show : album;
  const list = useMemo(() => tracksOf(pack.tracks), [pack]);
  const track = list[ti] ?? list[0];
  const done = new Set(s.zang.listenDone);

  function pickTrack(idx: number) {
    setTi(idx);
    setStep(0);
    setGuess("");
  }

  if (!track) return null;

  return (
    <Studio
      step={3}
      title={pack.title}
      kicker={`Đợt ${lot + 1} · ${list.length} mẩu`}
      swap="Đổi tập khác"
      onSwap={() => {
        onDone(bumpZangLot(s, "hai"));
        pickTrack(0);
      }}
      next={{ href: "/nhat-ky", label: "Sang Bước 4: Nhật ký" }}
      tabs={
        <Pills
          value={kind}
          onChange={(id) => {
            setKind(id as "hai" | "nhac");
            pickTrack(0);
          }}
          items={[
            { id: "hai", label: "Hài ngắn" },
            { id: "nhac", label: "Nhạc Anh" },
          ]}
        />
      }
      rail={list.map((t, idx) => (
        <RailPick key={t.id} on={idx === ti} done={done.has(t.id)} onClick={() => pickTrack(idx)}>
          <p className="text-[11px] font-semibold text-lime">Mẩu {idx + 1}</p>
          <p className="mt-0.5 font-serif text-base font-semibold leading-tight text-white">{t.title}</p>
        </RailPick>
      ))}
      stage={
        <div className="mx-auto max-w-2xl">
          <div className="panel p-6">
            <h2 className="font-serif text-2xl font-semibold text-white sm:text-3xl">{track.title}</h2>
            <div className="mt-4">
              <Pills
                value={String(step)}
                onChange={(id) => setStep(Number(id))}
                items={STEPS.map((label, idx) => ({ id: String(idx), label }))}
              />
            </div>

            <div className="mt-6">
              {step === 0 && (
                <div className="space-y-4">
                  <p className="text-sm text-mute">Bước đầu chỉ đọc trước nghĩa tiếng Việt để nắm bối cảnh, chưa nghe vội.</p>
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 leading-8 text-text">
                    {track.vi}
                  </div>
                  <StoryVocab en={track.en} />
                  <button type="button" className="btn-lime" onClick={() => setStep(1)}>
                    Sang bước 2: Nghe không chữ <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <p className="text-sm text-mute">
                    Bây giờ nghe không nhìn chữ — cứ nghe 2–3 lần và đoán trong đầu xem người nói diễn đạt thế nào.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-lime/25 bg-lime/[0.05] p-5">
                    <Hear text={track.en} rate={0.86} label="Nghe tốc độ vừa" />
                    <Hear text={track.en} rate={0.72} label="Nghe chậm" />
                  </div>
                  <button type="button" className="btn-lime" onClick={() => setStep(2)}>
                    Sang bước 3: Ghi lại ý hiểu <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <p className="text-sm text-mute">Gõ lại những gì em nghe và hiểu được — viết tiếng Anh hoặc tiếng Việt đều được.</p>
                  <textarea
                    className="field min-h-32"
                    placeholder="Em nghe được…"
                    value={guess}
                    onChange={(e) => setGuess(e.target.value)}
                  />
                  <button type="button" className="btn-lime" disabled={!guess.trim()} onClick={() => setStep(3)}>
                    Đối chiếu đáp án <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-mute">Em đã đoán</p>
                    <p className="mt-1.5 text-sm text-text">{guess}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-lime">Bản gốc + ngữ pháp</p>
                    <Hear text={track.en} rate={0.86} label="Nghe lại" />
                  </div>
                  <ExampleLine en={track.en} vi={track.vi} grammar={track.grammar} />
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-mute">
                      Đọc lại câu — nghĩa ghi trong ngoặc
                    </p>
                    <p className="mt-1.5 text-sm leading-7 text-text/90">{glossInline(track.en)}</p>
                  </div>
                  <StoryVocab en={track.en} />
                  <button type="button" className="btn-lime" onClick={() => setStep(4)}>
                    Sang bước 5: Luyện nói & ghi âm <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-mute">Đọc nhại theo cho trôi chảy rồi ghi âm lại giọng mình.</p>
                    <Hear text={track.en} rate={0.8} label="Nghe chậm" />
                  </div>
                  <ExampleLine en={track.en} vi={track.vi} grammar={track.grammar} />
                  <PronCheck text={track.en} />
                  <Recorder />
                  <button
                    type="button"
                    className="btn-lime"
                    onClick={() => {
                      onDone(saveZangListen(s, track.id));
                      setStep(0);
                      setGuess("");
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Hoàn thành mẩu này
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      }
    />
  );
}
