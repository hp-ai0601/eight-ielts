"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Compass,
  Flame,
  GraduationCap,
  Home,
  Layers,
  LogOut,
  Map,
  Menu,
  Settings2,
  Sparkles,
  Timer,
  X,
} from "lucide-react";
import { due, sessionId, setSession } from "@/lib/store";
import { useEight } from "@/lib/useEight";
import { allLessonIds } from "@/lib/content";
import { unresolvedMistakeCount } from "@/lib/mistakes";
import AccentPick from "@/components/AccentPick";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  highlightBadge?: boolean;
};

const EXAM_ROUTES = ["/exam", "/tests", "/mistakes", "/method", "/homework"];
const MORE_ROUTES = [
  "/kho",
  "/tu",
  "/cum",
  "/hai",
  "/nhat-ky",
  "/words",
  "/grammar",
  "/gquiz",
  "/dict",
  "/irregular",
  "/idioms",
  "/songs",
  "/coach",
  "/listen",
  "/read",
  "/write",
  "/speak",
];

function norm(p: string) {
  if (!p) return "/";
  return p.length > 1 ? p.replace(/\/$/, "") : p;
}

function isNavActive(href: string, path: string) {
  if (href === "/") return path === "/";
  if (href === "/path") return path === "/path" || path.startsWith("/lesson");
  if (href === "/exam") return EXAM_ROUTES.some((p) => path === p || path.startsWith(`${p}/`));
  if (href === "/kho") return MORE_ROUTES.some((p) => path === p || path.startsWith(`${p}/`));
  return path === href || path.startsWith(`${href}/`);
}

type FontSize = "s" | "m" | "l";
const FONT_PX: Record<FontSize, string> = { s: "14px", m: "16px", l: "18px" };

