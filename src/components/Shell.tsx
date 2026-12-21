"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  GraduationCap,
  Headphones,
  Home,
  Layers,
  LayoutGrid,
  LogOut,
  Map,
  Menu,
  MessageSquareQuote,
  PenLine,
  Sparkles,
  Star,
  Timer,
  X,
} from "lucide-react";
import { due, sessionId, setSession, testProgress, zangToday } from "@/lib/store";
import { useEight } from "@/lib/useEight";
import { allLessonIds } from "@/lib/content";
import { starCount } from "@/lib/stars";
import { unresolvedMistakeCount } from "@/lib/mistakes";
import AccentPick from "@/components/AccentPick";
import { cn } from "@/lib/utils";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  step?: number;
  badge?: string;
  highlightBadge?: boolean;
};

const KHO_SUBS = [
  "/kho",
  "/words",
  "/grammar",
  "/gquiz",
  "/method",
  "/homework",
  "/listen",
  "/read",
  "/write",
  "/speak",
  "/dict",
  "/irregular",
  "/idioms",
  "/songs",
];

function norm(p: string) {
  if (!p) return "/";
  return p.length > 1 ? p.replace(/\/$/, "") : p;
}

function isNavActive(href: string, path: string) {
  if (href === "/") return path === "/";
  if (href === "/path") return path === "/path" || path.startsWith("/lesson");
  if (href === "/kho") return KHO_SUBS.some((p) => path === p || path.startsWith(`${p}/`));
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

  const prog = s ? testProgress(s) : null;
  const { done, count } = s ? zangToday(s) : { done: new Set<number>(), count: 0 };
  const stars = s ? starCount(s) : 0;
  const streak = s?.profile.streak.count ?? 0;
  const dueCount = s ? due(s).length : 0;
  const mistakeCount = ready ? unresolvedMistakeCount() : 0;
  const allIds = allLessonIds();
  const doneLessons = s ? s.profile.completed.filter((x) => allIds.includes(x)).length : 0;

  const coreNav: NavItem[] = [
    { href: "/", label: "Hôm nay", icon: Home },
    { href: "/path", label: "Lộ trình 8.0", icon: Map, badge: `${doneLessons}/${allIds.length}` },
    {
      href: "/flashcards",
      label: "Flashcard 3D",
      icon: Layers,
      badge: dueCount > 0 ? `${dueCount} ôn` : undefined,
      highlightBadge: dueCount > 0,
    },
  ];

  const examNav: NavItem[] = [
    { href: "/exam", label: "Phòng thi thật", icon: Timer, badge: "Mock A/B/C" },
    {
      href: "/tests",
      label: "Ngân hàng đề",
      icon: ClipboardCheck,
      badge: prog ? `${prog.done}/${prog.total}` : undefined,
    },
    {
      href: "/mistakes",
      label: "Sổ lỗi sai",
      icon: AlertCircle,
      badge: mistakeCount > 0 ? `${mistakeCount} lỗi` : undefined,
      highlightBadge: mistakeCount > 0,
    },
  ];

  const dailyNav: NavItem[] = [
    { href: "/tu", label: "1. Từ → Câu", icon: BookOpen, step: 1 },
    { href: "/cum", label: "2. Cụm truyện", icon: MessageSquareQuote, step: 2 },
    { href: "/hai", label: "3. Nghe hài & nhạc", icon: Headphones, step: 3 },
    { href: "/nhat-ky", label: "4. Nhật ký", icon: PenLine, step: 4 },
  ];

  const libraryNav: NavItem[] = [
    { href: "/kho", label: "Kho học liệu", icon: LayoutGrid },
    { href: "/coach", label: "Gia sư AI", icon: Bot },
  ];

  if (s?.profile.userId === "hiep") {
    libraryNav.push({ href: "/teacher", label: "Lớp học (Thầy)", icon: GraduationCap });
  }

  const renderGroup = (title: string, items: NavItem[], extraRight?: React.ReactNode) => (
    <div className="mt-4 first:mt-0">
      <div className="mb-1 flex items-center justify-between px-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-mute/75">{title}</p>
        {extraRight}
      </div>
      <div className="space-y-0.5">
        {items.map((item) => {
          const active = isNavActive(item.href, path);
          const stepDone = item.step != null && done.has(item.step);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors",
                active ? "text-zinc-950" : "text-mute hover:bg-white/[0.04] hover:text-text",
              )}
            >
              {active && (
                <motion.span
                  layoutId="shell-nav-active"
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-lime shadow-[0_0_24px_-6px_rgba(212,245,98,0.65)]"
                />
              )}
              <Icon
                className={cn(
                  "relative z-10 h-4 w-4 shrink-0 transition-colors",
                  active ? "text-zinc-950" : stepDone ? "text-emerald-400" : "text-mute group-hover:text-text",
                )}
              />
              <span className="relative z-10 min-w-0 flex-1 truncate">{item.label}</span>
              {stepDone && !active && (
                <CheckCircle2 className="relative z-10 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              )}
              {item.badge && (
                <span
                  className={cn(
                    "relative z-10 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums",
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
      </div>
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-3 pt-5">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lime via-emerald-300 to-cyan-300 text-zinc-950 shadow-[0_0_24px_-4px_rgba(212,245,98,0.55)]">
            <Sparkles className="h-4 w-4 stroke-[2.4]" />
          </div>
          <div>
            <p className="text-base font-bold leading-none tracking-tight text-text">
              Eight<span className="text-lime">.</span>
            </p>
            <p className="mt-1 text-[11px] text-mute">Gia sư IELTS 8.0</p>
          </div>
        </Link>

        {ready && s && (
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-2.5 py-1.5">
              <Flame className="h-3.5 w-3.5 text-amber-400" />
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-none text-text">{streak} ngày</p>
                <p className="mt-0.5 text-[10px] text-mute">Chuỗi học</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] px-2.5 py-1.5">
              <Star className="h-3.5 w-3.5 fill-lime text-lime" />
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-none text-text">{stars} sao</p>
                <p className="mt-0.5 text-[10px] text-mute">Tích lũy</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 pb-4">
        {renderGroup("Học chính", coreNav)}
        {renderGroup("Thi thử & Đề thật", examNav)}
        {renderGroup(
          "4 bước mỗi ngày",
          dailyNav,
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-semibold",
              count === 4 ? "bg-emerald-500/20 text-emerald-300" : "bg-lime/15 text-lime",
            )}
          >
            {count}/4
          </span>,
        )}
        {renderGroup("Kho & Trợ lý", libraryNav)}
      </nav>

      <div className="border-t border-white/[0.08] bg-zinc-950/80 p-3">
        <div className="flex items-center justify-between gap-2">
          <AccentPick compact />
          <div className="flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-white/[0.02] p-0.5" title="Cỡ chữ">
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
                  "rounded-md px-1.5 py-0.5 font-medium transition-colors",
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

        {ready && s?.profile.userName && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-lime/30 to-emerald-400/20 text-xs font-bold text-lime">
                {s.profile.userName.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-text">{s.profile.userName}</p>
                <p className="text-[10px] text-mute">
                  {s.profile.userId === "hiep" ? "Giáo viên" : "Học viên IELTS"}
                </p>
              </div>
            </div>
            <button
              type="button"
              title="Đăng xuất"
              onClick={() => {
                setSession(null);
                router.push("/login");
              }}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-mute transition-colors hover:bg-white/[0.08] hover:text-bad"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const mobileTabs = [
    { href: "/", label: "Hôm nay", icon: Home },
    { href: "/path", label: "Lộ trình", icon: Map },
    { href: "/flashcards", label: "Flashcard", icon: Layers },
    { href: "/exam", label: "Thi thật", icon: Timer },
    { href: "/kho", label: "Kho", icon: LayoutGrid },
  ];

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:flex-row lg:overflow-hidden">
      <aside className="hidden shrink-0 border-r border-white/[0.08] bg-zinc-950/85 backdrop-blur-xl lg:block lg:w-[16.5rem]">
        {sidebarContent}
      </aside>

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
            <div className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs">
              <span className="flex items-center gap-1 font-medium text-amber-300">
                <Flame className="h-3.5 w-3.5" /> {streak}
              </span>
              <span className="h-3 w-px bg-white/10" />
              <span className="flex items-center gap-1 font-medium text-lime">
                <Star className="h-3 w-3 fill-lime" /> {stars}
              </span>
            </div>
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
                className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-mute hover:text-text"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto max-lg:pb-20">
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/[0.08] bg-zinc-950/90 px-2 py-1.5 backdrop-blur-xl lg:hidden">
        {mobileTabs.map((t) => {
          const active = isNavActive(t.href, path);
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10.5px] font-medium transition-colors",
                active ? "text-lime" : "text-mute",
              )}
            >
              <Icon className={cn("h-4 w-4", active && "drop-shadow-[0_0_8px_rgba(212,245,98,0.6)]")} />
              <span>{t.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
