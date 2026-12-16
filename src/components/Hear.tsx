"use client";

import { Volume2 } from "lucide-react";
import { speak } from "@/lib/speech";
import { cn } from "@/lib/utils";

export default function Hear({
  text,
  rate = 0.9,
  label,
  className = "",
}: {
  text: string;
  rate?: number;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] text-text transition-all hover:border-lime/50 hover:bg-lime/10 hover:text-lime active:scale-95",
        label ? "px-3 text-xs font-medium" : "w-9",
        className,
      )}
      aria-label={`Nghe ${text}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        speak(text, rate);
      }}
    >
      <Volume2 className="h-4 w-4" />
      {label}
    </button>
  );
}
