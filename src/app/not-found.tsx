import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center px-6 py-20">
      <div className="panel max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lime/15 text-lime">
          <Compass className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-semibold text-white">Không tìm thấy trang này</h1>
        <p className="mt-2 text-sm text-mute">Đường dẫn em vừa mở có thể đã thay đổi hoặc không tồn tại.</p>
        <Link href="/" className="btn-lime mt-6 inline-flex">
          <ArrowLeft className="h-4 w-4" /> Về trang Hôm nay
        </Link>
      </div>
    </div>
  );
}
