"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Sparkles, User as UserIcon } from "lucide-react";
import { USERS, checkPin, type User } from "@/lib/users";
import { setSession } from "@/lib/store";
import { allStudents } from "@/lib/classroom";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Spotlight } from "@/components/ui/spotlight";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const [id, setId] = useState("zang");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [err, setErr] = useState("");
  const [extra, setExtra] = useState<User[]>([]);

  useEffect(() => {
    setExtra(allStudents().map((x) => ({ id: x.id, name: x.name, pin: x.pin, role: "student" as const })));
  }, []);

  function go() {
    const u = checkPin(id, pin);
    if (!u) {
      setErr("Mã PIN chưa đúng, bạn kiểm tra và thử lại nhé.");
      return;
    }
    setSession(u.id);
    const dest = u.role === "teacher" ? "/teacher/" : "/";
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    window.location.assign(base + dest);
  }

  const users = [...USERS, ...extra];

  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-bg px-4 py-12">
      <Spotlight className="-top-40 left-0 md:-top-24 md:left-60" fill="#D4F562" />
      <BackgroundBeams className="opacity-70" />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="rounded-3xl border border-white/[0.1] bg-zinc-950/85 p-7 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-8">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-lime via-emerald-300 to-cyan-300 text-zinc-950 shadow-[0_0_24px_-4px_rgba(212,245,98,0.65)]">
              <Sparkles className="h-5 w-5 stroke-[2.3]" />
            </div>
            <div>
              <p className="text-lg font-bold leading-none text-white">
                Eight<span className="text-lime">.</span>
              </p>
              <p className="mt-1 text-xs text-mute">Gia sư IELTS Academic 8.0</p>
            </div>
          </div>

          <TextGenerateEffect
            words="Chọn hồ sơ để bắt đầu buổi học"
            className="mt-6 text-2xl font-bold leading-snug text-white"
          />
          <p className="mt-1.5 text-sm text-mute">
            Chọn tên của bạn bên dưới rồi nhập mã PIN 4 số do thầy Hiệp cấp.
          </p>

          {/* User Picker */}
          <div className="mt-6 grid gap-2.5">
            {users.map((u) => {
              const selected = id === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setId(u.id);
                    setErr("");
                  }}
                  className={cn(
                    "group relative flex items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200",
                    selected
                      ? "border-lime/60 bg-lime/[0.09] shadow-[0_0_24px_-10px_rgba(212,245,98,0.5)]"
                      : "border-white/[0.08] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold transition-colors",
                        selected ? "bg-lime text-zinc-950" : "bg-white/[0.06] text-mute group-hover:text-text",
                      )}
                    >
                      {u.name.slice(0, 1).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">{u.name}</p>
                      <p className="text-xs text-mute">
                        {u.role === "student" ? "Học viên · Lộ trình 8.0" : "Giáo viên · Theo dõi lớp học"}
                      </p>
                    </div>
                  </div>
                  {selected ? (
                    <CheckCircle2 className="h-5 w-5 text-lime" />
                  ) : (
                    <UserIcon className="h-4 w-4 text-mute/50" />
                  )}
                </button>
              );
            })}
          </div>

          {/* PIN input */}
          <div className="mt-6">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-mute">
              <KeyRound className="h-3.5 w-3.5 text-lime" />
              Mã PIN
            </label>
            <div className="relative mt-2">
              <input
                className="field pr-11 text-base tracking-[0.25em]"
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                placeholder="••••"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setErr("");
                }}
                onKeyDown={(e) => e.key === "Enter" && go()}
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? "Ẩn PIN" : "Hiện PIN"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mute hover:text-text"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {err && <p className="mt-2 text-xs font-medium text-bad">{err}</p>}
          </div>

          <div className="mt-6">
            <MovingBorderButton
              type="button"
              onClick={go}
              containerClassName="w-full"
              className="w-full py-3 text-sm"
            >
              <span>Vào không gian học</span>
              <ArrowRight className="h-4 w-4 text-lime" />
            </MovingBorderButton>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
