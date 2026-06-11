import { useCallback, useEffect, useState } from "react";
import type { Lesson } from "../data/lessons";
import { useAppStore } from "../store/useAppStore";
import { playCorrect } from "../audio/synth";
import {
  BlowCard,
  ExplainCard,
  PartsCard,
  QuizCard,
  SongCard,
  TryCard,
} from "./LessonCards";

/** 레슨 카드 플레이어 — 좌우 넘김 + try/quiz 통과 게이트 + 진행도 저장 */
export default function LessonPlayer({
  lesson,
  onExit,
}: {
  lesson: Lesson;
  onExit: () => void;
}) {
  const savedPos = useAppStore((s) => s.lessonCardPos[lesson.id] ?? 0);
  const setLessonCardPos = useAppStore((s) => s.setLessonCardPos);
  const completeLesson = useAppStore((s) => s.completeLesson);
  const alreadyDone = useAppStore((s) => s.completedLessons.includes(lesson.id));

  const [idx, setIdx] = useState(Math.min(savedPos, lesson.cards.length - 1));
  const [passedSet, setPassedSet] = useState<Set<number>>(
    () => new Set(alreadyDone ? lesson.cards.map((_, i) => i) : []),
  );
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    setLessonCardPos(lesson.id, idx);
  }, [lesson.id, idx, setLessonCardPos]);

  const card = lesson.cards[idx];
  const needsPass = card.kind !== "explain";
  const passed = !needsPass || passedSet.has(idx);
  const onPass = useCallback(() => {
    setPassedSet((s) => new Set(s).add(idx));
  }, [idx]);

  const last = idx === lesson.cards.length - 1;
  const goNext = () => {
    if (!passed) return;
    if (last) {
      playCorrect();
      setCelebrate(true);
      completeLesson(lesson.id);
    } else {
      setIdx(idx + 1);
    }
  };

  if (celebrate) {
    return (
      <div className="text-center py-10 animate-popIn">
        <div className="text-7xl mb-4" aria-hidden>
          {lesson.emoji}
        </div>
        <h2 className="text-2xl font-extrabold mb-2">레슨 완료!</h2>
        <p className="text-subtext mb-1">{lesson.title}</p>
        {lesson.id === "L8" && (
          <p className="text-cobalt font-bold mb-4">
            ✨ 운지표에 반음(♯/♭)이 열렸어요!
          </p>
        )}
        <button
          type="button"
          onClick={onExit}
          className="mt-4 px-8 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[48px]"
        >
          목록으로
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fadeUp">
      <div className="flex items-center gap-2 mb-2">
        <button
          type="button"
          aria-label="레슨 나가기"
          onClick={onExit}
          className="w-10 h-10 rounded-xl bg-white shadow-card font-extrabold"
        >
          ←
        </button>
        <h2 className="font-extrabold truncate">
          {lesson.emoji} {lesson.title}
        </h2>
      </div>

      {/* 진행 점 */}
      <div
        className="flex justify-center gap-1.5 mb-3"
        aria-label={`카드 ${idx + 1}/${lesson.cards.length}`}
      >
        {lesson.cards.map((_, i) => (
          <span
            key={i}
            aria-hidden
            className={`h-2 rounded-full transition-all duration-200 ${
              i === idx
                ? "w-6 bg-cobalt"
                : i < idx || passedSet.has(i)
                  ? "w-2 bg-success"
                  : "w-2 bg-holeline"
            }`}
          />
        ))}
      </div>

      {/* key=카드 위치 — 연속된 같은 종류 카드에서 내부 상태가 이월되지 않도록 */}
      <div className="bg-white rounded-card shadow-card p-4 mb-3 min-h-[300px]">
        {card.kind === "explain" && (
          <ExplainCard key={idx} card={card} />
        )}
        {card.kind === "parts" && (
          <PartsCard key={idx} onPass={onPass} passed={passedSet.has(idx)} />
        )}
        {card.kind === "try" && (
          <TryCard key={idx} card={card} onPass={onPass} passed={passedSet.has(idx)} />
        )}
        {card.kind === "blow" && (
          <BlowCard key={idx} card={card} onPass={onPass} passed={passedSet.has(idx)} />
        )}
        {card.kind === "quiz" && (
          <QuizCard key={idx} card={card} onPass={onPass} passed={passedSet.has(idx)} />
        )}
        {card.kind === "song" && (
          <SongCard key={idx} card={card} onPass={onPass} passed={passedSet.has(idx)} />
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setIdx(Math.max(0, idx - 1))}
          disabled={idx === 0}
          className="px-5 py-3 rounded-xl bg-white shadow-card font-bold disabled:opacity-40 min-h-[48px]"
        >
          ← 이전
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={!passed}
          className={`flex-1 py-3 rounded-xl font-extrabold min-h-[48px] transition-colors duration-150 ${
            passed
              ? "bg-cobalt text-white"
              : "bg-holeline/40 text-subtext cursor-not-allowed"
          }`}
        >
          {last ? "레슨 완료! 🎉" : passed ? "다음 →" : "통과하면 다음으로"}
        </button>
      </div>
    </div>
  );
}
