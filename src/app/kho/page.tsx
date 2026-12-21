"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  BookA,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  FileCheck2,
  GraduationCap,
  Layers,
  ListChecks,
  Map,
  Music,
  Quote,
  Search,
  Sparkles,
  Timer,
} from "lucide-react";
import { HoverEffect, type HoverItem } from "@/components/ui/card-hover-effect";
import { AnimatedTabs } from "@/components/ui/tabs";

type GroupId = "all" | "core" | "vocab" | "exam" | "tools";

interface KhoEntry {
  href: string;
  title: string;
  why: string;
  badge: string;
  group: Exclude<GroupId, "all">;
  icon: React.ComponentType<{ className?: string }>;
}

const ITEMS: KhoEntry[] = [
  // Học chính
  {
    href: "/tu",
    title: "Luyện 4 bước mỗi ngày",
    why: "Từ → Câu · Cụm truyện · Nghe hài & nhạc · Nhật ký — đi liền mạch 4 bước.",
    badge: "4 bước",
    group: "core",
    icon: Sparkles,
  },
  {
    href: "/path",
    title: "Lộ trình 8.0",
    why: "84 bài học theo 5 chặng, mở khóa tuần tự — nền tảng chính để lên band.",
    badge: "84 bài",
    group: "core",
    icon: Map,
  },
  {
    href: "/gquiz",
    title: "Quiz ngữ pháp 3 mức",
    why: "16 chủ điểm ngữ pháp trọng tâm, mỗi chủ đề có 3 mức Dễ – Vừa – Khó.",
    badge: "16 chủ đề",
    group: "core",
    icon: ListChecks,
  },
  {
    href: "/grammar",
    title: "Ngữ pháp cốt lõi",
    why: "Hơn 40 bài giải quy tắc, chỉ rõ bẫy tiếng Việt và bài tập kèm theo.",
    badge: "40+ bài",
    group: "core",
    icon: BookOpen,
  },
  {
    href: "/homework",
    title: "Bài tập về nhà",
    why: "Danh sách bài tập thầy giao để nộp và theo dõi kết quả.",
    badge: "Thầy giao",
    group: "core",
    icon: FileCheck2,
  },
  // Từ vựng
  {
    href: "/words",
    title: "Kho 3.500 từ theo chủ đề",
    why: "100 chủ đề đời sống & Academic, kèm thẻ ôn SRS, điền từ và nghe viết.",
    badge: "100 chủ đề",
    group: "vocab",
    icon: Layers,
  },
  {
    href: "/dict",
    title: "Từ điển thông minh",
    why: "Tra nghĩa Anh–Việt hai chiều, phiên âm IPA, nghe mẫu và chấm phát âm.",
    badge: "Anh–Việt",
    group: "vocab",
    icon: BookA,
  },
  {
    href: "/irregular",
    title: "Động từ bất quy tắc",
    why: "Hơn 200 động từ V1–V2–V3 chia nhóm theo vần giúp thuộc nhanh hơn.",
    badge: "200+ động từ",
    group: "vocab",
    icon: GraduationCap,
  },
  {
    href: "/idioms",
    title: "Thành ngữ & châm ngôn",
    why: "Thành ngữ đời thường, tiền bạc, tu dưỡng kèm giải thích sát nghĩa.",
    badge: "Idioms",
    group: "vocab",
    icon: Quote,
  },
  {
    href: "/songs",
    title: "Học qua nhạc Anh",
    why: "24 ca khúc kinh điển kèm mẹo luyện nghe nối âm & từ vựng từng bài.",
    badge: "24 bài hát",
    group: "vocab",
    icon: Music,
  },
  // Luyện thi IELTS
  {
    href: "/tests",
    title: "Ngân hàng đề IELTS",
    why: "101 chủ đề luyện đủ 4 kỹ năng + đề Mock Academic sát thi thật.",
    badge: "101 chủ đề",
    group: "exam",
    icon: ClipboardCheck,
  },
  {
    href: "/exam",
    title: "Phòng thi thử bấm giờ",
    why: "Làm đề có đồng hồ đếm ngược và ước lượng band điểm tự động.",
    badge: "Có bấm giờ",
    group: "exam",
    icon: Timer,
  },
  {
    href: "/method",
    title: "Chiến thuật & mẹo làm đề",
    why: "Cách xử lý TFNG, Task 1 Overview, bẫy Listening và quản lý thời gian.",
    badge: "Chiến thuật",
    group: "exam",
    icon: Compass,
  },
  // Công cụ
  {
    href: "/mistakes",
    title: "Sổ lỗi sai tự động",
    why: "Tự động gom mọi câu làm sai từ Quiz & Mock Test để làm lại cho tới khi hết lỗi.",
    badge: "Ôn lỗi sai",
    group: "tools",
    icon: AlertCircle,
  },
  {
    href: "/coach",
    title: "Gia sư AI",
    why: "Chat sửa câu, phân tích lỗi ngay offline hoặc nối trực tiếp Gemini / OpenAI API.",
    badge: "Hỏi 24/7",
    group: "tools",
    icon: Bot,
  },
];

