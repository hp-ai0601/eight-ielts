"use client";

import { useEffect, useState } from "react";
import { Check, Cloud, Copy } from "lucide-react";
import { makeReport, pack } from "@/lib/report";
import type { State } from "@/lib/store";
import { onGrade, type Grade } from "@/lib/live";

export default function GuiThay({ s }: { s: State }) {
  const [copied, setCopied] = useState(false);
  const [copyMsg, setCopyMsg] = useState("");
  const [grade, setGrade] = useState<Grade | null>(null);
  const r = makeReport(s);
  const code = pack(r);
  const last = s.zang.papers[0]?.teacher ?? s.zang.speaks[0]?.teacher;

  useEffect(() => onGrade(setGrade), []);

  function copy() {
    void navigator.clipboard.writeText(code).then(
      () => {
        setCopied(true);
        setCopyMsg("Đã sao chép mã dự phòng.");
        setTimeout(() => setCopied(false), 2500);
      },
      () => setCopyMsg("Máy không cho copy tự động — em thử lại nhé."),
    );
  }

  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lime">
          <Cloud className="h-3.5 w-3.5" />
          <span>Đồng bộ với Thầy Hiệp</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Tự động lưu
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-mute">
        Hôm nay xong {r.steps.length}/4 bước · {r.sentences.length} câu đặt · {r.papers.length} bài viết · chuỗi {r.streak} ngày.
      </p>
      {(grade || last) && (
        <div className="mt-3 rounded-xl border border-lime/25 bg-lime/[0.06] px-3 py-2 text-xs text-lime">
          Thầy chấm {(grade ?? last)?.band}: {(grade?.note || last?.note) ?? ""}
        </div>
      )}
      <button type="button" className="btn-ghost mt-3 w-full text-xs" onClick={copy}>
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        {copyMsg || "Sao chép mã dự phòng (khi mất mạng)"}
      </button>
    </div>
  );
}
