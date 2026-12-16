"use client";

import { levelOf } from "@/lib/stars";

export default function GrowTree({ stars }: { stars: number }) {
  const lv = levelOf(stars);
  const stage = lv.index; // 0..6
  const t = stage / 6; // 0..1

  const trunkH = 14 + t * 46;
  const trunkW = 2.5 + t * 3.5;
  const crownR = 6 + t * 22;
  const cx = 60;
  const groundY = 94;
  const topY = groundY - trunkH;
  const fruits = stage >= 5 ? Math.min(8, (stage - 4) * 4) : 0;

  const fruitPos = Array.from({ length: fruits }, (_, i) => {
    const a = (i / Math.max(fruits, 1)) * Math.PI * 2 + 0.6;
    return { x: cx + Math.cos(a) * crownR * 0.62, y: topY + Math.sin(a) * crownR * 0.62 };
  });

  const caption = [
    "Mới gieo mầm — mỗi ngày học là một giọt nước.",
    "Mầm đã nhú — giữ nhịp đều là cây lên nhanh.",
    "Cây con vươn cao — rễ đang đâm sâu đấy.",
    "Cành lá sum suê — vốn từ của em đang xum xuê.",
    "Cây đứng vững — gió nào cũng qua được.",
    "Bắt đầu kết trái — công sức đang chín dần.",
    "Cây sai quả — vườn này là của em trồng.",
  ][stage];

  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
      <div className="relative flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-lime/10 via-emerald-500/5 to-transparent">
        <svg viewBox="0 0 120 100" className="h-20 w-24" aria-label={`Cây tiến độ giai đoạn ${stage + 1}`}>
          <line
            x1="12"
            y1={groundY}
            x2="108"
            y2={groundY}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x={cx - trunkW / 2} y={topY} width={trunkW} height={trunkH} rx={trunkW / 2} fill="#9a6b46" />
          {stage === 0 ? (
            <circle cx={cx} cy={topY - 3} r="5" fill="#D4F562" />
          ) : (
            <>
              <circle cx={cx} cy={topY - crownR * 0.55} r={crownR * 0.72} fill="#4d7c0f" opacity="0.92" />
              <circle cx={cx - crownR * 0.45} cy={topY - crownR * 0.1} r={crownR * 0.5} fill="#84cc16" opacity="0.88" />
              <circle cx={cx + crownR * 0.45} cy={topY - crownR * 0.08} r={crownR * 0.5} fill="#a3e635" opacity="0.85" />
            </>
          )}
          {fruitPos.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="2.8" fill="#fb7185" />
          ))}
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">
          Cây tiến độ · Giai đoạn {stage + 1}/7
        </p>
        <p className="mt-1 text-xs leading-relaxed text-mute">{caption}</p>
      </div>
    </div>
  );
}
