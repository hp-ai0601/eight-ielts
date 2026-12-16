"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function BentoGrid({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-12", className)}>
      {children}
    </div>
  );
}

export function BentoGridItem({
  className,
  title,
  description,
  header,
  icon,
  children,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "group/bento flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-zinc-950/75 p-5 backdrop-blur-md transition-all duration-200 hover:border-white/[0.16] hover:bg-zinc-950/90",
        className,
      )}
    >
      {header}
      {(icon || title || description) && (
        <div className="transition-transform duration-200">
          <div className="flex items-center gap-2">
            {icon}
            {title && <div className="text-sm font-semibold text-text">{title}</div>}
          </div>
          {description && <div className="mt-1 text-xs text-mute">{description}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
