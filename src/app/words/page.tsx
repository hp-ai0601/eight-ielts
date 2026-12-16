"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Search, Sparkles } from "lucide-react";
import { due, addLexItems, sessionId } from "@/lib/store";
import { useEight } from "@/lib/useEight";
import SrsDeck from "@/components/SrsDeck";
import { LEX_COUNT, LEX_TOPICS, lexByTopic, lexSearch } from "@/lib/lexicon";
import { assignmentsFor, saveQuizResult, type Assignment } from "@/lib/classroom";
import QuickQuiz from "@/components/QuickQuiz";
import FillBlank from "@/components/FillBlank";
import Dictation from "@/components/Dictation";
import { POS_VI } from "@/lib/pos";
import { mnemonicOf } from "@/lib/mnemonic";
import WordPic from "@/components/WordPic";
import ExampleLine from "@/components/ExampleLine";
import VocabExamples from "@/components/VocabExamples";
import Hear from "@/components/Hear";
import Studio, { Pills, RailPick } from "@/components/Studio";
import type { LexItem } from "@/lib/lexicon";

type Mode = "browse" | "deck" | "fill" | "dict";

export default function WordsPage() {
  const { s, commit, ready } = useEight();
  const [topic, setTopic] = useState(LEX_TOPICS[0].id);
  const [topicFilter, setTopicFilter] = useState("");
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<Mode>("browse");
  const [justAdded, setJustAdded] = useState("");
  const [batchMsg, setBatchMsg] = useState("");
  const [wi, setWi] = useState(0);
  const [quizFor, setQuizFor] = useState<Assignment | null>(null);

  const items = useMemo(() => (q.trim() ? lexSearch(q) : lexByTopic(topic)), [q, topic]);
  const visibleTopics = useMemo(() => {
    const f = topicFilter.trim().toLowerCase();
    if (!f) return LEX_TOPICS;
    return LEX_TOPICS.filter((t) => t.vi.toLowerCase().includes(f) || t.name.toLowerCase().includes(f));
  }, [topicFilter]);

  const word: LexItem | undefined = items[Math.min(wi, Math.max(items.length - 1, 0))] ?? items[0];
  if (!ready || !s) return null;

  const n = due(s).length;
  const meta = LEX_TOPICS.find((t) => t.id === topic);
  const i = word ? Math.max(0, items.indexOf(word)) : 0;
  const assigned = assignmentsFor(sessionId());
  const mn = word ? mnemonicOf(word.word) : null;

  return (
    <Studio
      title="Kho 3.500 Từ vựng"
      kicker={`${LEX_COUNT} từ · ${n} thẻ đến hạn ôn hôm nay`}
      next={{ href: "/dict", label: "Mở Từ điển" }}
      tabs={
        <Pills
          value={mode}
          onChange={(id) => setMode(id as Mode)}
          items={[
            { id: "browse", label: "Học từ" },
            { id: "deck", label: `Ôn thẻ SRS (${n})` },
            { id: "fill", label: "Điền từ" },
            { id: "dict", label: "Nghe viết" },
          ]}
        />
      }
      rail={
        <>
          <div className="mb-1 hidden lg:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-mute" />
              <input
                className="field !py-1.5 !pl-8 text-xs"
                placeholder="Lọc 100 chủ đề…"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
              />
            </div>
          </div>
          {visibleTopics.map((t) => (
            <RailPick
              key={t.id}
              on={!q && t.id === topic}
              onClick={() => {
                setTopic(t.id);
                setQ("");
                setWi(0);
                setMode("browse");
              }}
            >
              <p className="font-serif text-sm font-semibold leading-tight text-white">{t.vi}</p>
              <p className="mt-0.5 truncate text-[11px] text-mute">{t.name}</p>
            </RailPick>
          ))}
        </>
      }
      stage={
        <div className="mx-auto max-w-2xl space-y-5">
          {assigned.length > 0 && (
            <div className="space-y-2.5">
              {assigned.slice(0, 3).map((a) => (
                <div key={a.id} className="panel border-lime/35 bg-lime/[0.04] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-lime">
                    Bài thầy giao · hạn nộp {a.due}
                  </p>
                  <p className="mt-1 font-semibold text-white">{a.title}</p>
                  {a.note && <p className="mt-0.5 text-sm text-mute">“{a.note}”</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="btn-lime !px-3 !py-1.5 text-xs"
                      onClick={() => {
                        if (a.topicId) {
                          setTopic(a.topicId);
                          setQ("");
                          setWi(0);
                          setMode("browse");
                        }
                      }}
                    >
                      Học {a.words.length} từ
                    </button>
                    <button type="button" className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => setQuizFor(a)}>
                      Kiểm tra nhanh
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {quizFor && (
            <QuickQuiz
              assignment={quizFor}
              onDone={(ok, total) => {
                saveQuizResult({ assignmentId: quizFor.id, studentId: sessionId() ?? "guest", ok, total, at: Date.now() });
                setQuizFor(null);
              }}
              onClose={() => setQuizFor(null)}
            />
          )}

          {/* Search & Batch Add */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" />
              <input
                className="field pl-10"
                placeholder="Tìm từ trong kho: tuition, học phí…"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setWi(0);
                }}
              />
            </div>
            <button
              type="button"
              className="btn-lime shrink-0"
              onClick={() => {
                commit(addLexItems(s, items.slice(0, 20)));
                setBatchMsg("Đã thêm 20 từ vào bộ thẻ ôn SRS!");
                setTimeout(() => setBatchMsg(""), 2500);
              }}
            >
              <Plus className="h-4 w-4" /> Thêm 20 từ vào SRS
            </button>
          </div>
          {batchMsg && <p className="text-xs font-medium text-emerald-400">{batchMsg}</p>}

          {mode === "deck" ? (
            <SrsDeck state={s} onDone={commit} />
          ) : mode === "fill" ? (
            <div className="panel p-5">
              <FillBlank seedWords={items.slice(0, 60).map((x) => x.word)} />
            </div>
          ) : mode === "dict" ? (
            <div className="panel p-5">
              <Dictation seedWords={items.slice(0, 60).map((x) => x.word)} />
            </div>
          ) : word ? (
            <div className="panel p-6">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold uppercase tracking-wider text-lime">
                  {q ? `Tìm «${q}»` : meta?.vi}
                </span>
                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 font-medium text-mute">
                  Từ {i + 1} / {items.length}
                </span>
              </div>

              <div className="mt-4 flex items-start gap-4">
                <WordPic
                  word={word.word}
                  vi={word.vi}
                  pos={word.pos}
                  topic={word.topic}
                  size="sm"
                  className="!h-24 !w-24 shrink-0 rounded-2xl"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-serif text-3xl font-semibold leading-none text-white sm:text-4xl">
                      {word.word}
                    </h2>
                    <Hear text={word.word} label="Nghe" />
                  </div>
                  <p className="mt-2 font-mono text-sm text-mute">{word.ipa}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <span className="rounded-md bg-lime/15 px-2 py-0.5 text-xs font-semibold text-lime">
                      {POS_VI[word.pos]}
                    </span>
                    <span className="font-medium text-text">{word.vi}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <ExampleLine en={word.example} />
                <div className="mt-2">
                  <Hear text={word.example} label="Nghe cả câu" rate={0.88} />
                </div>
              </div>

              <VocabExamples word={word.word} fallback={word.example} />

              {mn && (
                <div className="mt-4 rounded-xl border border-lime/30 bg-lime/[0.06] p-4 text-sm">
                  <p className="flex items-center gap-1.5 font-semibold text-lime">
                    <Sparkles className="h-4 w-4" /> Mẹo nhớ âm thanh: nghe giống «{mn.sound}»
                  </p>
                  <p className="mt-1 text-text/85">{mn.img}</p>
                  <p className="mt-1.5 text-[11px] text-mute">
                    Mẹo giúp nhớ nghĩa nhanh — phát âm chuẩn hãy nghe mẫu và xem IPA ở trên nhé.
                  </p>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                <button type="button" className="btn-ghost" disabled={i <= 0} onClick={() => setWi(i - 1)}>
                  <ArrowLeft className="h-4 w-4" /> Từ trước
                </button>
                {(() => {
                  const inDeck = s.cards.some((c) => c.front.toLowerCase() === word.word.toLowerCase());
                  return (
                    <button
                      type="button"
                      className={inDeck ? "btn-ghost !text-emerald-400" : "btn-ghost"}
                      disabled={inDeck}
                      onClick={() => {
                        commit(addLexItems(s, [word]));
                        setJustAdded(word.word);
                        setTimeout(() => setJustAdded(""), 2000);
                      }}
                    >
                      {justAdded === word.word || inDeck ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          {justAdded === word.word ? "Đã thêm" : "Đã có trong SRS"}
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" /> Thêm ôn thẻ
                        </>
                      )}
                    </button>
                  );
                })()}
                <button type="button" className="btn-lime" disabled={i >= items.length - 1} onClick={() => setWi(i + 1)}>
                  Từ tiếp <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="panel p-8 text-center text-sm text-mute">Không tìm thấy từ nào khớp với tìm kiếm.</div>
          )}
        </div>
      }
    />
  );
}
