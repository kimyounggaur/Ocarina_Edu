import { useMemo, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import GameSession from "../components/practice/GameSession";
import TimeAttack from "../components/practice/TimeAttack";
import ResultScreen from "../components/practice/ResultScreen";
import BlowPractice from "../components/practice/BlowPractice";
import {
  buildPool,
  SCOPE_LABELS,
  type PracticeScope,
  type SetResult,
} from "../components/practice/practiceUtils";

type Screen =
  | { kind: "menu" }
  | { kind: "game"; mode: "A" | "B" | "C" }
  | { kind: "timeattack" }
  | { kind: "blow" }
  | { kind: "result"; result: SetResult; best: number; isNewBest: boolean };

const MODES = [
  { mode: "A" as const, emoji: "🎯", title: "운지 만들기", desc: "음을 보고 구멍을 직접 짚기" },
  { mode: "B" as const, emoji: "🃏", title: "음 맞히기", desc: "운지 그림 보고 4지선다" },
  { mode: "C" as const, emoji: "👂", title: "귀 트기", desc: "소리만 듣고 음 맞히기" },
];

export default function PracticeView() {
  const completedLessons = useAppStore((s) => s.completedLessons);
  const records = useAppStore((s) => s.records);
  const report = useAppStore((s) => s.reportPracticeResult);

  const [screen, setScreen] = useState<Screen>({ kind: "menu" });
  const [scope, setScope] = useState<PracticeScope>("learned");
  const [refTone, setRefTone] = useState(false);
  const [lastMode, setLastMode] = useState<"A" | "B" | "C">("A");

  const pool = useMemo(
    () => buildPool(scope, completedLessons),
    [scope, completedLessons],
  );
  // 귀 트기는 온음 위주(기본) — 반음 포함을 고르면 그대로 존중
  const poolC = useMemo(
    () => buildPool(scope === "all" ? "all" : "natural", completedLessons),
    [scope, completedLessons],
  );

  const finishSet = (r: SetResult) => {
    const acc = Math.round((r.correct / r.total) * 100);
    const prevBest = records.bestByMode[r.mode] ?? 0;
    report(r.mode, acc);
    setScreen({
      kind: "result",
      result: r,
      best: Math.max(prevBest, acc),
      isNewBest: acc > prevBest,
    });
  };

  if (screen.kind === "game") {
    return (
      <section aria-label="연습 게임">
        <GameSession
          mode={screen.mode}
          pool={screen.mode === "C" ? poolC : pool}
          refTone={screen.mode === "C" ? refTone : false}
          onFinish={finishSet}
          onExit={() => setScreen({ kind: "menu" })}
        />
      </section>
    );
  }
  if (screen.kind === "blow") {
    // 배운 온음을 낮은 음부터 차례로 (출제 범위 설정 공유)
    const course = pool.filter((n) => n.accidental === null);
    return (
      <section aria-label="직접 불기">
        <BlowPractice
          course={course.length > 0 ? course : poolC}
          onExit={() => setScreen({ kind: "menu" })}
        />
      </section>
    );
  }
  if (screen.kind === "timeattack") {
    const best = records.bestByMode["timeattack"] ?? 0;
    return (
      <section aria-label="타임어택">
        <TimeAttack
          pool={pool}
          best={best}
          onFinish={(score) => report("timeattack", score)}
          onExit={() => setScreen({ kind: "menu" })}
        />
      </section>
    );
  }
  if (screen.kind === "result") {
    return (
      <section aria-label="연습 결과">
        <ResultScreen
          result={screen.result}
          best={screen.best}
          isNewBest={screen.isNewBest}
          onRetry={() => setScreen({ kind: "game", mode: lastMode })}
          onExit={() => setScreen({ kind: "menu" })}
        />
      </section>
    );
  }

  return (
    <section aria-label="연습">
      <h1 className="text-2xl font-extrabold mt-2 mb-1">🎮 연습</h1>
      <div className="flex items-center gap-3 text-sm mb-4">
        <span className="font-bold text-star">
          🔥 연속 {records.streakDays}일째
        </span>
        <span className="text-subtext">
          출제 풀 {pool.length}음
        </span>
      </div>

      {/* 출제 범위 */}
      <div className="bg-white rounded-card shadow-card p-3 mb-3">
        <p className="text-xs font-extrabold text-subtext mb-2">출제 범위</p>
        <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="출제 범위">
          {(Object.keys(SCOPE_LABELS) as PracticeScope[]).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={scope === s}
              onClick={() => setScope(s)}
              className={`py-2.5 rounded-xl text-[13px] font-bold border min-h-[44px] ${
                scope === s
                  ? "bg-cobalt text-white border-cobalt"
                  : "bg-white border-holeline"
              }`}
            >
              {SCOPE_LABELS[s]}
            </button>
          ))}
        </div>
        {scope === "learned" && (
          <p className="text-[11px] text-subtext mt-1.5">
            레슨을 완료할수록 출제 음이 늘어나요 (부족하면 기본 음으로 채워요)
          </p>
        )}
      </div>

      {/* 모드 카드 */}
      <div className="space-y-2.5">
        {MODES.map((m) => (
          <div key={m.mode} className="bg-white rounded-card shadow-card px-4 py-3">
            <button
              type="button"
              onClick={() => {
                setLastMode(m.mode);
                setScreen({ kind: "game", mode: m.mode });
              }}
              className="w-full flex items-center gap-3 text-left min-h-[52px]"
            >
              <span className="text-3xl" aria-hidden>{m.emoji}</span>
              <span className="flex-1">
                <span className="block font-extrabold">{m.title}</span>
                <span className="block text-xs text-subtext">{m.desc}</span>
              </span>
              <span className="text-right shrink-0">
                <span className="block text-lg font-extrabold text-cobalt">
                  {records.bestByMode[m.mode] ?? 0}%
                </span>
                <span className="block text-[10px] text-subtext font-bold">최고</span>
              </span>
            </button>
            {m.mode === "C" && (
              <label className="flex items-center gap-2 mt-1 pt-2 border-t border-bisque text-xs font-bold text-subtext cursor-pointer">
                <input
                  type="checkbox"
                  checked={refTone}
                  onChange={(e) => setRefTone(e.target.checked)}
                  className="w-4 h-4 accent-cobalt"
                />
                기준음 듣기 — 문제 전에 항상 '도'를 먼저 들려줘요 (상대음감 훈련)
              </label>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={() => setScreen({ kind: "blow" })}
          className="w-full flex items-center gap-3 bg-white rounded-card shadow-card px-4 py-3 text-left min-h-[64px]"
        >
          <span className="text-3xl" aria-hidden>🎤</span>
          <span className="flex-1">
            <span className="block font-extrabold">직접 불기</span>
            <span className="block text-xs text-subtext">
              실제 오카리나를 불면 음정을 판정해요 (마이크 필요)
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setScreen({ kind: "timeattack" })}
          className="w-full flex items-center gap-3 bg-gradient-to-r from-cobalt to-cobalt-dark text-white rounded-card shadow-lift px-4 py-3 text-left min-h-[64px]"
        >
          <span className="text-3xl" aria-hidden>⏱</span>
          <span className="flex-1">
            <span className="block font-extrabold">타임어택 60초</span>
            <span className="block text-xs opacity-80">운지→음 무한 출제, 콤보 보너스!</span>
          </span>
          <span className="text-right shrink-0">
            <span className="block text-lg font-extrabold">
              {records.bestByMode["timeattack"] ?? 0}점
            </span>
            <span className="block text-[10px] opacity-80 font-bold">최고</span>
          </span>
        </button>
      </div>
    </section>
  );
}
