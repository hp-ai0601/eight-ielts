"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  completed?: boolean;
  active?: boolean;
  content: React.ReactNode;
}

export function Timeline({
  data,
  className,
}: {
  data: TimelineEntry[];
  className?: string;
}) {
  return (
    <div className={cn("relative w-full", className)}>
      {/* Continuous vertical gradient line */}
      <div className="pointer-events-none absolute bottom-4 left-[19px] top-4 w-[2px] bg-gradient-to-b from-lime/60 via-emerald-500/30 to-white/[0.06] md:left-[23px]" />

      <div className="space-y-8">
        {data.map((entry, idx) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.3) }}
            className="relative flex gap-4 md:gap-6"
          >
            {/* Node dot */}
            <div className="relative z-10 flex shrink-0 flex-col items-center pt-1">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full border-2 text-xs font-bold transition-all md:h-12 md:w-12 md:text-sm",
                  entry.completed
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-300 shadow-[0_0_20px_-4px_rgba(52,211,153,0.6)]"
                    : entry.active
                      ? "border-lime bg-lime text-zinc-950 shadow-[0_0_24px_-2px_rgba(212,245,98,0.75)]"
                      : "border-white/15 bg-zinc-950 text-mute",
                )}
              >
                {entry.completed ? "✓" : idx + 1}
              </div>
            </div>

            {/* Content card */}
            <div className="min-w-0 flex-1 pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold tracking-tight text-text md:text-lg">
                  {entry.title}
                </h3>
                {entry.badge && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                      entry.completed
                        ? "bg-emerald-500/15 text-emerald-300"
                        : entry.active
                          ? "bg-lime/15 text-lime"
                          : "bg-white/[0.06] text-mute",
                    )}
                  >
                    {entry.badge}
                  </span>
                )}
              </div>
              {entry.subtitle && (
                <p className="mt-1 text-sm text-mute">{entry.subtitle}</p>
              )}
              <div className="mt-4">{entry.content}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
