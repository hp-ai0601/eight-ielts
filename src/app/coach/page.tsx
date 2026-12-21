"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, CheckCircle2, KeyRound, Send, Settings2, Sparkles, Trash2, User as UserIcon } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useEight } from "@/lib/useEight";
import { STAGES } from "@/lib/content";
import { overallBand } from "@/lib/store";
import { checkText } from "@/lib/zang/check";
import { scoreSentence, scoreWriting } from "@/lib/score/write";
import { glossVi, grammarOf } from "@/lib/example";
import { TOPICS_ALL } from "@/lib/bank";
import Studio from "@/components/Studio";
import { AnimatedTabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type AiProvider = "gemini" | "openai";
type AiCreds = { provider: AiProvider; apiKey: string; model?: string };
type ChatMsg = { id: string; role: "user" | "assistant"; content: string; badge?: string };

const CREDS_KEY = "eight.ai.creds";

const STARTERS = [
  'Sửa giúp em câu này: "I am live in Hanoi since 3 years" — sai ở đâu?',
  "Phân biệt giúp em cách dùng although và despite trong Writing Task 2.",
  "Cho em 5 cụm collocation ăn điểm Band 7.5 chủ đề Education.",
  'Chấm thử đoạn này giúp em: "In today\'s modern society, many people think remote work always increase productivity because they save time."',
];

const SYSTEM_PROMPT = `Bạn là gia sư IELTS Academic 8.0 cho người Việt.
Nguyên tắc:
- Trả lời súc tích, thực tế bằng tiếng Việt, giữ nguyên ví dụ tiếng Anh.
- Nếu học viên gửi câu/đoạn tiếng Anh: chỉ rõ 1–3 lỗi cụ thể (chính tả, thì, collocation, lập luận), chấm ước lượng Band, rồi viết lại bản sửa Band 7.5–8.0.
- Nếu học viên hỏi ngữ pháp/từ vựng/chiến thuật: giải thích dễ hiểu, có ví dụ đối chiếu Sai → Đúng.
- Không khen sáo rỗng, cuối câu trả lời gợi ý đúng 1 việc thực hành tiếp theo.`;

function loadCreds(): AiCreds | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CREDS_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as AiCreds;
    return c?.apiKey ? c : null;
  } catch {
    return null;
  }
}

function saveCreds(c: AiCreds | null) {
  if (typeof window === "undefined") return;
  if (!c) localStorage.removeItem(CREDS_KEY);
  else localStorage.setItem(CREDS_KEY, JSON.stringify(c));
}

