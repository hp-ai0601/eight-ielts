"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { testById } from "@/lib/bank";
import TestView from "@/components/TestView";
import { load, recordTest } from "@/lib/store";
import { useEight } from "@/lib/useEight";
import { cn } from "@/lib/utils";

export default function OneTest() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { s, commit, ready } = useEight();
  const test = testById(id);

  if (!ready || !s) {
    return (
      <div className="flex flex-1 items-center justify-center p-12 text-sm text-mute">
        Đang tải đề thi…
      </div>
    );
  }
  if (!test) {
    return (
      <div className="mx-auto max-w-xl px-5 py-16 text-center">
        <p className="text-base font-medium text-text">Không tìm thấy đề này.</p>
        <Link href="/tests" className="btn-ghost mt-4 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Về Ngân hàng đề
        </Link>
      </div>
    );
  }

  const isMock = test.kind.startsWith("mock");
  const backHref = test.homework ? "/homework" : isMock ? "/exam" : "/tests";
  const backLabel = test.homework ? "Bài tập về nhà" : isMock ? "Phòng thi thử" : "Ngân hàng đề";
  const isSplitReading = Boolean(test.passage && test.questions && test.questions.length > 0);

  return (
    <div
      className={cn(
        "mx-auto w-full px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-8",
        isSplitReading ? "max-w-7xl" : "max-w-3xl",
      )}
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs text-mute">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href={backHref} className="inline-flex items-center gap-1 font-medium text-text hover:text-lime">
            <ArrowLeft className="h-3.5 w-3.5" />
            {backLabel}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-mute/60" />
          <span className="text-lime">{test.topic}</span>
        </div>
        {isSplitReading && (
          <span className="hidden rounded-full border border-lime/25 bg-lime/10 px-2.5 py-0.5 text-[11px] font-medium text-lime lg:inline-flex">
            Chế độ thi máy tính: Chia đôi Bài đọc & Câu hỏi
          </span>
        )}
      </div>

      <TestView
        test={test}
        onDone={(ok, total) => {
          commit(recordTest(load(), test, ok, total, test.minutes));
          router.push(backHref);
        }}
      />
    </div>
  );
}
