"use client";

import { useEffect, useState } from "react";
import { ACCENTS, getAccent, setAccent, speak, type Accent } from "@/lib/speech";
import { cn } from "@/lib/utils";

export default function AccentPick({ compact = false }: { compact?: boolean }) {
  const [a, setA] = useState<Accent>("gb");
  useEffect(() => setA(getAccent()), []);

  return (
    <div className="inline-flex items-center gap-1">
      {!compact && (
        <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-mute">
          Giọng
        </span>
      )}
      <div className="inline-flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5">
        {ACCENTS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => {
              setAccent(x.id);
              setA(x.id);
              speak("Hello! How are you today?");
            }}
            className={cn(
              "rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors",
              a === x.id
                ? "bg-lime text-zinc-950 shadow-sm"
                : "text-mute hover:text-text",
            )}
          >
            {x.id === "gb" ? "Anh" : x.id === "us" ? "Mỹ" : "Úc"}
          </button>
        ))}
      </div>
    </div>
  );
}