function applyFont(f: FontSize) {
  if (typeof document === "undefined") return;
  document.documentElement.style.fontSize = FONT_PX[f];
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = norm(usePathname() || "/");
  const router = useRouter();
  const { s, ready } = useEight();
  const [font, setFont] = useState<FontSize>("m");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);

  useEffect(() => {
    const f = (localStorage.getItem("eight.fontsize") as FontSize) || "m";
    setFont(f);
    applyFont(f);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  useEffect(() => {
    if (path === "/login") return;
    if (typeof window !== "undefined" && !sessionId()) router.replace("/login");
  }, [path, router]);

  if (path === "/login") {
    return <div className="min-h-dvh w-full bg-bg">{children}</div>;
  }

  const streak = s?.profile.streak.count ?? 0;
  const dueCount = s ? due(s).length : 0;
  const mistakeCount = ready ? unresolvedMistakeCount() : 0;
  const allIds = allLessonIds();
  const doneLessons = s ? s.profile.completed.filter((x) => allIds.includes(x)).length : 0;

  const navItems: NavItem[] = [
    {
      href: "/",
      label: "Hôm nay",
      sub: "Việc cần làm ngay",
      icon: Home,
    },
    {
      href: "/path",
      label: "Lộ trình 8.0",
      sub: `${doneLessons}/${allIds.length} bài học`,
      icon: Map,
      badge: `${doneLessons}/${allIds.length}`,
    },
    {
      href: "/flashcards",
      label: "Flashcard 3D",
      sub: dueCount > 0 ? `${dueCount} thẻ đến hạn` : "Ôn thẻ SRS",
      icon: Layers,
      badge: dueCount > 0 ? `${dueCount}` : undefined,
      highlightBadge: dueCount > 0,
    },
    {
      href: "/exam",
      label: "Luyện thi",
      sub: "Mock A/B/C · Đề · Lỗi sai",
      icon: Timer,
      badge: mistakeCount > 0 ? `${mistakeCount} lỗi` : undefined,
      highlightBadge: mistakeCount > 0,
    },
    {
      href: "/kho",
      label: "Mở rộng",
      sub: "4 bước · Từ · Ngữ pháp · AI",
      icon: Compass,
    },
  ];

  if (s?.profile.userId === "hiep") {
    navItems.push({
      href: "/teacher",
      label: "Lớp học",
      sub: "Theo dõi học viên",
      icon: GraduationCap,
    });
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand */}
        <div className="px-5 pb-6 pt-6">
          <Link href="/" className="group flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lime via-emerald-300 to-cyan-300 text-zinc-950 shadow-[0_0_24px_-4px_rgba(212,245,98,0.55)]">
              <Sparkles className="h-4 w-4 stroke-[2.4]" />
            </div>
            <div>
              <p className="text-base font-bold leading-none tracking-tight text-white">
                Eight<span className="text-lime">.</span>
              </p>
              <p className="mt-1 text-[11px] text-mute">IELTS 0 → 8.0</p>
            </div>
          </Link>
        </div>

        {/* 5 Clean Top-level Destinations */}
        <nav className="space-y-1.5 px-3">
          {navItems.map((item) => {
            const active = isNavActive(item.href, path);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 transition-colors",
                  active ? "text-zinc-950" : "text-mute hover:bg-white/[0.04] hover:text-text",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="shell-nav-active"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-lime shadow-[0_0_28px_-6px_rgba(212,245,98,0.65)]"
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 h-[18px] w-[18px] shrink-0 transition-colors",
                    active ? "text-zinc-950" : "text-mute group-hover:text-text",
                  )}
                />
                <div className="relative z-10 min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold leading-tight">{item.label}</p>
                  <p
                    className={cn(
                      "mt-0.5 truncate text-[11px]",
                      active ? "text-zinc-950/70" : "text-mute/75",
                    )}
                  >
                    {item.sub}
                  </p>
                </div>
                {item.badge && (
                  <span
                    className={cn(
                      "relative z-10 shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular-nums",
                      active
                        ? "bg-zinc-950/15 text-zinc-950"
                        : item.highlightBadge
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-white/[0.06] text-mute",
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Minimal Bottom User + Collapsible Settings */}
      <div className="border-t border-white/[0.07] p-3">
        <AnimatePresence>
          {showPrefs && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mb-2.5 space-y-2.5 rounded-2xl border border-white/[0.08] bg-zinc-900/90 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-mute">Giọng đọc</span>
                <AccentPick compact />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-mute">Cỡ chữ</span>
                <div className="flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5">
                  {(["s", "m", "l"] as FontSize[]).map((f, idx) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => {
                        setFont(f);
                        applyFont(f);
                        localStorage.setItem("eight.fontsize", f);
                      }}
                      className={cn(
                        "rounded-md px-2 py-0.5 font-medium transition-colors",
                        font === f ? "bg-lime text-zinc-950" : "text-mute hover:text-text",
                      )}
                      style={{ fontSize: [10, 12, 14][idx] }}
                      aria-label={["Cỡ chữ nhỏ", "Cỡ chữ vừa", "Cỡ chữ lớn"][idx]}
                    >
                      A
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {ready && s?.profile.userName && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-lime/30 to-emerald-400/20 text-xs font-bold text-lime">
                {s.profile.userName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{s.profile.userName}</p>
                <p className="flex items-center gap-1 text-[10.5px] text-mute">
                  <Flame className="h-3 w-3 text-amber-400" /> {streak} ngày chuỗi
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="Cài đặt giọng đọc & cỡ chữ"
                onClick={() => setShowPrefs((v) => !v)}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                  showPrefs ? "bg-lime/15 text-lime" : "text-mute hover:bg-white/[0.08] hover:text-text",
                )}
              >
                <Settings2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Đăng xuất"
                onClick={() => {
                  setSession(null);
                  router.push("/login");
                }}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-mute transition-colors hover:bg-white/[0.08] hover:text-bad"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:flex-row lg:overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden shrink-0 border-r border-white/[0.08] bg-zinc-950/85 backdrop-blur-xl lg:block lg:w-[16.5rem]">
        {sidebarContent}
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-zinc-950/85 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-lime to-emerald-300 text-zinc-950">
            <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
          </div>
          <span className="text-base font-bold tracking-tight">
            Eight<span className="text-lime">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {ready && s && (
            <span className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs font-medium text-amber-300">
              <Flame className="h-3.5 w-3.5" /> {streak} ngày
            </span>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Mở menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-text"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-[17.5rem] border-r border-white/10 bg-zinc-950 shadow-2xl lg:hidden"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Đóng menu"
                className="absolute right-3 top-5 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-mute hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto max-lg:pb-20">
        {children}
      </main>

      {/* Mobile 5-Tab Bottom Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/[0.08] bg-zinc-950/90 px-2 py-1.5 backdrop-blur-xl lg:hidden">
        {navItems.slice(0, 5).map((t) => {
          const active = isNavActive(t.href, path);
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10.5px] font-medium transition-colors",
                active ? "text-lime" : "text-mute",
              )}
            >
              <Icon className={cn("h-4 w-4", active && "drop-shadow-[0_0_8px_rgba(212,245,98,0.6)]")} />
              <span>{t.label.replace(" 8.0", "").replace(" 3D", "")}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
