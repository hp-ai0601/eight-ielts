export default function Loading() {
  return (
    <div className="flex flex-1 items-center justify-center p-12">
      <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-zinc-950/80 px-5 py-3 text-sm text-mute">
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-lime" />
        <span>Đang tải bài học…</span>
      </div>
    </div>
  );
}
