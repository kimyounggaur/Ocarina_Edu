import { useState } from "react";
import { NOTE_MAP } from "../../data/notes";
import { playNote } from "../../audio/synth";
import FingeringView from "../ocarina/FingeringView";
import type { SetResult } from "./practiceUtils";

/** 세트 결과 화면 — 정확도·시간·콤보 + 틀린 문제 다시 보기 */
export default function ResultScreen({
  result,
  best,
  isNewBest,
  onRetry,
  onExit,
}: {
  result: SetResult;
  best: number;
  isNewBest: boolean;
  onRetry: () => void;
  onExit: () => void;
}) {
  const [reviewOpen, setReviewOpen] = useState(false);
  const acc = Math.round((result.correct / result.total) * 100);
  const uniqueWrong = [...new Set(result.wrongNoteIds)];

  return (
    <div className="animate-fadeUp">
      <div className="bg-white rounded-card shadow-card p-5 text-center">
        <div className="text-5xl mb-2" aria-hidden>
          {acc === 100 ? "🏆" : acc >= 70 ? "🎉" : "💪"}
        </div>
        <h2 className="text-xl font-extrabold mb-3">
          {acc === 100 ? "완벽해요!" : acc >= 70 ? "잘했어요!" : "조금만 더!"}
        </h2>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="bg-bisque rounded-xl py-2.5">
            <p className="text-2xl font-extrabold text-cobalt">{acc}%</p>
            <p className="text-[11px] text-subtext font-bold">정확도</p>
          </div>
          <div className="bg-bisque rounded-xl py-2.5">
            <p className="text-2xl font-extrabold">{result.elapsedSec}초</p>
            <p className="text-[11px] text-subtext font-bold">소요 시간</p>
          </div>
          <div className="bg-bisque rounded-xl py-2.5">
            <p className="text-2xl font-extrabold text-star">×{result.maxCombo}</p>
            <p className="text-[11px] text-subtext font-bold">최고 콤보</p>
          </div>
        </div>
        {isNewBest ? (
          <p className="text-star font-extrabold animate-popIn">✨ 모드 최고 기록 갱신!</p>
        ) : (
          <p className="text-xs text-subtext">이 모드 최고 기록: {best}%</p>
        )}
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[48px]"
          >
            한 번 더!
          </button>
          <button
            type="button"
            onClick={onExit}
            className="px-5 py-3 rounded-xl bg-bisque font-bold min-h-[48px]"
          >
            메뉴로
          </button>
        </div>
      </div>

      {uniqueWrong.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setReviewOpen((v) => !v)}
            className="w-full py-3 rounded-xl bg-white shadow-card font-extrabold min-h-[48px]"
          >
            📖 틀린 문제 다시 보기 ({uniqueWrong.length}) {reviewOpen ? "▲" : "▼"}
          </button>
          {reviewOpen && (
            <ul className="space-y-2.5 mt-2">
              {uniqueWrong.map((id) => {
                const n = NOTE_MAP[id];
                return (
                  <li key={id} className="bg-white rounded-card shadow-card p-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-extrabold">
                        {n.kor}
                        <span className="ml-1.5 text-xs text-subtext">
                          {n.eng.split("/")[0]}
                        </span>
                      </p>
                      <button
                        type="button"
                        aria-label={`${n.kor} 소리 재생`}
                        onClick={() => playNote(n.midi)}
                        className="w-10 h-10 rounded-full bg-cobalt text-white"
                      >
                        ▶
                      </button>
                    </div>
                    <FingeringView note={n} hideBack />
                    <p className="text-xs text-subtext mt-1.5">💡 {n.tip}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
