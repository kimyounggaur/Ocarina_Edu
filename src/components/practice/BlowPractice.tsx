import { useCallback, useEffect, useRef, useState } from "react";
import type { Fingering } from "../../data/notes";
import { centsOff, PitchDetector, type PitchStatus } from "../../audio/pitchDetect";
import { playCorrect, playNote } from "../../audio/synth";
import FingeringView from "../ocarina/FingeringView";
import TunerGauge from "../TunerGauge";

const HOLD_MS = 600; // 성공 구간 0.6초 유지 시 통과
const TOLERANCE = 15; // ±15 cent

/** 🎤 직접 불기 — 실제 오카리나 소리를 듣고 음정 판정 */
export default function BlowPractice({
  course,
  onExit,
}: {
  course: Fingering[];
  onExit: () => void;
}) {
  const [status, setStatus] = useState<PitchStatus>("idle");
  const [idx, setIdx] = useState(0);
  const [freq, setFreq] = useState<number | null>(null);
  const [holdPct, setHoldPct] = useState(0);
  const [passedFx, setPassedFx] = useState(false);
  const [finished, setFinished] = useState(false);

  const detectorRef = useRef<PitchDetector | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const idxRef = useRef(0);
  const lockRef = useRef(false);

  const target = course[Math.min(idx, course.length - 1)];
  const targetRef = useRef(target);
  targetRef.current = target;
  idxRef.current = idx;

  const cents =
    freq !== null ? centsOff(freq, targetRef.current.midi) : null;

  const advance = useCallback(() => {
    if (lockRef.current) return;
    lockRef.current = true;
    playCorrect();
    setPassedFx(true);
    holdStartRef.current = null;
    setHoldPct(0);
    window.setTimeout(() => {
      setPassedFx(false);
      lockRef.current = false;
      if (idxRef.current + 1 >= course.length) {
        setFinished(true);
        detectorRef.current?.stop();
        setStatus("idle");
      } else {
        setIdx(idxRef.current + 1);
      }
    }, 900);
  }, [course.length]);

  const startMic = async () => {
    if (!PitchDetector.supported() || !window.isSecureContext) {
      setStatus("error");
      return;
    }
    setStatus("requesting");
    const det = new PitchDetector();
    detectorRef.current = det;
    det.onPitch = (f) => {
      setFreq(f);
      if (lockRef.current) return;
      const t = targetRef.current;
      const ok = f !== null && Math.abs(centsOff(f, t.midi)) <= TOLERANCE;
      const now = performance.now();
      if (ok) {
        if (holdStartRef.current === null) holdStartRef.current = now;
        const held = now - holdStartRef.current;
        setHoldPct(Math.min(100, (held / HOLD_MS) * 100));
        if (held >= HOLD_MS) advance();
      } else {
        holdStartRef.current = null;
        setHoldPct(0);
      }
    };
    try {
      await det.start();
      setStatus("active");
    } catch (e) {
      det.stop();
      setStatus(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "denied"
          : "error",
      );
    }
  };

  // 페이지 이탈 시 마이크 스트림 반드시 해제
  useEffect(() => () => detectorRef.current?.stop(), []);

  return (
    <div className="animate-fadeUp">
      <div className="flex items-center gap-2 mb-2">
        <button
          type="button"
          aria-label="직접 불기 종료"
          onClick={() => {
            detectorRef.current?.stop();
            onExit();
          }}
          className="w-10 h-10 rounded-xl bg-white shadow-card font-extrabold"
        >
          ←
        </button>
        <h2 className="font-extrabold">🎤 직접 불기</h2>
        {status === "active" && (
          <span className="ml-auto text-xs font-bold text-success">● 듣는 중</span>
        )}
      </div>

      {status === "idle" && !finished && (
        <div className="bg-white rounded-card shadow-card p-5 text-center">
          <div className="text-5xl mb-3" aria-hidden>🎤</div>
          <h3 className="font-extrabold text-lg mb-2">마이크 사용 안내</h3>
          <p className="text-sm text-ink/85 leading-relaxed mb-1">
            실제 오카리나를 불면 앱이 음을 듣고 맞는지 알려줘요.
          </p>
          <p className="text-sm font-bold text-cobalt mb-4">
            소리는 기기 안에서만 분석되고
            <br />
            어디에도 저장·전송되지 않아요.
          </p>
          {!window.isSecureContext && (
            <p className="text-xs text-red-600 font-bold mb-3">
              ⚠ 이 기능은 HTTPS(또는 localhost)에서만 동작해요.
            </p>
          )}
          <button
            type="button"
            onClick={startMic}
            className="px-8 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[48px]"
          >
            마이크 켜고 시작
          </button>
        </div>
      )}

      {status === "requesting" && (
        <p className="text-center text-subtext py-8">마이크 권한을 기다리는 중…</p>
      )}

      {(status === "denied" || status === "error") && (
        <div className="bg-white rounded-card shadow-card p-5 text-center">
          <div className="text-4xl mb-2" aria-hidden>🚫</div>
          <p className="font-extrabold mb-1">
            {status === "denied"
              ? "마이크 권한이 거부되었어요"
              : "이 환경에서는 마이크를 쓸 수 없어요"}
          </p>
          <p className="text-sm text-subtext mb-4">
            {status === "denied"
              ? "브라우저 주소창의 자물쇠 아이콘에서 마이크 권한을 허용한 뒤 다시 시도해 주세요. 이 모드만 꺼지고 다른 연습은 모두 쓸 수 있어요."
              : "HTTPS 접속(또는 localhost)과 마이크 지원 브라우저가 필요해요. 다른 연습 모드는 모두 쓸 수 있어요."}
          </p>
          <button
            type="button"
            onClick={onExit}
            className="px-6 py-3 rounded-xl bg-bisque font-bold min-h-[44px]"
          >
            메뉴로 돌아가기
          </button>
        </div>
      )}

      {finished && (
        <div className="bg-white rounded-card shadow-card p-6 text-center animate-popIn">
          <div className="text-6xl mb-3" aria-hidden>🏆</div>
          <h3 className="text-xl font-extrabold mb-1">코스 완주!</h3>
          <p className="text-sm text-subtext mb-4">
            {course.length}개 음을 실제 소리로 모두 통과했어요.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="px-8 py-3 rounded-xl bg-cobalt text-white font-extrabold min-h-[48px]"
          >
            메뉴로
          </button>
        </div>
      )}

      {status === "active" && !finished && (
        <div className={`bg-white rounded-card shadow-card p-4 ${passedFx ? "ring-4 ring-success/60" : ""}`}>
          <div className="flex items-baseline justify-between mb-1">
            <p className="text-2xl font-extrabold">
              {target.kor}
              <span className="ml-1.5 text-sm text-subtext font-bold">
                {target.eng.split("/")[0]}
              </span>
            </p>
            <span className="text-xs font-bold text-subtext">
              {idx + 1}/{course.length}
            </span>
          </div>
          <FingeringView note={target} hideBack />
          <div className="mt-3">
            <TunerGauge cents={cents} freq={freq} />
            {/* 유지 게이지 — 0.6초 */}
            <div className="h-1.5 rounded-full bg-bisque mt-2 overflow-hidden">
              <div
                className="h-full bg-success transition-all duration-75"
                style={{ width: `${holdPct}%` }}
              />
            </div>
            <p className="text-center text-xs font-bold mt-1.5 text-subtext" aria-live="polite">
              {passedFx
                ? "통과! 다음 음으로 🎉"
                : "초록 구간에서 0.6초 유지하면 통과"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => playNote(target.midi)}
            className="w-full mt-2 py-2.5 rounded-xl bg-cobalt-soft text-cobalt text-sm font-bold min-h-[44px]"
          >
            🔊 목표 음 미리 듣기
          </button>
        </div>
      )}
    </div>
  );
}
