"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { testById } from "@/lib/bank";
import TestView from "@/components/TestView";
import { load, recordTest } from "@/lib/store";
import { useEight } from "@/lib/useEight";

export default function OneTest() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { s, commit, ready } = useEight();
  const test = testById(id);

  if (!ready || !s) return null;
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

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 pb-28 sm:px-6 lg:px-10 lg:py-9">
      <div className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-mute">
        <Link href={backHref} className="inline-flex items-center gap-1 font-medium text-text hover:text-lime">
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-mute/60" />
        <span className="text-lime">{test.topic}</span>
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
