"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { LEXICON } from "@/lib/lexicon";
import { checkDictation, letterMarks } from "@/lib/zang/check";
import Hear from "@/components/Hear";

export default function Dictation({ seedWords }: { seedWords?: string[] }) {
  const [seedTick, setSeedTick] = useState(0);

  const round = useMemo(() => {
    void seedTick;
    const pool = seedWords?.length ? LEXICON.filter((x) => seedWords.includes(x.word)) : LEXICON;
    if (!pool.length) return [];
    const start = Math.floor(Math.random() * pool.length);
    const out = [];
    for (let k = 0; k < pool.length && out.length < 8; k++) out.push(pool[(start + k) % pool.length]);
    return out;
  }, [seedWords, seedTick]);

  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(0);

  if (!round.length) return <p className="text-sm text-mute">Chưa có từ nào để luyện.</p>;

  if (i >= round.length) {
    return (
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-lime">Hoàn thành lượt nghe viết</p>
        <p className="font-serif text-3xl text-white">
          Viết đúng {ok}/{round.length} từ
        </p>
        <p className="text-sm text-mute">
          {ok === round.length
            ? "Tai và tay đều tốt — từ nào cũng chính xác."
            : "Từ nào chưa đúng thì bấm nghe lại vài lần, đọc to theo rồi viết lại."}
        </p>
        <button
          type="button"
          className="btn-lime"
          onClick={() => {
            setI(0);
            setOk(0);
            setTyped("");
            setChecked(false);
            setSeedTick((n) => n + 1);
          }}
        >
          <RotateCcw className="h-4 w-4" /> Làm lượt mới
        </button>
      </div>
    );
  }

  const it = round[i];
  const right = checked && checkDictation(typed, it.word);

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">
        Nghe viết · từ {i + 1}/{round.length} · đúng {ok}
      </p>
      <p className="mt-2 text-sm text-mute">Bấm nghe rồi gõ lại từ vừa nghe. Nghe chậm bao nhiêu lần cũng được.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <Hear text={it.word} label="Nghe từ" rate={0.8} />
        <Hear text={it.word} label="Nghe chậm hơn" rate={0.55} />
      </div>
      <p className="mt-3 text-sm">
        Nghĩa: <span className="font-medium text-lime">{it.vi}</span> · {it.word.length} chữ cái
      </p>
      <input
        className="field mt-3"
        value={typed}
        disabled={checked}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !checked && typed.trim()) setChecked(true);
        }}
        placeholder="Gõ từ vừa nghe…"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {!checked ? (
        <button type="button" className="btn-lime mt-3" disabled={!typed.trim()} onClick={() => setChecked(true)}>
          Kiểm tra
        </button>
      ) : (
        <>
          <p className={`mt-3 text-sm font-medium ${right ? "text-emerald-400" : "text-bad"}`}>
            {right ? "Chính xác!" : "Chưa đúng — soi từng chữ bên dưới nhé."}
          </p>
          {!right && (
            <p className="mt-2 font-mono text-lg tracking-widest">
              {letterMarks(typed, it.word).map((m, idx) => (
                <span key={idx} className={m.ok ? "text-emerald-400" : "text-bad"}>
                  {m.ch}
                </span>
              ))}
              <span className="ml-3 text-sm text-mute">đáp án: {it.word}</span>
            </p>
          )}
          <button
            type="button"
            className="btn-lime mt-3"
            onClick={() => {
              if (right) setOk((n) => n + 1);
              setChecked(false);
              setTyped("");
              setI(i + 1);
            }}
          >
            {i + 1 >= round.length ? "Xem kết quả" : "Từ tiếp"}
          </button>
        </>
      )}
    </div>
  );
}
