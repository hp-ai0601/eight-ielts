"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="panel max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-bad/15 text-bad">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-white">Có lỗi xảy ra rồi</h1>
        <p className="mt-2 text-sm text-mute">{error.message}</p>
        <button type="button" className="btn-lime mt-6" onClick={reset}>
          <RotateCcw className="h-4 w-4" /> Thử lại
        </button>
      </div>
    </div>
  );
}