async function callDirectAI(creds: AiCreds, history: ChatMsg[], context: string): Promise<string> {
  if (creds.provider === "gemini") {
    const model = creds.model?.trim() || "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(creds.apiKey.trim())}`;
    const contents = history.slice(-8).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${SYSTEM_PROMPT}\nHồ sơ học viên: ${context}` }] },
        contents,
        generationConfig: { temperature: 0.35, maxOutputTokens: 900 },
      }),
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => "");
      throw new Error(`Gemini lỗi (${res.status}): ${errTxt.slice(0, 140)}`);
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (!text) throw new Error("Gemini không trả nội dung.");
    return text;
  }

  const model = creds.model?.trim() || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${creds.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      max_tokens: 900,
      messages: [
        { role: "system", content: `${SYSTEM_PROMPT}\nHồ sơ học viên: ${context}` },
        ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
      ],
    }),
  });
  if (!res.ok) {
    const errTxt = await res.text().catch(() => "");
    throw new Error(`OpenAI lỗi (${res.status}): ${errTxt.slice(0, 140)}`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text) throw new Error("OpenAI không trả nội dung.");
  return text;
}

/** Smart offline IELTS analyzer when no LLM key is attached yet. */
function offlineCoachReply(input: string): string {
  const q = input.trim();
  const low = q.toLowerCase();

  // 1) Known grammar/strategy questions
  if (low.includes("although") && low.includes("despite")) {
    return [
      "### Phân biệt `Although` vs `Despite` (Writing Task 2)",
      "- **`Although` + Mệnh đề (S + V)**: *Although the policy is costly, it cuts emissions effectively.*",
      "- **`Despite` / `In spite of` + Cụm danh từ / V-ing**: *Despite its high cost, the policy cuts emissions effectively.*",
      "- **Bẫy người Việt hay mất điểm**: Không bao giờ viết `Although ..., but ...` trong cùng một câu, và không viết `Despite it is costly` (phải đổi thành `Despite the fact that it is costly` hoặc `Despite being costly`).",
      "\n**Bài tập nhỏ**: Thử viết 1 câu có `Despite` về chủ đề *Education* rồi gửi vào đây mình kiểm tra cho!",
    ].join("\n");
  }

  if (low.includes("collocation")) {
    const matchedTopic =
      TOPICS_ALL.find(
        (t) => low.includes(t.name.toLowerCase()) || low.includes(t.vi.toLowerCase()) || low.includes(t.id),
      ) ?? TOPICS_ALL[0];
    const chunks = matchedTopic.chunks.slice(0, 5);
    return [
      `### 5 cụm Collocation ăn điểm chủ đề **${matchedTopic.vi} (${matchedTopic.name})**`,
      ...chunks.map((c, idx) => `${idx + 1}. **\`${c.chunk}\`** — ${c.vi} *(tránh viết sai: ~~${c.wrong}~~)*`),
      "\n**Thực hành ngay**: Chọn 2 cụm phía trên, đặt thành 1 câu hoàn chỉnh rồi gửi lại đây để mình chấm lỗi chính tả & ngữ pháp nhé!",
    ].join("\n");
  }

  // 2) Extract quoted English text or analyze directly if mostly English
  const quoted = q.match(/[“"]([^”"]{8,})[”"]/)?.[1];
  const englishTarget = quoted || (/[a-zA-Z]{3,}\s+[a-zA-Z]{2,}/.test(q) ? q : "");

  if (englishTarget) {
    const words = englishTarget.trim().split(/\s+/).length;
    const chk = checkText(englishTarget);
    const lines: string[] = [];

    if (words >= 20) {
      const wMark = scoreWriting(englishTarget, Math.max(40, words), words >= 180 ? "t2" : "t1");
      lines.push(`### Phân tích nhanh đoạn viết (${words} từ · ước lượng **Band ${wMark.band}**)`);
      lines.push(`- **Điểm thành phần (máy chấm offline)**: TA/TR ${wMark.ta} · CC ${wMark.cc} · LR ${wMark.lr} · GRA ${wMark.gra}`);
      wMark.notes.forEach((n) => lines.push(`- ${n}`));
    } else {
      const sMark = scoreSentence(englishTarget, "");
      lines.push(`### Sửa câu tiếng Anh (**${chk.score}/10** · ≈ IELTS **${sMark.band}**)`);
      if (sMark.notes[0]) lines.push(`- ${sMark.notes[0]}`);
    }

    if (/since\s+\d+\s+(year|month|day|week)/i.test(englishTarget)) {
      lines.push("- **Lỗi giới từ thời gian**: Với khoảng thời gian (*3 years*), phải dùng **`for 3 years`** (không dùng `since`). `Since` chỉ đi với mốc thời gian (*since 2023*).");
    }
    if (/\b(am|is|are)\s+live\b/i.test(englishTarget)) {
      lines.push("- **Lỗi động từ**: Không viết `am live` — dùng **Present Perfect** (`have lived` / `have been living`) khi đi với `for 3 years`.");
    }
    const realSpelling = chk.spelling.filter(
      (x) => !["live", "hanoi", "since", "years", "work", "study", "english", "ielts"].includes(x.from.toLowerCase()),
    );
    if (realSpelling.length > 0) {
      lines.push(`- **Chính tả cần sửa**: ${realSpelling.map((x) => `~~${x.from}~~ → **${x.to}**`).join(", ")}`);
    }
    if (chk.grammar.length > 0) {
      chk.grammar.forEach((g) => lines.push(`- **Ngữ pháp**: ${g.vi}`));
    }

    let suggested = chk.rewrite;
    if (/i am live in (.+?) since (\d+ years?)/i.test(englishTarget)) {
      suggested = englishTarget.replace(/i am live in (.+?) since (\d+ years?)/i, "I have lived in $1 for $2.");
    }
    lines.push(`\n**Bản sửa gợi ý**:\n> ${suggested}`);

    const gNote = grammarOf(englishTarget);
    const vi = glossVi(englishTarget);
    if (gNote) lines.push(`\n*Cấu trúc nhận diện*: \`${gNote}\``);
    if (vi) lines.push(`*Nghĩa gần đúng*: ${vi}`);

    lines.push(
      "\n---\n*Đang chạy bộ phân tích offline miễn phí. Bấm nút **Cài đặt AI Key** ở góc trên để gắn Gemini API (miễn phí từ Google AI Studio) nếu muốn chat tự do sâu hơn như gia sư thật!*",
    );
    return lines.join("\n");
  }

  return [
    "Mình đang ở chế độ **Phân tích offline miễn phí** nên mạnh nhất khi em gửi:",
    "1. **Một câu hoặc đoạn tiếng Anh** (đặt trong ngoặc kép `\"...\"`) để mình bắt lỗi chính tả, thì, cấu trúc và viết lại.",
    "2. **Câu hỏi phân biệt cấu trúc** (ví dụ: *although vs despite*) hoặc **xin 5 collocation theo chủ đề** (*Education, Work, Environment, Technology, Health, City*).",
    "\nMuốn hỏi đáp tự do mọi chủ đề IELTS 24/7? Bấm **Cài đặt AI Key** ở góc trên và dán **Gemini API Key miễn phí** (lưu riêng trên trình duyệt của em).",
  ].join("\n");
}

