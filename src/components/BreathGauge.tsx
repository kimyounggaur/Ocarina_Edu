import { memo } from "react";

/** 입김 세기 게이지 — 5칸 막대, note.breath만큼 채움 */
function BreathGaugeInner({ breath }: { breath: number }) {
  return (
    <div
      role="img"
      aria-label={`입김 세기 ${breath}단계 (1 여리게 ~ 5 세게)`}
      className="flex flex-col items-center gap-0.5"
    >
      <span className="text-[10px] font-bold text-subtext">입김</span>
      <div className="flex items-end gap-[3px]">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            aria-hidden
            className={`w-[7px] rounded-sm transition-colors duration-150 ${
              i <= breath ? "bg-cobalt" : "bg-holeline/50"
            }`}
            style={{ height: `${8 + i * 4}px` }}
          />
        ))}
      </div>
      <span className="text-[10px] text-subtext leading-none">
        {breath <= 2 ? "여리게" : breath >= 4 ? "세게" : "보통"}
      </span>
    </div>
  );
}

const BreathGauge = memo(BreathGaugeInner);
export default BreathGauge;
