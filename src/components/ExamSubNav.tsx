"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, ClipboardCheck, Timer } from "lucide-react";
import { unresolvedMistakeCount } from "@/lib/mistakes";
import { cn } from "@/lib/utils";

export default function ExamSubNav() {
  const path = (usePathname() || "/exam").replace(/\/$/, "");
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    const sync = () => setMistakes(unresolvedMistakeCount());
    sync();
    window.addEventListener("eight", sync);
    return () => window.removeEventListener("eight", sync);
  }, []);

  const links = [
    { href: "/exam", label: "Đề thi thật (Mock A/B/C)", icon: Timer },
    { href: "/tests", label: "Ngân hàng 101 chủ đề", icon: ClipboardCheck },
    { href: "/mistakes", label: "Sổ lỗi sai", icon: AlertCircle, badge: mistakes > 0 ? mistakes : undefined },
  ];

  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-zinc-950/90 p-1">
      {links.map((l) => {
        const active = path === l.href;
        const Icon = l.icon;
        return (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
              active ? "bg-lime text-zinc-950" : "text-mute hover:text-text",
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{l.label}</span>
            {l.badge !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                  active ? "bg-zinc-950/15 text-zinc-950" : "bg-bad/20 text-red-300",
                )}
              >
                {l.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
