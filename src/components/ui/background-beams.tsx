"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const BEAM_PATHS = [
  "M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875",
  "M-320 -230C-320 -230 -240 190 220 315C680 440 760 855 760 855",
  "M-250 -275C-250 -275 -165 160 295 290C755 420 840 830 840 830",
  "M-170 -310C-170 -310 -80 120 375 260C830 400 920 810 920 810",
  "M-90 -350C-90 -350 10 90 460 230C910 370 1010 790 1010 790",
  "M-10 -390C-10 -390 95 60 550 200C1005 340 1110 760 1110 760",
];

export function BackgroundBeams({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden [mask-repeat:no-repeat]",
        className,
      )}
    >
      <svg
        className="h-full w-full opacity-60"
        viewBox="0 0 696 316"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        {BEAM_PATHS.map((d, i) => (
          <path key={`static-${i}`} d={d} stroke="rgba(255,255,255,0.06)" strokeWidth="0.6" />
        ))}
        {BEAM_PATHS.map((d, i) => (
          <motion.path
            key={`beam-${i}`}
            d={d}
            stroke={`url(#beam-grad-${i})`}
            strokeWidth="1.2"
            strokeLinecap="round"
            initial={{ pathLength: 0.25, pathOffset: 0, opacity: 0 }}
            animate={{
              pathOffset: [0, 1],
              opacity: [0, 0.85, 0],
            }}
            transition={{
              duration: 5 + i * 1.1,
              repeat: Infinity,
              ease: "linear",
              delay: i * 0.9,
            }}
          />
        ))}
        <defs>
          {BEAM_PATHS.map((_, i) => (
            <linearGradient key={i} id={`beam-grad-${i}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4F562" stopOpacity="0" />
              <stop offset="45%" stopColor="#D4F562" stopOpacity="0.9" />
              <stop offset="75%" stopColor="#34D399" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
      </svg>
    </div>
  );
}

export function DotBackground({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative w-full bg-bg", className)}>
      <div className="pointer-events-none absolute inset-0 bg-dot-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_80%)]" />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
