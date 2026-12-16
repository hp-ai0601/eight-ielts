"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, CheckCircle2, RefreshCw } from "lucide-react";
import { AnimatedTabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function Pills({
  value,
  onChange,
  items,
}: {
  value: string;
  onChange: (id: string) => void;
  items: { id: string; label: string }[];
}) {
  return <AnimatedTabs value={value} onChange={onChange} items={items} />;
}

export function RailPick({
  on,
  onClick,
  children,
  done,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  done?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative w-[11.5rem] shrink-0 rounded-xl border px-3.5 py-2.5 text-left transition-all duration-200 lg:w-full",
        on
          ? "border-lime/50 bg-lime/[0.09] shadow-[0_0_24px_-10px_rgba(212,245,98,0.5)]"
          : "border-transparent bg-white/[0.02] hover:border-white/[0.08] hover:bg-white/[0.05]",
      )}
    >
      {on && (
        <span className="absolute inset-y-2.5 left-0 hidden w-[3px] rounded-r-full bg-lime lg:block" />
      )}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        {done && (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        )}
      </div>
    </button>
  );
}

export default function Studio({
  step,
  title,
  kicker,
  swap,
  onSwap,
  next,
  tabs,
  rail,
  stage,
}: {
  step?: number;
  title: string;
  kicker?: string;
  swap?: string;
  onSwap?: () => void;
  next?: { href: string; label: string };
  tabs?: ReactNode;
  rail?: ReactNode;
  stage: ReactNode;
}) {
  const crumb = step ? `Bước ${step}/4` : "Kho học liệu";

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <header className="sticky top-0 z-20 flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-b border-white/[0.08] bg-zinc-950/80 px-4 py-3.5 backdrop-blur-xl lg:px-7">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-2.5 py-0.5 text-[11px] font-semibold text-lime">
              {crumb}
            </span>
            {step && (
              <div className="flex items-center gap-1" aria-hidden>
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      n === step ? "w-5 bg-lime" : n < step ? "w-2 bg-emerald-400/70" : "w-2 bg-white/15",
                    )}
                  />
                ))}
              </div>
            )}
            {kicker && <span className="truncate text-xs text-mute">{kicker}</span>}
          </div>
          <h1 className="mt-1.5 truncate text-xl font-bold tracking-tight text-text lg:text-2xl">
            {title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {tabs}
          {swap && onSwap && (
            <button
              type="button"
              className="btn-ghost !rounded-xl !px-3 !py-1.5 text-xs"
              onClick={onSwap}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {swap}
            </button>
          )}
          {next && (
            <Link
              href={next.href}
              className="inline-flex items-center gap-1.5 rounded-xl border border-lime/30 bg-lime/10 px-3.5 py-1.5 text-xs font-semibold text-lime transition-colors hover:bg-lime hover:text-zinc-950"
            >
              <span>{next.label}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </header>

      <div className={cn("flex min-h-0 flex-1 flex-col", rail && "lg:grid lg:grid-cols-[18rem_1fr]")}>
        {rail && (
          <aside className="flex shrink-0 gap-2 overflow-x-auto border-b border-white/[0.08] bg-zinc-950/40 px-3 py-3 lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r lg:p-3">
            {rail}
          </aside>
        )}
        <section className="min-h-0 flex-1 overflow-y-auto px-4 py-6 lg:px-10 lg:py-8">
          {stage}
        </section>
      </div>
    </div>
  );
}