const GROUP_LABELS: Record<Exclude<GroupId, "all">, { title: string; hint: string }> = {
  core: { title: "Học chính & Ngữ pháp", hint: "Đi theo lộ trình là đủ — ôn thêm ngữ pháp khi cần chắc gốc" },
  vocab: { title: "Từ vựng & Nghe tự nhiên", hint: "Kho 3.500 từ vựng, từ điển, thành ngữ và nhạc Anh" },
  exam: { title: "Luyện thi IELTS Academic", hint: "Ngân hàng đề theo chủ đề, thi thử bấm giờ và chiến thuật" },
  tools: { title: "Công cụ hỗ trợ", hint: "Giải đáp tức thì khi gặp câu khó" },
};

export default function KhoPage() {
  const [group, setGroup] = useState<GroupId>("all");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return ITEMS.filter((item) => {
      if (group !== "all" && item.group !== group) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.why.toLowerCase().includes(query) ||
        item.badge.toLowerCase().includes(query)
      );
    });
  }, [group, q]);

  const toHoverItems = (list: KhoEntry[]): HoverItem[] =>
    list.map((item) => {
      const Icon = item.icon;
      return {
        id: item.href,
        href: item.href,
        title: item.title,
        description: item.why,
        badge: item.badge,
        icon: <Icon className="h-4 w-4" />,
      };
    });

  const groupsToRender: Exclude<GroupId, "all">[] =
    group === "all" ? ["core", "vocab", "exam", "tools"] : [group];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold text-lime">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Kho học liệu toàn diện</span>
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Mọi công cụ học & luyện thi IELTS, xếp gọn theo nhóm.
          </h1>
        </div>

        {/* Instant Search */}
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
          <input
            className="field pl-10 text-sm"
            placeholder="Tìm nhanh: ngữ pháp, đề thi, từ điển…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {/* Category filter */}
      <div className="mt-6">
        <AnimatedTabs
          value={group}
          onChange={(id) => setGroup(id as GroupId)}
          items={[
            { id: "all", label: "Tất cả", badge: ITEMS.length },
            { id: "core", label: "Học chính" },
            { id: "vocab", label: "Từ vựng" },
            { id: "exam", label: "Luyện thi" },
            { id: "tools", label: "Công cụ" },
          ]}
        />
      </div>

      {/* Grouped Aceternity HoverEffect Grids */}
      <div className="mt-8 space-y-9 pb-10">
        {groupsToRender.map((gId) => {
          const list = filtered.filter((x) => x.group === gId);
          if (!list.length) return null;
          const meta = GROUP_LABELS[gId];
          return (
            <section key={gId}>
              <div className="mb-3">
                <h2 className="text-base font-bold tracking-tight text-text">{meta.title}</h2>
                <p className="mt-0.5 text-xs text-mute">{meta.hint}</p>
              </div>
              <HoverEffect
                items={toHoverItems(list)}
                layoutId={`kho-hover-${gId}`}
                className="sm:grid-cols-2 lg:grid-cols-3"
              />
            </section>
          );
        })}

        {filtered.length === 0 && (
          <div className="panel p-8 text-center">
            <p className="text-sm text-mute">Không tìm thấy mục nào khớp với “{q}”.</p>
            <button type="button" className="btn-ghost mt-3 text-xs" onClick={() => setQ("")}>
              Xóa bộ lọc
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
