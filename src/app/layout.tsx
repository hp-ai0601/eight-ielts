import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, IBM_Plex_Serif } from "next/font/google";
import "./globals.css";
import Shell from "@/components/Shell";

const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const serif = IBM_Plex_Serif({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Eight — Gia sư IELTS 8.0", template: "%s — Eight" },
  description:
    "App tự học tiếng Anh từ con số không đến IELTS Academic 8.0. Lộ trình 84 bài, 4 bước luyện hàng ngày, 3.500 từ vựng và ngân hàng đề thi thử.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#06070A",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${sans.variable} ${serif.variable} dark`}>
      <body className="font-sans antialiased selection:bg-lime selection:text-zinc-950">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
