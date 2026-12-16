"use client";

import { motion } from "framer-motion";
import { SKILL_LABEL, overall, type Skill } from "@/lib/ielts";
import type { Bands } from "@/lib/store";

export default function BandMeter({ bands }: { bands: Bands }) {
  const o = overall(bands);
  const skills: Skill[] = ["l", "r", "w", "s"];

  return (
    <div className="panel p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-lime">
            Band ước lượng
          </p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="bg-gradient-to-r from-lime via-emerald-300 to-cyan-300 bg-clip-text text-4xl font-bold tracking-tight text-transparent">
              {o.toFixed(1)}
            </span>
            <span className="text-xs text-mute">/ mục tiêu 8.0</span>
          </div>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-mute">
          Tự động cập nhật
        </span>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3">
        {skills.map((k) => {
          const pct = Math.min(100, Math.max(0, (bands[k] / 9) * 100));
          return (
            <li
              key={k}
              className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-mute">{SKILL_LABEL[k]}</span>
                <span className="font-bold text-text">{bands[k].toFixed(1)}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-lime to-emerald-400"
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
