import { memo } from "react";
import { NOTES } from "../data/notes";

/** -50 ~ +50 cent 가로 게이지 + 바늘. |cents| ≤ 15 = 초록 성공 구간 */
function TunerGaugeInner({
  cents,
  freq,
}: {
  /** 목표 음 대비 어긋남(cent). null = 무음 */
  cents: number | null;
  freq: number | null;
}) {
  const clamped = cents === null ? 0 : Math.max(-50, Math.min(50, cents));
  const pos = ((clamped + 50) / 100) * 100; // 0~100%
  const inZone = cents !== null && Math.abs(cents) <= 15;

  // 감지된 주파수와 가장 가까운 음이름
  let detected = "—";
  if (freq !== null) {
    const midi = Math.round(69 + 12 * Math.log2(freq / 440));
    const note = NOTES.find((n) => n.midi === midi);
    detected = note ? note.kor : `${freq.toFixed(0)}Hz`;
  }

  return (
    <div
      role="meter"
      aria-label={
        cents === null
          ? "소리 감지 대기 중"
          : `음정 어긋남 ${Math.round(cents)}센트${inZone ? " (성공 구간)" : ""}`
      }
      aria-valuemin={-50}
      aria-valuemax={50}
      aria-valuenow={cents === null ? undefined : Math.round(clamped)}
    >
      <div className="relative h-9 rounded-full bg-bisque overflow-hidden border border-holeline/40">
        {/* 성공 구간(±15c) */}
        <div
          className="absolute inset-y-0 bg-success/25"
          style={{ left: "35%", width: "30%" }}
        />
        <div className="absolute inset-y-0 left-1/2 w-px bg-subtext/40" />
        {/* 바늘 */}
        {cents !== null && (
          <div
            className={`absolute top-1 bottom-1 w-1.5 rounded-full transition-all duration-100 ${
              inZone ? "bg-success" : "bg-star"
            }`}
            style={{ left: `calc(${pos}% - 3px)` }}
          />
        )}
        {cents === null && (
          <p className="absolute inset-0 flex items-center justify-center text-xs font-bold text-subtext">
            불어 보세요…
          </p>
        )}
      </div>
      <div className="flex justify-between text-[10px] font-bold text-subtext mt-0.5 px-1">
        <span>낮음 -50</span>
        <span className={inZone ? "text-success" : ""}>감지: {detected}</span>
        <span>+50 높음</span>
      </div>
    </div>
  );
}

const TunerGauge = memo(TunerGaugeInner);
export default TunerGauge;
