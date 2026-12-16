"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { LEXICON } from "@/lib/lexicon";
import { checkDictation } from "@/lib/zang/check";
import Hear from "@/components/Hear";

function blankOf(sentence: string, word: string): string | null {
  const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
  if (!re.test(sentence)) return null;
  return sentence.replace(re, "_____");
}

export default function FillBlank({ seedWords }: { seedWords?: string[] }) {
  const [seedTick, setSeedTick] = useState(0);

  const round = useMemo(() => {
    void seedTick;
    const pool = seedWords?.length
      ? LEXICON.filter((x) => seedWords.includes(x.word))
      : LEXICON.filter((x) => x.example);
    const usable = pool.filter((x) => blankOf(x.example, x.word));
    if (!usable.length) return [];
    const start = Math.floor(Math.random() * usable.length);
    const out = [];
    for (let k = 0; k < usable.length && out.length < 8; k++) {
      out.push(usable[(start + k) % usable.length]);
    }
    return out;
  }, [seedWords, seedTick]);

  const [i, setI] = useState(0);
  const [typed, setTyped] = useState("");
  const [checked, setChecked] = useState(false);
  const [ok, setOk] = useState(0);

  if (!round.length) return <p className="text-sm text-mute">Chưa có câu nào để luyện.</p>;

  if (i >= round.length) {
    return (
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-lime">Hoàn thành lượt điền từ</p>
        <p className="font-serif text-3xl text-white">
          Điền đúng {ok}/{round.length} từ
        </p>
        <p className="text-sm text-mute">
          {ok === round.length
            ? "Xuất sắc — từ nào cũng nhớ mặt chữ."
            : "Mấy từ chưa đúng lát lướt lại danh sách từ là nhớ thôi."}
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
  const blank = blankOf(it.example, it.word) ?? it.example;
  const right = checked && checkDictation(typed, it.word);

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">
        Điền từ · câu {i + 1}/{round.length} · đúng {ok}
      </p>
      <p className="mt-3 font-serif text-lg leading-8 text-white">{blank}</p>
      <p className="mt-1 text-sm text-mute">
        Nghĩa của từ cần điền: <span className="text-text">{it.vi}</span>{" "}
        <span className="text-lime">
          ({it.pos === "n" ? "danh từ" : it.pos === "v" ? "động từ" : it.pos === "adj" ? "tính từ" : "từ"})
        </span>
      </p>
      <div className="mt-4 flex gap-2">
        <input
          className="field"
          value={typed}
          disabled={checked}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !checked && typed.trim()) setChecked(true);
          }}
          placeholder="Gõ từ tiếng Anh…"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <Hear text={it.word} />
      </div>
      {!checked ? (
        <button type="button" className="btn-lime mt-3" disabled={!typed.trim()} onClick={() => setChecked(true)}>
          Kiểm tra
        </button>
      ) : (
        <>
          <p className={`mt-3 text-sm font-medium ${right ? "text-emerald-400" : "text-bad"}`}>
            {right ? "Chính xác!" : `Chưa đúng — đáp án là “${it.word}”.`}
          </p>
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
            {i + 1 >= round.length ? "Xem kết quả" : "Câu tiếp"}
          </button>
        </>
      )}
    </div>
  );
}
