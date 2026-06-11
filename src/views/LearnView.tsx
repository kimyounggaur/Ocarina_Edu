import { useState } from "react";
import { LESSONS, type Lesson } from "../data/lessons";
import { useAppStore } from "../store/useAppStore";
import LessonPlayer from "../components/LessonPlayer";

export default function LearnView() {
  const completed = useAppStore((s) => s.completedLessons);
  const unlockAll = useAppStore((s) => s.settings.unlockAllLessons);
  const [active, setActive] = useState<Lesson | null>(null);

  if (active) {
    return (
      <section aria-label="레슨 진행">
        <LessonPlayer lesson={active} onExit={() => setActive(null)} />
      </section>
    );
  }

  const isUnlocked = (i: number) =>
    unlockAll || i === 0 || completed.includes(LESSONS[i - 1].id);

  return (
    <section aria-label="배우기">
      <h1 className="text-2xl font-extrabold mt-2 mb-1">📚 배우기</h1>
      <p className="text-sm text-subtext mb-4">
        잡는 법부터 반음까지 — 차근차근 10개 레슨 ({completed.length}/
        {LESSONS.length} 완료)
      </p>

      <ol className="space-y-2.5">
        {LESSONS.map((lesson, i) => {
          const done = completed.includes(lesson.id);
          const unlocked = isUnlocked(i);
          return (
            <li key={lesson.id}>
              <button
                type="button"
                disabled={!unlocked}
                onClick={() => setActive(lesson)}
                aria-label={`${lesson.title} ${done ? "(완료)" : unlocked ? "" : "(잠김)"}`}
                className={`w-full flex items-center gap-3 bg-white rounded-card shadow-card px-4 py-3 text-left transition-transform duration-150 min-h-[64px] ${
                  unlocked
                    ? "hover:shadow-lift active:scale-[0.99]"
                    : "opacity-55 cursor-not-allowed"
                }`}
              >
                <span className="text-3xl" aria-hidden>
                  {unlocked ? lesson.emoji : "🔒"}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block font-extrabold truncate">
                    <span className="text-cobalt mr-1.5">{lesson.id}</span>
                    {lesson.title}
                  </span>
                  <span className="block text-xs text-subtext truncate">
                    {unlocked ? lesson.summary : "직전 레슨을 완료하면 열려요"}
                  </span>
                </span>
                {done && (
                  <span
                    className="shrink-0 w-7 h-7 rounded-full bg-success text-white text-sm font-extrabold flex items-center justify-center"
                    aria-hidden
                  >
                    ✓
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>

      <p className="text-xs text-subtext mt-4">
        💡 순서대로 여는 게 기본이에요. 설정의 "레슨 잠금 해제"로 전체를 열 수
        있어요.
      </p>
    </section>
  );
}
