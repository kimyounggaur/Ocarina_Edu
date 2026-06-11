import { useEffect, useMemo, useRef, useState } from "react";
import type { Fingering } from "../../data/notes";
import { playCorrect, playWrong } from "../../audio/synth";
import FingeringView from "../ocarina/FingeringView";
import { buildChoices, pickTarget } from "./practiceUtils";

const DURATION = 60;

/** ⏱ 타임어택 — 모드 B(운지→음)를 60초 무한 출제 */
export default function TimeAttack({
  pool,
  best,
  onFinish,
  onExit,
}: {
  pool: Fingering[];
  best: number;
  onFinish: (score: number) => void;
  onExit: () => void;
}) {
  const [remaining, setRemaining] = useState(DURATION);
  const [target, setTarget] = useState<Fingering>(() => pickTarget(pool));
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flash, setFlash] = useState<"ok" | "no" | null>(null);
  const [over, setOver] = useState(false);
  const scoreRef = useRef(0);
  const finishedRef = useRef(false);

  const choices = useMemo(() => buildChoices(target, pool), [target, pool]);

  useEffect(() => {
    const t = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          window.clearInterval(t);
          setOver(true);
          if (!finishedRef.current) {
            finishedRef.current = true;
            onFinish(scoreRef.current);
          }
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [onFinish]);

  const answer = (ok: boolean) => {
    if (over) return;
    if (ok) {
      playCorrect();
      setCombo((c) => {
        const n = c + 1;
        setScore((s) => {
          const v = s + 10 + (n >= 2 ? n * 2 : 0);
          scoreRef.current = v;
          return v;
        });
        return n;
      });
      setFlash("ok");
    } else {
      playWrong();
      setCombo(0);
      setFlash("no");
    }
    window.setTimeout(() => setFlash(null), 250);
    setTarget((prev) => pickTarget(pool, prev.id));
  };

  // 남은 시간 원형 게이지
  const R = 26;
  const C = 2 * Math.PI * R;
  const frac = remaining / DURATION;

  if (over) {
    const isRecord = score > best;
    return (
      <div className="text-center py-10 animate-popIn">
        <div className="text-6xl mb-3" aria-hidden>
          {isRecord ? "🏆" : "⏱"}
        </div>
        <h2 className="text-2xl font-extrabold">{score}점</h2>
        {isRecord ? (
          <p className="text-star font-extrabold mt-1 animate-popIn">
            ✨ 신기록 달성! (이전 {best}점)
          </p>
        ) : (
          <p className="text-subtext mt-1">최고 기록 {Math.max(best, score)}점</p>
        )}
        <button
          type="button"
          onClick={onExit}
          className="mt-6 px-8 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[48px]"
        >
          메뉴로
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fadeUp">
      <div className="flex items-center gap-3 mb-2">
        <button
          type="button"
          aria-label="타임어택 종료"
          onClick={onExit}
          className="w-10 h-10 rounded-xl bg-white shadow-card font-extrabold"
        >
          ←
        </button>
        <svg width="64" height="64" viewBox="0 0 64 64" role="timer" aria-label={`남은 시간 ${remaining}초`}>
          <circle cx="32" cy="32" r={R} fill="none" stroke="#EFE9DE" strokeWidth="7" />
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke={remaining <= 10 ? "#DC2626" : "#2E5AAC"}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - frac)}
            transform="rotate(-90 32 32)"
            className="transition-all duration-1000 ease-linear"
          />
          <text x="32" y="38" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2B2B2B">
            {remaining}
          </text>
        </svg>
        <div className="flex-1 text-right">
          <p className="text-2xl font-extrabold leading-none">{score}점</p>
          {combo >= 2 && (
            <p className="text-sm font-extrabold text-star">콤보 ×{combo} (+{combo * 2})</p>
          )}
        </div>
      </div>

      <div
        className={`bg-white rounded-card shadow-card p-4 transition-colors duration-200 ${
          flash === "ok" ? "ring-4 ring-success/60" : flash === "no" ? "ring-4 ring-red-400/60" : ""
        }`}
      >
        <h3 className="text-base font-extrabold text-center mb-1">
          이 운지는 무슨 음? (정답 +10, 콤보 +2/연속)
        </h3>
        <FingeringView closed={target.closed} half={target.half} hideBack />
        <div className="grid grid-cols-2 gap-2 mt-2">
          {choices.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => answer(c.id === target.id)}
              className="py-3 rounded-xl border border-holeline bg-white font-extrabold hover:border-cobalt min-h-[52px]"
            >
              {c.kor}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
