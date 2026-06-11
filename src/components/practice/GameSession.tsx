import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Fingering } from "../../data/notes";
import { NOTE_MAP } from "../../data/notes";
import { ALL_HOLE_IDS, type HoleId } from "../../data/holes";
import { playCorrect, playWrong, playNote } from "../../audio/synth";
import FingeringView from "../ocarina/FingeringView";
import {
  buildChoices,
  pickTarget,
  type SetResult,
} from "./practiceUtils";

const TOTAL = 10;

type Phase = "answer" | "correctFx" | "wrongMark" | "wrongDemo";

export default function GameSession({
  mode,
  pool,
  refTone = false,
  onFinish,
  onExit,
}: {
  mode: "A" | "B" | "C";
  pool: Fingering[];
  refTone?: boolean;
  onFinish: (r: SetResult) => void;
  onExit: () => void;
}) {
  const [q, setQ] = useState(0);
  const [target, setTarget] = useState<Fingering>(() => pickTarget(pool));
  const [phase, setPhase] = useState<Phase>("answer");
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [shake, setShake] = useState(false);
  const [closed, setClosed] = useState<HoleId[]>([]);
  const [errorHoles, setErrorHoles] = useState<HoleId[]>([]);
  const [replaysLeft, setReplaysLeft] = useState(2);
  const startRef = useRef(Date.now());
  const timers = useRef<number[]>([]);

  const choices = useMemo(
    () => (mode === "A" ? [] : buildChoices(target, pool)),
    [mode, target, pool],
  );

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  // 모드 C: 문제 시작 시 (기준음 →) 문제음 자동 재생
  useEffect(() => {
    if (mode !== "C") return;
    setReplaysLeft(2);
    if (refTone) {
      playNote(NOTE_MAP["do"].midi, 0.7);
      later(() => playNote(target.midi, 1.1), 900);
    } else {
      later(() => playNote(target.midi, 1.1), 250);
    }
    // eslint 불필요 — target 변경 시에만
  }, [mode, target, refTone]); // eslint-disable-line react-hooks/exhaustive-deps

  const nextQuestion = useCallback(() => {
    if (q + 1 >= TOTAL) {
      onFinish({
        mode,
        total: TOTAL,
        correct: correctRef.current,
        maxCombo: maxComboRef.current,
        elapsedSec: Math.round((Date.now() - startRef.current) / 1000),
        wrongNoteIds: wrongRef.current,
      });
      return;
    }
    setQ((v) => v + 1);
    setTarget((prev) => pickTarget(pool, prev.id));
    setPhase("answer");
    setClosed([]);
    setErrorHoles([]);
  }, [q, pool, mode, onFinish]);

  // 최신 집계를 onFinish에서 안전하게 읽기 위한 ref 미러
  const correctRef = useRef(0);
  const maxComboRef = useRef(0);
  const wrongRef = useRef<string[]>([]);
  useEffect(() => {
    correctRef.current = correct;
    maxComboRef.current = maxCombo;
    wrongRef.current = wrongIds;
  }, [correct, maxCombo, wrongIds]);

  const startDemo = useCallback(() => {
    setPhase("wrongDemo");
    // 정답을 운지+소리로 2초간 자동 시연 후 다음 문제
    later(() => playNote(target.midi, 1.2), 350);
    later(nextQuestion, 2150);
  }, [target.midi, nextQuestion]);

  const judge = (isCorrect: boolean) => {
    if (phase !== "answer") return;
    if (isCorrect) {
      playCorrect();
      setCorrect((c) => c + 1);
      setCombo((c) => {
        const n = c + 1;
        setMaxCombo((m) => Math.max(m, n));
        return n;
      });
      setPhase("correctFx");
      later(nextQuestion, 700);
    } else {
      playWrong();
      setShake(true);
      later(() => setShake(false), 500);
      setCombo(0);
      setWrongIds((w) => [...w, target.id]);
      if (mode === "A") {
        // 잘못 짚은 구멍을 빨간 테두리로 1초 보여준 뒤 정답 시연
        setPhase("wrongMark");
        later(startDemo, 1100);
      } else {
        startDemo();
      }
    }
  };

  const submitA = () => {
    const tset = new Set(target.closed);
    const ok = closed.length === tset.size && closed.every((h) => tset.has(h));
    if (!ok) {
      const wrong = ALL_HOLE_IDS.filter(
        (h) => new Set(closed).has(h) !== tset.has(h),
      );
      setErrorHoles(wrong);
    }
    judge(ok);
  };

  const title =
    mode === "A"
      ? `『${target.kor}』를 짚어 보세요`
      : mode === "B"
        ? "이 운지는 무슨 음일까요?"
        : "방금 들린 음은 무엇일까요?";

  return (
    <div className={`animate-fadeUp ${shake ? "animate-cardShake" : ""}`}>
      <div className="flex items-center gap-2 mb-2">
        <button
          type="button"
          aria-label="연습 종료"
          onClick={onExit}
          className="w-10 h-10 rounded-xl bg-white shadow-card font-extrabold"
        >
          ←
        </button>
        <div className="flex-1 h-2.5 rounded-full bg-white overflow-hidden shadow-inner">
          <div
            className="h-full bg-cobalt transition-all duration-300"
            style={{ width: `${(q / TOTAL) * 100}%` }}
          />
        </div>
        <span className="text-sm font-extrabold text-subtext">
          {q + 1}/{TOTAL}
        </span>
        {combo >= 2 && (
          <span className="text-sm font-extrabold text-star animate-popIn">
            콤보 ×{combo}
          </span>
        )}
      </div>

      <div className="bg-white rounded-card shadow-card p-4">
        <h3 className="text-lg font-extrabold text-center mb-2">{title}</h3>

        {mode === "A" && (
          <>
            <div className="flex justify-center mb-2">
              <button
                type="button"
                onClick={() => playNote(target.midi)}
                className="px-4 py-2 rounded-full bg-cobalt-soft text-cobalt text-sm font-bold min-h-[40px]"
              >
                🔊 {target.kor} 소리 듣기
              </button>
            </div>
            <FingeringView
              closed={phase === "wrongDemo" ? target.closed : closed}
              half={phase === "wrongDemo" ? target.half : undefined}
              interactive={phase === "answer"}
              onToggleHole={(id) =>
                setClosed((p) =>
                  p.includes(id) ? p.filter((h) => h !== id) : [...p, id],
                )
              }
              errorHoles={phase === "wrongMark" ? errorHoles : []}
              showFingerLabels
            />
            {phase === "answer" && (
              <button
                type="button"
                onClick={submitA}
                className="w-full mt-3 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[48px]"
              >
                확인
              </button>
            )}
          </>
        )}

        {mode === "B" && (
          <FingeringView
            note={phase === "wrongDemo" ? target : undefined}
            closed={phase === "wrongDemo" ? undefined : target.closed}
            half={phase === "wrongDemo" ? undefined : target.half}
          />
        )}

        {mode === "C" && (
          <div className="text-center py-4">
            <div className="text-6xl mb-3" aria-hidden>
              👂
            </div>
            {phase === "wrongDemo" ? (
              <FingeringView note={target} hideBack />
            ) : (
              <button
                type="button"
                disabled={replaysLeft <= 0}
                onClick={() => {
                  setReplaysLeft((r) => r - 1);
                  playNote(target.midi, 1.1);
                }}
                className="px-5 py-3 rounded-xl bg-cobalt-soft text-cobalt font-bold disabled:opacity-40 min-h-[48px]"
              >
                🔁 다시 듣기 ({replaysLeft}회 남음)
              </button>
            )}
          </div>
        )}

        {(mode === "B" || mode === "C") && phase !== "wrongDemo" && (
          <div className="grid grid-cols-2 gap-2 mt-3">
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => judge(c.id === target.id)}
                className="py-3 rounded-xl border border-holeline bg-white font-extrabold text-[15px] hover:border-cobalt min-h-[52px]"
              >
                {c.kor}
                <span className="block text-[10px] font-bold text-subtext">
                  {c.eng.split("/")[0]}
                </span>
              </button>
            ))}
          </div>
        )}

        <div aria-live="polite" className="min-h-[28px] mt-2 text-center">
          {phase === "correctFx" && (
            <p className="text-success font-extrabold animate-popIn">정답! 🎉</p>
          )}
          {phase === "wrongMark" && (
            <p className="text-red-600 font-extrabold">
              🔴 빨간 테두리가 잘못 짚은 구멍이에요
            </p>
          )}
          {phase === "wrongDemo" && (
            <p className="text-red-600 font-extrabold">
              정답은 ★{target.kor}★ — 운지를 잘 봐 두세요
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
