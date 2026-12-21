"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  ListChecks,
  Mic,
  PenTool,
  Search,
  Sparkles,
  Trophy,
} from "lucide-react";
import { KIND_LABEL, TESTS, TOPICS_ALL, mockTests, type TestKind } from "@/lib/bank";
import { useEight } from "@/lib/useEight";
import { testProgress } from "@/lib/store";
import Studio, { Pills, RailPick } from "@/components/Studio";
import ExamSubNav from "@/components/ExamSubNav";
import { CardSpotlight } from "@/components/ui/spotlight";
import { cn } from "@/lib/utils";

type KindFilter = "all" | "listen" | "read" | "write" | "speak" | "vocab";

function matchKind(kind: TestKind, f: KindFilter) {
  if (f === "all") return true;
  if (f === "listen") return kind === "listen" || kind === "mock-l";
  if (f === "read") return kind === "read" || kind === "tfng" || kind === "mock-r";
  if (f === "write") return kind === "write" || kind === "mock-w";
  if (f === "speak") return kind === "speak" || kind === "mock-s";
  return kind === "vocab" || kind === "collocation" || kind === "grammar" || kind === "mixed" || kind === "homework";
}

function kindIcon(kind: TestKind) {
  if (kind === "listen" || kind === "mock-l") return Headphones;
  if (kind === "read" || kind === "tfng" || kind === "mock-r") return BookOpen;
  if (kind === "write" || kind === "mock-w") return PenTool;
  if (kind === "speak" || kind === "mock-s") return Mic;
  return FileText;
}

export default function TestsPage() {
  const { s, ready } = useEight();
  const [topic, setTopic] = useState("mock");
  const [filter, setFilter] = useState("");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");

  const mocks = useMemo(() => mockTests(), []);

  const visibleTopics = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return TOPICS_ALL;
    return TOPICS_ALL.filter((t) => t.vi.toLowerCase().includes(q) || t.name.toLowerCase().includes(q));
  }, [filter]);

  const rawItems = useMemo(
    () => (topic === "mock" ? mocks : TESTS.filter((t) => t.topicId === topic)),
    [topic, mocks],
  );

  const items = useMemo(
    () => rawItems.filter((t) => matchKind(t.kind, kindFilter)),
    [rawItems, kindFilter],
  );

  if (!ready || !s) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-sm text-mute">
        Đang tải ngân hàng đề thi IELTS…
      </div>
    );
  }

  const prog = testProgress(s);
  const meta = TOPICS_ALL.find((t) => t.id === topic);

  return (
    <Studio
      title={topic === "mock" ? "Ngân hàng đề thi" : meta?.vi ?? "Ngân hàng đề"}
      kicker={`Đã hoàn thành ${prog.done}/${prog.total} đề`}
      tabs={<ExamSubNav />}
      rail={
        <>
          <div className="mb-1 hidden lg:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mute" />
              <input
                className="field !py-1.5 !pl-8 text-xs"
                placeholder="Tìm trong 101 chủ đề…"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
          </div>

          <RailPick
            on={topic === "mock"}
            onClick={() => {
              setTopic("mock");
              setKindFilter("all");
            }}
          >
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-lime">
              <Trophy className="h-3.5 w-3.5" />
              <span>ĐỀ THI THẬT (MOCK)</span>
            </div>
            <p className="mt-0.5 font-serif text-base font-semibold leading-tight text-white">
              Mock Academic A, B & C
            </p>
            <p className="mt-0.5 text-[11px] text-mute">{mocks.length} bài thi đủ 4 kỹ năng</p>
          </RailPick>

          {visibleTopics.map((t) => {
            const list = TESTS.filter((x) => x.topicId === t.id);
            const done = list.filter((x) => s.testsDone.includes(x.id)).length;
            return (
              <RailPick
                key={t.id}
                on={topic === t.id}
                done={done === list.length && list.length > 0}
                onClick={() => {
                  setTopic(t.id);
                  setKindFilter("all");
                }}
              >
                <p className="font-serif text-sm font-semibold leading-tight text-text">{t.vi}</p>
                <p className="mt-0.5 text-[11px] text-mute">
                  {done}/{list.length} bài xong
                </p>
              </RailPick>
            );
          })}
        </>
      }
      stage={
        <div className="mx-auto max-w-4xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Pills
              value={kindFilter}
              onChange={(id) => setKindFilter(id as KindFilter)}
              items={[
                { id: "all", label: "Tất cả" },
                { id: "listen", label: "Listening" },
                { id: "read", label: "Reading" },
                { id: "write", label: "Writing" },
                { id: "speak", label: "Speaking" },
              ]}
            />
          </div>

          {topic === "mock" && (
            <CardSpotlight className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 text-[11px] font-semibold text-lime">
                    <Sparkles className="h-3.5 w-3.5" /> Giao diện phòng thi IELTS trên máy tính
                  </span>
                  <h2 className="mt-2 font-serif text-xl font-semibold text-white">
                    3 bộ đề Mock Academic (A, B, C) — đủ 4 kỹ năng có bấm giờ
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-mute">
                    Bài đọc Reading hiển thị chia đôi màn hình (Bài đọc bên trái · Câu hỏi bên phải) như đi thi thật trên máy. Bộ <strong className="text-lime">Mock C</strong> được viết 100% tiếng Anh chuẩn form Cambridge IELTS!
                  </p>
                </div>
              </div>
            </CardSpotlight>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((t) => {
              const isDone = s.testsDone.includes(t.id);
              const Icon = kindIcon(t.kind);
              const lastAttempt = s.attempts.find((a) => a.testId === t.id);
              const isCambridge = t.id.startsWith("mock-c-");
              return (
                <Link
                  key={t.id}
                  href={`/tests/${t.id}`}
                  className={cn(
                    "group panel flex items-start justify-between gap-3 p-4 transition-all hover:border-lime/50 hover:bg-zinc-900/75",
                    isDone && "border-emerald-500/25 bg-emerald-950/15",
                    isCambridge && !isDone && "border-lime/30 bg-lime/[0.03]",
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                        isDone
                          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                          : "border-white/10 bg-white/[0.04] text-lime",
                      )}
                    >
                      {isDone ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10.5px] font-semibold text-lime">
                          {KIND_LABEL[t.kind]}
                        </span>
                        {isCambridge && (
                          <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-cyan-300">
                            100% English Academic
                          </span>
                        )}
                        {lastAttempt && (
                          <span className="text-[11px] font-semibold text-emerald-300">
                            {lastAttempt.ok}/{lastAttempt.total} đúng
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 font-semibold leading-snug text-white group-hover:text-lime">
                        {t.title}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-mute">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {t.minutes} phút
                        </span>
                        {t.questions && (
                          <span className="inline-flex items-center gap-1">
                            <ListChecks className="h-3.5 w-3.5" /> {t.questions.length} câu
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-1 group-hover:text-lime" />
                </Link>
              );
            })}
          </div>

          {!items.length && (
            <div className="panel flex flex-col items-center p-10 text-center">
              <FileText className="h-8 w-8 text-mute/60" />
              <p className="mt-3 text-sm text-mute">Không có đề nào thuộc bộ lọc này.</p>
              <button type="button" className="btn-ghost mt-3 text-xs" onClick={() => setKindFilter("all")}>
                Hiện tất cả kỹ năng
              </button>
            </div>
          )}
        </div>
      }
    />
  );
}
