"use client";

import { glossVi, grammarOf } from "@/lib/example";

export default function ExampleLine({
  en,
  vi,
  grammar,
}: {
  en: string;
  vi?: string;
  grammar?: string;
}) {
  const trans = (vi && vi.trim()) || glossVi(en);
  const g = (grammar && grammar.trim()) || grammarOf(en);
  return (
    <div className="mt-2.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
      <p className="font-serif text-[16px] leading-relaxed text-text">{en}</p>
      {trans && <p className="mt-1 text-sm text-mute">{trans}</p>}
      {g && (
        <span className="mt-2 inline-block rounded-md bg-lime/10 px-2 py-0.5 text-[11px] font-medium text-lime">
          {g}
        </span>
      )}
    </div>
  );
}
