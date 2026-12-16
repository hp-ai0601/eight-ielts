"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface HoverItem {
  id: string;
  href: string;
  title: string;
  description: string;
  badge?: string;
  done?: boolean;
  icon?: React.ReactNode;
  accent?: string;
}

export function HoverEffect({
  items,
  className,
  layoutId = "aceternityHoverBg",
}: {
  items: HoverItem[];
  className?: string;
  layoutId?: string;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div className={cn("grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {items.map((item, idx) => (
        <Link
          key={item.id}
          href={item.href}
          className="group relative block h-full w-full p-1"
          onMouseEnter={() => setHoveredIndex(idx)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <AnimatePresence>
            {hoveredIndex === idx && (
              <motion.span
                className="absolute inset-0 block h-full w-full rounded-2xl bg-gradient-to-br from-lime/15 via-emerald-400/10 to-cyan-400/10"
                layoutId={layoutId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.18 } }}
                exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.08 } }}
              />
            )}
          </AnimatePresence>
          <div
            className={cn(
              "relative z-10 flex h-full flex-col justify-between rounded-[14px] border p-4 transition-colors duration-200",
              item.done
                ? "border-emerald-500/30 bg-emerald-950/20 group-hover:border-emerald-400/50"
                : "border-white/[0.08] bg-zinc-950/90 group-hover:border-lime/40",
            )}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl border transition-colors",
                    item.done
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      : "border-white/10 bg-white/[0.04] text-lime group-hover:border-lime/40 group-hover:bg-lime/10",
                  )}
                >
                  {item.icon}
                </div>
                {item.badge && (
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                      item.done
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-white/[0.06] text-mute group-hover:text-lime",
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <h3 className="mt-3.5 text-[15px] font-semibold tracking-tight text-text group-hover:text-white">
                {item.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-mute">{item.description}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
