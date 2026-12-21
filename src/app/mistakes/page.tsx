"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  clearResolvedMistakes,
  loadMistakes,
  removeMistake,
  resolveMistake,
  type MistakeItem,
} from "@/lib/mistakes";
import { CardSpotlight } from "@/components/ui/spotlight";
import ExamSubNav from "@/components/ExamSubNav";
import { MovingBorderButton } from "@/components/ui/moving-border";
import { AnimatedTabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export default function MistakesPage() {
  const [list, setList] = useState<MistakeItem[]>([]);
  const [tab, setTab] = useState<"open" | "resolved" | "all">("open");
  const [drill, setDrill] = useState<MistakeItem[] | null>(null);
  const [di, setDi] = useState(0);
  const [pick, setPick] = useState("");
  const [checked, setChecked] = useState(false);
  const [fixedInSession, setFixedInSession] = useState(0);

  useEffect(() => {
    const sync = () => setList(loadMistakes());
    sync();
    window.addEventListener("eight", sync);
    return () => window.removeEventListener("eight", sync);
  }, []);

  const openList = useMemo(() => list.filter((m) => !m.resolved), [list]);
  const resolvedList = useMemo(() => list.filter((m) => m.resolved), [list]);
  const visible = tab === "open" ? openList : tab === "resolved" ? resolvedList : list;
  const pct = list.length ? Math.round((resolvedList.length / list.length) * 100) : 100;

  function startDrill(items: MistakeItem[]) {
    if (!items.length) return;
    setDrill(items);
    setDi(0);
    setPick("");
    setChecked(false);
    setFixedInSession(0);
  }

  const current = drill ? drill[di] : null;
  const isRight =
    current && checked
      ? pick.trim().toLowerCase() === current.correctAnswer.trim().toLowerCase()
      : false;

  function submitDrillAnswer(val: string) {
    if (!current || checked) return;
    setPick(val);
    setChecked(true);
    if (val.trim().toLowerCase() === current.correctAnswer.trim().toLowerCase()) {
      setList(resolveMistake(current.id, true));
      setFixedInSession((n) => n + 1);
    }
  }

  function nextDrill() {
    if (!drill) return;
    if (di + 1 >= drill.length) {
      setDi(drill.length);
    } else {
      setDi((x) => x + 1);
      setPick("");
      setChecked(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
      <div className="mb-5">
        <ExamSubNav />
      </div>

      {/* Header Spotlight */}
      <CardSpotlight className="p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-bad/35 bg-bad/10 px-3 py-1 text-xs font-semibold text-red-300">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Sổ lỗi sai tự động · Error Notebook</span>
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Mọi câu làm sai đều được gom tự động tại đây.
            </h1>
            <p className="mt-1 text-sm text-mute">
              Chữa lại lỗi sai trước ngày thi giúp tăng band nhanh nhất. Làm đúng lại câu nào, hệ thống tự đánh dấu <strong className="text-emerald-300">Đã khắc phục</strong>!
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
              <span className="rounded-xl border border-bad/30 bg-bad/10 px-3 py-1.5 font-semibold text-red-200">
                Cần ôn lại: {openList.length} câu
              </span>
              <span className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-300">
                Đã khắc phục: {resolvedList.length} câu ({pct}%)
              </span>
            </div>
          </div>

          {openList.length > 0 && !drill && (
            <MovingBorderButton type="button" onClick={() => startDrill(openList)} className="shrink-0 px-6 py-3">
              <RotateCcw className="h-4 w-4 text-lime" />
              <span>Làm lại {openList.length} câu sai ngay</span>
              <ArrowRight className="h-4 w-4 text-lime" />
            </MovingBorderButton>
          )}
        </div>
      </CardSpotlight>

      {/* ACTIVE RETAKE DRILL MODE */}
      <AnimatePresence mode="wait">
        {drill && (
          <motion.div
            key="drill-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="mt-6"
          >
            {current ? (
              <div className="panel border-lime/35 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-lime/15 px-3 py-1 font-semibold text-lime">
                    Chế độ sửa lỗi · Câu {di + 1}/{drill.length}
                  </span>
                  <span className="text-mute">Nguồn: {current.source}</span>
                  <button type="button" className="btn-ghost !py-1 text-xs" onClick={() => setDrill(null)}>
                    Thoát chế độ sửa lỗi
                  </button>
                </div>

                <h2 className="mt-4 font-serif text-xl font-semibold leading-relaxed text-white sm:text-2xl">
                  {current.prompt}
                </h2>
                <p className="mt-1 text-xs text-red-300/80">
                  Lần trước em đã chọn: <span className="line-through">{current.yourAnswer}</span> (sai {current.wrongCount} lần)
                </p>

                {current.options && current.options.length > 0 ? (
                  <div className="mt-4 grid gap-2.5">
                    {current.options.map((op, idx) => {
                      const right = checked && op.trim().toLowerCase() === current.correctAnswer.trim().toLowerCase();
                      const wrongPick = checked && pick === op && !right;
                      return (
                        <button
                          key={op}
                          type="button"
                          disabled={checked}
                          onClick={() => submitDrillAnswer(op)}
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all",
                            right
                              ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-100"
                              : wrongPick
                                ? "border-bad/60 bg-bad/15 text-red-200"
                                : "border-white/10 bg-white/[0.02] text-text hover:border-lime/50 hover:bg-white/[0.05]",
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.07] text-xs font-bold text-mute">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span>{op}</span>
                          </span>
                          {right && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                          {wrongPick && <XCircle className="h-4 w-4 text-bad" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <input
                      className="field"
                      placeholder="Gõ đáp án đúng…"
                      value={pick}
                      disabled={checked}
                      onChange={(e) => setPick(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !checked && pick.trim()) submitDrillAnswer(pick);
                      }}
                    />
                    {!checked && (
                      <button
                        type="button"
                        className="btn-lime"
                        disabled={!pick.trim()}
                        onClick={() => submitDrillAnswer(pick)}
                      >
                        Kiểm tra đáp án
                      </button>
                    )}
                  </div>
                )}

                {checked && (
                  <div
                    className={cn(
                      "mt-4 rounded-xl border p-4 text-sm",
                      isRight ? "border-emerald-500/35 bg-emerald-500/10" : "border-bad/35 bg-bad/10",
                    )}
                  >
                    <p className={cn("font-semibold", isRight ? "text-emerald-300" : "text-red-300")}>
                      {isRight
                        ? "Tuyệt vời! Em đã khắc phục được lỗi này ✓"
                        : `Vẫn chưa đúng — đáp án là: ${current.correctAnswer}`}
                    </p>
                    {current.why && <p className="mt-1 text-xs leading-relaxed text-text/85">{current.why}</p>}
                    <button type="button" className="btn-lime mt-4" onClick={nextDrill}>
                      {di + 1 >= drill.length ? "Xem kết quả phiên sửa lỗi" : "Câu tiếp theo"}{" "}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="panel border-emerald-500/35 p-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                  <Trophy className="h-7 w-7" />
                </div>
                <h2 className="mt-4 font-serif text-2xl font-semibold text-white">
                  Xong phiên sửa lỗi! Đã khắc phục {fixedInSession}/{drill.length} câu
                </h2>
                <p className="mt-1.5 text-sm text-mute">
                  Những câu đã làm đúng đã chuyển sang mục «Đã khắc phục».
                </p>
                <button type="button" className="btn-lime mt-5" onClick={() => setDrill(null)}>
                  Quay lại danh sách Sổ lỗi sai
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* FILTER TABS & LIST */}
      {!drill && (
        <div className="mt-7 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <AnimatedTabs
              value={tab}
              onChange={(v) => setTab(v as "open" | "resolved" | "all")}
              items={[
                { id: "open", label: "Cần ôn lại", badge: openList.length },
                { id: "resolved", label: "Đã khắc phục", badge: resolvedList.length },
                { id: "all", label: "Tất cả", badge: list.length },
              ]}
            />
            {resolvedList.length > 0 && (
              <button
                type="button"
                className="btn-ghost !py-1.5 text-xs text-mute hover:text-bad"
                onClick={() => setList(clearResolvedMistakes())}
              >
                <Trash2 className="h-3.5 w-3.5" /> Dọn các câu đã khắc phục
              </button>
            )}
          </div>

          {visible.length === 0 ? (
            <div className="panel mt-5 p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lime/15 text-lime">
                <BookOpenCheck className="h-6 w-6" />
              </div>
              <p className="mt-3 text-base font-semibold text-white">
                {tab === "open" ? "Hiện chưa có câu sai nào cần ôn!" : "Chưa có mục nào trong danh sách này."}
              </p>
              <p className="mt-1 text-sm text-mute">
                Khi em làm bài ở Lộ trình, Quiz ngữ pháp hoặc Đề thi thử Mock, bất kỳ câu nào làm sai sẽ tự động được lưu về đây.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                <Link href="/exam" className="btn-lime text-xs">
                  <Sparkles className="h-3.5 w-3.5" /> Thử sức Phòng thi thật
                </Link>
                <Link href="/gquiz" className="btn-ghost text-xs">
                  Làm Quiz ngữ pháp
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {visible.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "panel p-5 transition-colors",
                    m.resolved ? "border-emerald-500/20 bg-emerald-950/10" : "border-white/[0.08]",
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-md bg-white/[0.06] px-2 py-0.5 font-semibold text-lime">
                          {m.source}
                        </span>
                        <span className="text-mute">Sai {m.wrongCount} lần</span>
                        {m.resolved && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Đã khắc phục
                          </span>
                        )}
                      </div>
                      <p className="mt-2 font-medium leading-relaxed text-white">{m.prompt}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                        <span className="text-red-300">
                          Em chọn: <span className="line-through">{m.yourAnswer}</span>
                        </span>
                        <span className="font-semibold text-emerald-300">Đáp án đúng: {m.correctAnswer}</span>
                      </div>
                      {m.why && <p className="mt-2 text-xs leading-relaxed text-mute">{m.why}</p>}
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {!m.resolved ? (
                        <>
                          <button
                            type="button"
                            className="btn-lime !px-3 !py-1.5 text-xs"
                            onClick={() => startDrill([m])}
                          >
                            Làm lại
                          </button>
                          <button
                            type="button"
                            className="btn-ghost !px-3 !py-1.5 text-xs"
                            onClick={() => setList(resolveMistake(m.id, true))}
                          >
                            Đã hiểu
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="btn-ghost !px-3 !py-1.5 text-xs"
                          onClick={() => setList(resolveMistake(m.id, false))}
                        >
                          Ôn lại
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Xóa"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-mute hover:border-bad/40 hover:text-bad"
                        onClick={() => setList(removeMistake(m.id))}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
