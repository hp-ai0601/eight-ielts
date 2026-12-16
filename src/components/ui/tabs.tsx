"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function AnimatedTabs({
  value,
  onChange,
  items,
  className,
}: {
  value: string;
  onChange: (id: string) => void;
  items: { id: string; label: string; badge?: string | number }[];
  className?: string;
}) {
  const uid = useId();
  return (
    <div
      className={cn(
        "inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-zinc-950/90 p-1",
        className,
      )}
    >
      {items.map((item) => {
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              "relative rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm",
              active ? "text-zinc-950" : "text-mute hover:text-text",
            )}
          >
            {active && (
              <motion.span
                layoutId={`tab-pill-${uid}`}
                transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
                className="absolute inset-0 rounded-lg bg-lime shadow-[0_0_20px_-4px_rgba(212,245,98,0.6)]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.label}
              {item.badge !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[10px] font-semibold",
                    active ? "bg-zinc-950/20 text-zinc-950" : "bg-white/10 text-mute",
                  )}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