export default function CoachPage() {
  const { s, ready } = useEight();
  const [q, setQ] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [busy, setBusy] = useState(false);

  // BYOK Settings
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [creds, setCreds] = useState<AiCreds | null>(null);
  const [provider, setProvider] = useState<AiProvider>("gemini");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [keyStatus, setKeyStatus] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = loadCreds();
    if (c) {
      setCreds(c);
      setProvider(c.provider);
      setApiKeyInput(c.apiKey);
    }
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  if (!ready || !s) return null;
  const state = s;
  const stage = STAGES.find((x) => x.id === state.profile.stageId);
  const context = `Chặng ${stage?.title ?? "Nền"}, overall ${overallBand(state).toFixed(1)}, đã học ${state.profile.completed.length} bài, chuỗi ${state.profile.streak.count} ngày.`;

  async function send(overrideText?: string) {
    const text = (overrideText ?? q).trim();
    if (!text || busy) return;
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: "user", content: text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setQ("");
    setBusy(true);

    try {
      // 1) If user configured BYOK Gemini/OpenAI key -> call directly (works on GitHub Pages & local!)
      if (creds?.apiKey) {
        const reply = await callDirectAI(creds, nextHistory, context);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: reply,
            badge: creds.provider === "gemini" ? "Gemini AI" : "OpenAI",
          },
        ]);
        return;
      }

      // 2) Try server /api/tutor (only use if server actually has a real LLM provider, not mock)
      try {
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "coach", text, history: context }),
        });
        if (res.ok) {
          const data = (await res.json()) as { provider?: string; content?: string; error?: string };
          if (data.provider && data.provider !== "mock" && data.content) {
            setMessages((prev) => [
              ...prev,
              { id: `a-${Date.now()}`, role: "assistant", content: data.content!, badge: data.provider },
            ]);
            return;
          }
        }
      } catch {
        // Static export (GitHub Pages) has no /api/tutor — seamlessly fall through to smart offline analyzer
      }

      // 3) Smart Built-in Offline IELTS Analyzer
      const reply = offlineCoachReply(text);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: reply, badge: "Phân tích Offline" },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: `Không gọi được API (${e instanceof Error ? e.message : "lỗi mạng"}). Em kiểm tra lại API key trong mục **Cài đặt AI Key** hoặc gỡ key để dùng bộ phân tích offline nhé.`,
          badge: "Lỗi kết nối",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Studio
      title="Gia sư AI IELTS"
      kicker={
        creds
          ? `Đang nối ${creds.provider === "gemini" ? "Gemini API" : "OpenAI API"} · Band ${overallBand(state).toFixed(1)}`
          : `Chế độ phân tích Offline · Band ${overallBand(state).toFixed(1)}`
      }
      tabs={
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors",
              creds
                ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                : "border-white/10 bg-white/[0.04] text-text hover:border-lime/50",
            )}
            onClick={() => setShowKeyBox((v) => !v)}
          >
            <Settings2 className="h-3.5 w-3.5" />
            {creds ? "AI Key: Đã gắn ✓" : "Cài đặt AI Key"}
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              className="btn-ghost !rounded-xl !px-2.5 !py-1.5 text-xs"
              onClick={() => setMessages([])}
              title="Xóa hội thoại"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      }
      stage={
        <div className="mx-auto flex max-w-3xl flex-col gap-5 pb-10">
          {/* BYOK API Key Drawer */}
          {showKeyBox && (
            <div className="panel border-lime/35 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-lime">
                    <KeyRound className="h-3.5 w-3.5" /> Kết nối AI thật (hoạt động cả trên GitHub Pages)
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-mute">
                    Khóa API chỉ lưu riêng trên trình duyệt máy bạn (`localStorage`) và gọi thẳng tới Google Gemini (có gói miễn phí tại{" "}
                    <a
                      href="https://aistudio.google.com/apikey"
                      target="_blank"
                      rel="noreferrer"
                      className="text-lime underline"
                    >
                      aistudio.google.com/apikey
                    </a>
                    ) hoặc OpenAI.
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <AnimatedTabs
                  value={provider}
                  onChange={(v) => setProvider(v as AiProvider)}
                  items={[
                    { id: "gemini", label: "Google Gemini (Khuyên dùng · Miễn phí)" },
                    { id: "openai", label: "OpenAI (gpt-4o-mini)" },
                  ]}
                />
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="password"
                  className="field flex-1"
                  placeholder={provider === "gemini" ? "Dán Gemini API Key (AIza...)…" : "Dán OpenAI API Key (sk-...)…"}
                  value={apiKeyInput}
                  onChange={(e) => {
                    setApiKeyInput(e.target.value);
                    setKeyStatus("");
                  }}
                />
                <button
                  type="button"
                  className="btn-lime shrink-0"
                  disabled={!apiKeyInput.trim()}
                  onClick={() => {
                    const next: AiCreds = { provider, apiKey: apiKeyInput.trim() };
                    saveCreds(next);
                    setCreds(next);
                    setKeyStatus("Đã lưu API Key! Giờ em có thể chat trực tiếp với Gia sư AI.");
                  }}
                >
                  <CheckCircle2 className="h-4 w-4" /> Lưu Key
                </button>
                {creds && (
                  <button
                    type="button"
                    className="btn-ghost shrink-0 text-xs text-bad"
                    onClick={() => {
                      saveCreds(null);
                      setCreds(null);
                      setApiKeyInput("");
                      setKeyStatus("Đã gỡ API Key — chuyển về chế độ phân tích offline.");
                    }}
                  >
                    Gỡ Key
                  </button>
                )}
              </div>
              {keyStatus && <p className="mt-2 text-xs font-medium text-emerald-400">{keyStatus}</p>}
            </div>
          )}

          {/* Empty State with Starters */}
          {messages.length === 0 && (
            <div className="panel p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-lime via-emerald-300 to-cyan-300 text-zinc-950">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Hỏi bất cứ câu nào — sửa lỗi chi tiết theo chuẩn IELTS 8.0</h2>
                  <p className="text-xs text-mute">
                    {creds
                      ? "Đang dùng AI trực tuyến thật — hỗ trợ chat nhiều lượt, chữa Writing/Speaking & giải thích sâu."
                      : "Hoạt động ngay cả khi chưa gắn API key (tự bắt lỗi câu tiếng Anh, chấm thử & gợi ý collocation). Gắn Gemini Key miễn phí để mở khóa chat tự do 100%."}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                {STARTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void send(st)}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-left text-xs leading-relaxed text-text/90 transition-all hover:border-lime/45 hover:bg-lime/[0.06]"
                  >
                    <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-lime" />
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Thread */}
          {messages.length > 0 && (
            <div className="space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex gap-3",
                    m.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  {m.role === "assistant" && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-lime/15 text-lime">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-4 py-3.5 text-sm leading-7",
                      m.role === "user"
                        ? "bg-lime font-medium text-zinc-950"
                        : "panel border-white/[0.09] text-text",
                    )}
                  >
                    {m.badge && (
                      <span className="mb-2 inline-block rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-lime">
                        {m.badge}
                      </span>
                    )}
                    {m.role === "user" ? (
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    ) : (
                      <div className="prose prose-invert max-w-none text-[14.5px] leading-7 [&_blockquote]:border-l-2 [&_blockquote]:border-lime [&_blockquote]:pl-3 [&_blockquote]:text-lime [&_code]:rounded [&_code]:bg-white/10 [&_code]:px-1.5 [&_code]:py-0.5 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-white">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>

                  {m.role === "user" && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10 text-text">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  )}
                </div>
              ))}

              {busy && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-lime/15 text-lime">
                    <Bot className="h-4 w-4 animate-pulse" />
                  </div>
                  <div className="panel px-4 py-3 text-xs text-mute">Gia sư đang phân tích bài của em…</div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          )}

          {/* Composer */}
          <div className="panel border-white/[0.12] bg-zinc-950/95 p-3 shadow-2xl">
            <textarea
              className="field min-h-20 resize-none border-0 bg-transparent p-1.5 text-sm focus:ring-0"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send();
                }
              }}
              placeholder="Dán câu tiếng Anh cần sửa, đoạn Writing Task 2, hoặc câu hỏi ngữ pháp… (Enter để gửi)"
            />
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
              <p className="text-[11px] text-mute">
                Shift + Enter để xuống dòng · {creds ? `AI: ${creds.provider.toUpperCase()}` : "Phân tích Offline sẵn sàng"}
              </p>
              <button type="button" className="btn-lime !py-2 text-xs" disabled={busy || !q.trim()} onClick={() => void send()}>
                <Send className="h-3.5 w-3.5" />
                {busy ? "Đang gửi…" : "Gửi câu hỏi"}
              </button>
            </div>
          </div>
        </div>
      }
    />
  );
}
