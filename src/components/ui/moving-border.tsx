"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function MovingBorderButton({
  children,
  className,
  containerClassName,
  borderClassName,
  duration = 3.2,
  as: Component = "button",
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  borderClassName?: string;
  duration?: number;
  as?: React.ElementType;
  [key: string]: unknown;
}) {
  return (
    <Component
      className={cn(
        "group relative inline-flex overflow-hidden rounded-xl p-[1.5px] transition-transform duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40",
        containerClassName,
      )}
      {...props}
    >
      <motion.span
        aria-hidden
        className={cn(
          "absolute inset-[-1000%] bg-[conic-gradient(from_90deg_at_50%_50%,#D4F562_0%,#34D399_25%,#18181B_50%,#22D3EE_75%,#D4F562_100%)]",
          borderClassName,
        )}
        animate={{ rotate: 360 }}
        transition={{
          repeat: Infinity,
          duration,
          ease: "linear",
        }}
      />
      <span
        className={cn(
          "relative inline-flex h-full w-full items-center justify-center gap-2 rounded-[10.5px] bg-zinc-950/95 px-5 py-2.5 text-sm font-semibold text-text backdrop-blur-xl transition-colors duration-200 group-hover:bg-zinc-900/90",
          className,
        )}
      >
        {children}
      </span>
    </Component>
  );
}
