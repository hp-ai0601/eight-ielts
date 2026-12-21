"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { CheckCircle2, Clock, Headphones, ListChecks, Sparkles } from "lucide-react";
import type { Lesson } from "@/lib/content";
import { POS_VI, guessPos } from "@/lib/pos";
import SpeakBox from "./SpeakBox";
import WriteBox from "./WriteBox";
import Quiz from "./Quiz";
import PlayBar from "./PlayBar";
import WordPic from "./WordPic";
import ExampleLine from "./ExampleLine";
import Hear from "./Hear";
import { CardSpotlight } from "./ui/spotlight";

export default function LessonView({
  lesson,
  onComplete,
}: {
  lesson: Lesson;
  onComplete: (info: { minutes: number; skillBand?: number; skill?: "l" | "r" | "w" | "s" }) => void;
}) {
  const [showScript, setShowScript] = useState(false);
  const [filled, setFilled] = useState(0);

  const finish = (skillBand?: number) =>
    onComplete({
      minutes: lesson.minutes,
      skillBand,
      skill: lesson.skill === "v" || lesson.skill === "g" ? undefined : lesson.skill,
    });

  const showQuiz = !!lesson.questions && lesson.kind !== "speak" && lesson.kind !== "write";

  return (
    <>
      <article className="pb-28">
        {/* Lesson Hero Card */}
        <CardSpotlight className="p-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/15 px-3 py-1 font-semibold uppercase tracking-wider text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              {lesson.kicker}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-mute">
              <Clock className="h-3.5 w-3.5" /> ~{lesson.minutes} phút
            </span>
            {lesson.questions && (
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-mute">
                <ListChecks className="h-3.5 w-3.5" /> {lesson.questions.length} câu hỏi
              </span>
            )}
          </div>
          <h1 className="mt-3 font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">
            {lesson.title}
          </h1>
        </CardSpotlight>

        {/* Lesson Body Explanation */}
        {lesson.body && (
          <div className="panel mt-6 p-6 text-[15.5px] leading-8 text-text/90 [&_em]:rounded [&_em]:bg-lime/10 [&_em]:px-1.5 [&_em]:py-0.5 [&_em]:not-italic [&_em]:font-medium [&_em]:text-lime [&_p+p]:mt-3 [&_strong]:font-semibold [&_strong]:text-white">
            <ReactMarkdown>{lesson.body}</ReactMarkdown>
          </div>
        )}

        {/* Vocabulary Cards */}
        {lesson.vocab && (
          <ul className="mt-6 grid gap-3">
            {lesson.vocab.map((v) => (
              <li
                key={v.id}
                className="panel flex items-start justify-between gap-4 p-4 transition-colors hover:border-white/15"
              >
                <WordPic word={v.word} vi={v.vi} pos={v.pos} topic={v.topic} size="thumb" className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="font-serif text-lg font-semibold text-white">{v.word}</p>
                    <span className="text-xs text-mute">{v.ipa}</span>
                    <span className="rounded-md bg-lime/10 px-2 py-0.5 text-[11px] font-medium text-lime">
                      {POS_VI[v.pos ?? guessPos(v.word, v.vi, v.example)]}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-text/90">{v.vi}</p>
                  <ExampleLine en={v.example} />
                  {v.trap && (
                    <p className="mt-2 rounded-lg border border-amber-400/25 bg-amber-400/10 px-3 py-1.5 text-xs text-amber-200">
                      Lưu ý bẫy: {v.trap}
                    </p>
                  )}
                </div>
                <Hear text={v.word} />
              </li>
            ))}
          </ul>
        )}

        {/* Listening Hint */}
        {lesson.kind === "listen" && lesson.script && (
          <div className="mt-5 flex items-center gap-3 rounded-xl border border-lime/25 bg-lime/[0.06] px-4 py-3 text-sm text-lime">
            <Headphones className="h-4 w-4 shrink-0" />
            <span>Bấm nút Phát ở thanh cuối màn hình để nghe bài nói, sau đó trả lời các câu hỏi bên dưới.</span>
          </div>
        )}

        {/* Reading Passage */}
        {lesson.passage && (
          <div className="panel mt-6 p-6 font-serif text-[16.5px] leading-8 text-text/95">
            {lesson.passage}
          </div>
        )}

        {/* Quiz Section */}
        {showQuiz && (
          <Quiz
            source={lesson.title}
            questions={lesson.questions!}
            onFilled={setFilled}
            onReveal={() => {
              if (lesson.kind === "listen") setShowScript(true);
            }}
            onDone={(ok) => {
              const p = ok / lesson.questions!.length;
              const band = p >= 0.85 ? 7 : p >= 0.6 ? 6 : p >= 0.4 ? 5 : 4;
              finish(lesson.skill === "l" || lesson.skill === "r" ? band : undefined);
            }}
          />
        )}

        {/* Transcript after reveal */}
        {showScript && lesson.script && (
          <div className="panel mt-6 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-lime">Transcript (Nội dung bài nghe)</p>
            <p className="mt-2 text-sm leading-7 text-mute">{lesson.script}</p>
          </div>
        )}

        {/* Speaking Box */}
        {lesson.kind === "speak" && lesson.speak && (
          <div className="panel mt-6 p-6">
            <SpeakBox cue={lesson.speak.cue} bullets={lesson.speak.bullets} onScored={(b) => finish(b)} />
            <button type="button" className="btn-ghost mt-4" onClick={() => finish()}>
              <CheckCircle2 className="h-4 w-4" /> Đánh dấu hoàn thành bài
            </button>
          </div>
        )}

        {/* Writing Box */}
        {lesson.kind === "write" && lesson.write && (
          <div className="panel mt-6 p-6">
            <WriteBox prompt={lesson.write.prompt} min={lesson.write.min} data={lesson.write.data} />
            <button type="button" className="btn-ghost mt-4" onClick={() => finish()}>
              <CheckCircle2 className="h-4 w-4" /> Đánh dấu hoàn thành bài
            </button>
          </div>
        )}

        {lesson.kind === "vocab" && !lesson.questions && (
          <button type="button" className="btn-lime mt-8 w-full sm:w-auto" onClick={() => finish()}>
            <CheckCircle2 className="h-4 w-4" /> Đã học xong — thêm vào bộ thẻ ôn SRS
          </button>
        )}

        {lesson.kind === "grammar" && !lesson.questions && (
          <button type="button" className="btn-lime mt-8 w-full sm:w-auto" onClick={() => finish()}>
            <CheckCircle2 className="h-4 w-4" /> Hoàn thành bài học
          </button>
        )}
      </article>

      <PlayBar
        minutes={lesson.minutes}
        audio={lesson.kind === "listen" ? lesson.script : undefined}
        answered={showQuiz ? filled : undefined}
        total={showQuiz ? lesson.questions!.length : undefined}
      />
    </>
  );
}
