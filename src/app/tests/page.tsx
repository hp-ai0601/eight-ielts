"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, FileText, ListChecks, Search } from "lucide-react";
import { KIND_LABEL, TESTS, TOPICS_ALL, mockTests } from "@/lib/bank";
import { useEight } from "@/lib/useEight";
import { testProgress } from "@/lib/store";
import Studio, { RailPick } from "@/components/Studio";
import { cn } from "@/lib/utils";

export default function TestsPage() {
  const { s, ready } = useEight();
  const [topic, setTopic] = useState("mock");
  const [filter, setFilter] = useState("");
  const mocks = useMemo(() => mockTests(), []);

  if (!ready || !s) return null;

  const prog = testProgress(s);
  const items = topic === "mock" ? mocks : TESTS.filter((t) => t.topicId === topic);
  const meta = TOPICS_ALL.find((t) => t.id === topic);

  const visibleTopics = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return TOPICS_ALL;
    return TOPICS_ALL.filter((t) => t.vi.toLowerCase().includes(q) || t.name.toLowerCase().includes(q));
  }, [filter]);

  return (
    <Studio
      title={topic === "mock" ? "Đề thi thử Academic" : meta?.vi ?? "Ngân hàng đề"}
      kicker={`Đã hoàn thành ${prog.done}/${prog.total} đề`}
      next={{ href: "/exam", label: "Phòng thi bấm giờ" }}
      rail={
        <>
          <div className="mb-1 hidden lg:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mute" />
              <input
                className="field !py-1.5 !pl-8 text-xs"
                placeholder="Lọc 101 chủ đề…"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
          </div>
          <RailPick on={topic === "mock"} onClick={() => setTopic("mock")}>
            <p className="font-serif text-base font-semibold leading-tight text-white">Mock Academic</p>
            <p className="mt-0.5 text-[11px] text-lime">{mocks.length} đề thi thử chuẩn</p>
          </RailPick>
          {visibleTopics.map((t) => {
            const list = TESTS.filter((x) => x.topicId === t.id);
            const done = list.filter((x) => s.testsDone.includes(x.id)).length;
            return (
              <RailPick
                key={t.id}
                on={topic === t.id}
                done={done === list.length && list.length > 0}
                onClick={() => setTopic(t.id)}
              >
                <p className="font-serif text-sm font-semibold leading-tight text-text">{t.vi}</p>
                <p className="mt-0.5 text-[11px] text-mute">
                  {done}/{list.length} đề xong
                </p>
              </RailPick>
            );
          })}
        </>
      }
      stage={
        <div className="mx-auto max-w-3xl">
          <div className="grid gap-3 sm:grid-cols-2">
            {items.map((t) => {
              const isDone = s.testsDone.includes(t.id);
              return (
                <Link
                  key={t.id}
                  href={`/tests/${t.id}`}
                  className={cn(
                    "group panel flex items-start justify-between gap-3 p-4 transition-all hover:border-lime/50 hover:bg-zinc-900/70",
                    isDone && "border-emerald-500/25 bg-emerald-950/15",
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] font-semibold text-lime">
                        {KIND_LABEL[t.kind]}
                      </span>
                      {isDone && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Đã làm
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-medium leading-snug text-white group-hover:text-lime">{t.title}</p>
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
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-mute transition-transform group-hover:translate-x-1 group-hover:text-lime" />
                </Link>
              );
            })}
          </div>

          {!items.length && (
            <div className="panel flex flex-col items-center p-10 text-center">
              <FileText className="h-8 w-8 text-mute/60" />
              <p className="mt-3 text-sm text-mute">Chưa có đề nào ở mục này.</p>
            </div>
          )}
        </div>
      }
    />
  );
}
