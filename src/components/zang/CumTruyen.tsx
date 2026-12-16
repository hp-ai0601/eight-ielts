"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { SCRIPT_SETS, beatsOf, dayNum, pickSet } from "@/lib/zang/content";
import { STORY_EXTRA } from "@/lib/zang/samples";
import { bumpZangLot, saveZangDraft, saveZangMimic, zangLot, type State } from "@/lib/store";
import { checkText, type Check } from "@/lib/zang/check";
import ChamCau from "./ChamCau";
import ExampleLine from "@/components/ExampleLine";
import Hear from "@/components/Hear";
import Studio, { Pills, RailPick } from "@/components/Studio";

export default function CumTruyen({ s, onDone }: { s: State; onDone: (next: State) => void }) {
  const n = dayNum();
  const lot = zangLot(s, "cum");
  const script = useMemo(() => pickSet(SCRIPT_SETS, n, lot), [n, lot]);
  const beats = useMemo(() => beatsOf(script.scenes), [script]);
  const [i, setI] = useState(0);
  const [pane, setPane] = useState("xem");
  const [showEn, setShowEn] = useState(false);
  const [mimic, setMimic] = useState("");
  const [ok, setOk] = useState("");
  const [mark, setMark] = useState<Check | null>(null);
  const beat = beats[i] ?? beats[0];
  const extra = beat ? STORY_EXTRA[beat.id] : undefined;
  const done = new Set(s.zang.mimics.map((m) => m.storyId));

  function select(idx: number) {
    setI(idx);
    setPane("xem");
    setShowEn(false);
    setMimic("");
    setOk("");
    setMark(null);
  }

  function cham() {
    if (!beat) return;
    const t = mimic.trim();
    if (t.split(/\s+/).length < 6) {
      setOk("Viết một câu tiếng Anh đủ dài, dùng cùng cấu trúc mẫu nhé.");
      return;
    }
    const c = checkText(t, [], beat.tense);
    setMark(c);
    onDone(
      saveZangDraft(s, {
        kind: "mimic",
        word: beat.tense,
        text: t,
        score: c.score,
        spelling: c.spelling.map((x) => `${x.from}→${x.to}`),
        grammar: c.grammar.map((x) => x.vi),
      }),
    );
    setOk(c.clean ? "Câu sạch rồi — bấm «Lưu câu đã đúng» nhé." : "Còn lỗi thì hoặc ngữ pháp — viết lại đến khi hết chữ đỏ nhé.");
  }

  function cat(cleanText: string, c: Check) {
    if (!beat) return;
    onDone(saveZangMimic(s, beat.id, cleanText));
    setOk("Đã lưu câu của cảnh này.");
    setMark(null);
    setMimic("");
    void c;
  }

  if (!beat) return null;

  return (
    <Studio
      step={2}
      title={script.title}
      kicker={`Đợt ${lot + 1} · ${beats.length} cảnh`}
      swap="Đổi kịch bản"
      onSwap={() => {
        onDone(bumpZangLot(s, "cum"));
        select(0);
      }}
      next={{ href: "/hai", label: "Sang Bước 3: Nghe hài" }}
      rail={beats.map((b, idx) => (
        <RailPick key={b.id} on={idx === i} done={done.has(b.id)} onClick={() => select(idx)}>
          <p className="text-[11px] font-semibold text-lime">Cảnh {idx + 1}</p>
          <p className="mt-0.5 font-serif text-base font-semibold leading-tight text-white">{b.title}</p>
          <p className="mt-0.5 truncate text-xs text-mute">{b.tense}</p>
        </RailPick>
      ))}
      stage={
        <div className="mx-auto max-w-2xl">
          <div className="panel p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-lime/15 px-3 py-1 text-xs font-semibold text-lime">
                Cảnh {i + 1}/{beats.length} · {beat.tense}
              </span>
              <Pills
                value={pane}
                onChange={setPane}
                items={[
                  { id: "xem", label: "1. Tình huống" },
                  { id: "mau", label: "2. Cấu trúc mẫu" },
                  { id: "viet", label: "3. Tự viết" },
                ]}
              />
            </div>

            <div className="mt-6">
              {pane === "xem" && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
                    <p className="text-xs font-medium text-mute">Tình huống tiếng Việt — thử nghĩ xem nói tiếng Anh thế nào:</p>
                    <p className="mt-2 font-serif text-2xl leading-snug text-white">{beat.vi}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn-ghost" onClick={() => setShowEn((x) => !x)}>
                      {showEn ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      {showEn ? "Ẩn đáp án tiếng Anh" : "Hiện đáp án tiếng Anh"}
                    </button>
                    {showEn && <Hear text={beat.en} rate={0.88} label="Nghe mẫu" />}
                  </div>
                  {showEn && (
                    <ExampleLine en={beat.en} vi={beat.vi} grammar={`${beat.tense} · ${beat.structure}`} />
                  )}
                  <button type="button" className="btn-lime" onClick={() => setPane("mau")}>
                    Xem cấu trúc mẫu <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {pane === "mau" && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-lime/25 bg-lime/[0.05] p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-lime">Cấu trúc cần nhớ</p>
                    <p className="mt-1 font-mono text-base font-semibold text-white">{beat.structure}</p>
                    <p className="mt-1 text-sm text-mute">{beat.structureVi}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-lime">Câu mẫu ứng dụng</p>
                      <Hear text={beat.sample} rate={0.88} label="Nghe" />
                    </div>
                    <ExampleLine en={beat.sample} vi={extra?.vi} grammar={extra?.g ?? beat.tense} />
                  </div>
                  <button type="button" className="btn-lime" onClick={() => setPane("viet")}>
                    Áp dụng viết câu của em <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {pane === "viet" && (
                <div className="space-y-4">
                  <p className="text-sm text-mute">
                    Viết câu của riêng em dùng đúng thì <span className="font-semibold text-lime">{beat.tense}</span> và cấu trúc{" "}
                    <span className="font-mono text-text">{beat.structure}</span>.
                  </p>
                  <textarea
                    className={`field min-h-32 ${mark && !mark.clean ? "border-bad" : ""}`}
                    placeholder="Viết câu tiếng Anh của em vào đây…"
                    value={mimic}
                    onChange={(e) => {
                      setMimic(e.target.value);
                      setMark(null);
                    }}
                  />
                  <div className="flex flex-wrap items-center gap-3">
                    <button type="button" className="btn-lime" onClick={cham}>
                      <CheckCircle2 className="h-4 w-4" /> Chấm câu
                    </button>
                    {ok && <p className={`text-sm font-medium ${mark && !mark.clean ? "text-bad" : "text-lime"}`}>{ok}</p>}
                  </div>
                  {mark && <ChamCau check={mark} text={mimic} tense={beat.tense} onClean={cat} />}
                </div>
              )}
            </div>
          </div>
        </div>
      }
    />
  );
}
