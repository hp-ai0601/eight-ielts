"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, Clock, Headphones, ListChecks, Sparkles } from "lucide-react";
import type { BankTest } from "@/lib/bank";
import Quiz from "./Quiz";
import SpeakBox from "./SpeakBox";
import WriteBox from "./WriteBox";
import PlayBar from "./PlayBar";
import { POS_VI, guessPos } from "@/lib/pos";
import WordPic from "./WordPic";
import ExampleLine from "./ExampleLine";
import Hear from "./Hear";
import { CardSpotlight } from "./ui/spotlight";

export default function TestView({
  test,
  onDone,
}: {
  test: BankTest;
  onDone: (ok: number, total: number) => void;
}) {
  const [showScript, setShowScript] = useState(false);
  const [filled, setFilled] = useState(0);
  const total =
    test.questions?.length ??
    (test.kind === "speak" || test.kind === "mock-s" || test.kind === "write" || test.kind === "mock-w" ? 1 : 0);
  const isWrite = test.kind === "write" || test.kind === "mock-w" || (!!test.homework && !!test.write);
  const isSpeak = test.kind === "speak" || test.kind === "mock-s";
  const isSplitReading = Boolean(test.passage && test.questions && test.questions.length > 0);

  return (
    <>
      <article className="pb-28">
        <CardSpotlight className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 font-semibold uppercase tracking-wider text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              {test.topic}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-mute">
              <Clock className="h-3.5 w-3.5" /> {test.minutes} phút
            </span>
            {test.questions && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-mute">
                <ListChecks className="h-3.5 w-3.5" /> {test.questions.length} câu
              </span>
            )}
            {test.homework && (
              <span className="rounded-full bg-amber-400/15 px-2.5 py-1 font-medium text-amber-300">
                Bài tập về nhà
              </span>
            )}
          </div>
          <h1 className="mt-3 font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">{test.title}</h1>
        </CardSpotlight>

        {test.vocab && test.kind === "vocab" && (
          <ul className="mt-6 grid gap-3">
            {test.vocab.map((v) => (
              <li key={v.word} className="panel flex items-start justify-between gap-4 p-4">
                <WordPic word={v.word} vi={v.vi} pos={v.pos} size="thumb" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <p className="font-serif text-lg font-semibold text-white">{v.word}</p>
                    <span className="text-xs text-mute">{v.ipa}</span>
                    <span className="rounded-md bg-lime/10 px-2 py-0.5 text-[11px] font-medium text-lime">
                      {POS_VI[v.pos ?? guessPos(v.word, v.vi, v.example)]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-text/90">{v.vi}</p>
                  <ExampleLine en={v.example} />
                </div>
                <Hear text={v.word} />
              </li>
            ))}
          </ul>
        )}

        {test.script && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-lime/25 bg-lime/[0.06] px-4 py-3 text-sm text-lime">
            <Headphones className="h-4 w-4 shrink-0" />
            <span>Bấm nút Phát audio ở thanh cuối màn hình để nghe bài nói, sau đó làm các câu hỏi bên dưới.</span>
          </div>
        )}

        {/* Computer-Delivered IELTS Split-Screen for Reading */}
        {isSplitReading ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:sticky lg:top-6 lg:col-span-6">
              <div className="panel flex flex-col overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-5 py-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-lime">
                    <BookOpen className="h-3.5 w-3.5" /> Reading Passage
                  </span>
                  <span className="text-[11px] text-mute">Cuộn độc lập để đối chiếu câu hỏi</span>
                </div>
                <div className="max-h-[72vh] overflow-y-auto whitespace-pre-wrap p-6 font-serif text-[16px] leading-8 text-text/95">
                  {test.passage}
                </div>
              </div>
            </div>
            <div className="lg:col-span-6">
              <Quiz
                source={test.title}
                questions={test.questions!}
                onFilled={setFilled}
                onReveal={() => {
                  if (test.script) setShowScript(true);
                }}
                onDone={(ok) => onDone(ok, test.questions!.length)}
              />
            </div>
          </div>
        ) : (
          <>
            {test.passage && (
              <div className="panel mt-6 whitespace-pre-wrap p-6 font-serif text-[16.5px] leading-8 text-text/95">
                {test.passage}
              </div>
            )}

            {test.questions && (
              <Quiz
                source={test.title}
                questions={test.questions}
                onFilled={setFilled}
                onReveal={() => {
                  if (test.script) setShowScript(true);
                }}
                onDone={(ok) => onDone(ok, test.questions!.length)}
              />
            )}
          </>
        )}

        {showScript && test.script && (
          <div className="panel mt-6 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-lime">Transcript (Nội dung bài nghe)</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-mute">{test.script}</p>
          </div>
        )}

        {isSpeak && test.speak && (
          <div className="panel mt-6 p-6">
            <SpeakBox cue={test.speak.cue} bullets={test.speak.bullets} onScored={() => onDone(1, 1)} />
            <button type="button" className="btn-ghost mt-4" onClick={() => onDone(1, 1)}>
              <CheckCircle2 className="h-4 w-4" /> Đánh dấu hoàn thành
            </button>
          </div>
        )}

        {isWrite && test.write && (
          <div className="panel mt-6 p-6">
            <WriteBox prompt={test.write.prompt} min={test.write.min} data={test.write.data} />
            <button type="button" className="btn-ghost mt-4" onClick={() => onDone(1, total || 1)}>
              <CheckCircle2 className="h-4 w-4" />{" "}
              {test.homework && !test.questions ? "Hoàn thành & nộp bài tập" : "Đánh dấu hoàn thành"}
            </button>
          </div>
        )}
      </article>
      <PlayBar
        minutes={test.minutes}
        audio={test.script}
        answered={test.questions ? filled : undefined}
        total={test.questions ? test.questions.length : undefined}
      />
    </>
  );
}
