import { memo, useMemo } from "react";
import type { HoleId } from "../../data/holes";
import { changedHoles, type Fingering } from "../../data/notes";
import OcarinaSvg from "./OcarinaSvg";
import AnimatedFingerLayer from "./AnimatedFingerLayer";

export interface FingeringViewProps {
  /** 표시할 음 — closed를 직접 줄 때는 생략 */
  note?: Fingering | null;
  /** 직전 음 — 상태가 변한 구멍만 펄스 강조 */
  prevNote?: Fingering | null;
  /** 탐구·문제풀이용: 음 대신 구멍 집합을 직접 지정 */
  closed?: HoleId[];
  half?: HoleId[];
  /** closed 직접 지정 모드에서 힌트로 펄스시킬 구멍 (예: 움직여야 할 손가락) */
  hintChanged?: HoleId[];
  /** hintChanged 펄스 재생 키 */
  hintKey?: string;
  interactive?: boolean;
  onToggleHole?: (id: HoleId) => void;
  showFingerLabels?: boolean;
  errorHoles?: HoleId[];
  /** 손가락이 구멍을 누르고 떼는 SVG 오버레이 */
  showHandGuide?: boolean;
  /** 뒷면 카드 숨김 (좁은 화면 보조용) */
  hideBack?: boolean;
  className?: string;
}

/**
 * 앞면(크게) + 뒷면(작게, 우측 하단에 살짝 겹친 카드) 조합 컴포넌트.
 * note와 prevNote를 받아 changed(대칭차집합)를 내부에서 계산한다.
 */
function FingeringViewInner({
  note,
  prevNote,
  closed,
  half,
  hintChanged,
  hintKey,
  interactive = false,
  onToggleHole,
  showFingerLabels = false,
  errorHoles,
  showHandGuide = false,
  hideBack = false,
  className,
}: FingeringViewProps) {
  const effClosed = closed ?? note?.closed ?? [];
  const effHalf = half ?? note?.half ?? [];

  const noteChanged = useMemo(
    () => (note ? changedHoles(prevNote, note) : []),
    [note, prevNote],
  );
  const changed = closed ? (hintChanged ?? []) : noteChanged;

  const pulseKey = closed ? hintKey : note?.id;

  return (
    <div className={`relative ${className ?? ""}`}>
      <div>
        <span className="inline-block text-xs font-bold text-subtext bg-bisque rounded-full px-2.5 py-0.5 mb-1">
          앞면
        </span>
        <div className="relative">
          <OcarinaSvg
            side="front"
            closed={effClosed}
            half={effHalf}
            changed={changed}
            interactive={interactive}
            onToggleHole={onToggleHole}
            showFingerLabels={showFingerLabels}
            pulseKey={pulseKey}
            errorHoles={errorHoles}
            className="w-full h-auto"
          />
          {showHandGuide && (
            <AnimatedFingerLayer
              side="front"
              closed={effClosed}
              half={effHalf}
              changed={changed}
              pulseKey={pulseKey}
            />
          )}
        </div>
      </div>
      {!hideBack && (
        <div className="relative z-10 w-[46%] ml-auto -mt-[7%] bg-white rounded-xl shadow-lift border border-bisque p-1.5">
          <span className="inline-block text-xs font-bold text-subtext bg-bisque rounded-full px-2.5 py-0.5">
            뒷면
          </span>
          <div className="relative">
            <OcarinaSvg
              side="back"
              closed={effClosed}
              half={effHalf}
              changed={changed}
              interactive={interactive}
              onToggleHole={onToggleHole}
              showFingerLabels={showFingerLabels}
              pulseKey={pulseKey}
              errorHoles={errorHoles}
              className="w-full h-auto"
            />
            {showHandGuide && (
              <AnimatedFingerLayer
                side="back"
                closed={effClosed}
                half={effHalf}
                changed={changed}
                pulseKey={pulseKey}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const FingeringView = memo(FingeringViewInner);
export default FingeringView;
