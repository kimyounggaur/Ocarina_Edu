import { memo } from "react";
import type { Fingering } from "../data/notes";

/**
 * 오선보 직접 SVG (외부 악보 라이브러리 금지).
 * 다이어토닉 스텝: C4=0 → A4=5, B4=6, C5=7 … E6=16.
 * 맨 아래 줄(E4)=step 2, y(step) = yE4 − (step−2)×7 (줄 간격 14px).
 */
const VIEW = { w: 320, h: 170 };
const Y_E4 = 118; // 맨 아래 줄(E4)의 y
const STEP_H = 7;
const NOTE_X = 192;

/** 자연음 midi → 다이어토닉 스텝 */
const MIDI_STEP: Record<number, number> = {
  69: 5, // A4
  71: 6, // B4
  72: 7, // C5
  74: 8, // D5
  76: 9, // E5
  77: 10, // F5
  79: 11, // G5
  81: 12, // A5
  83: 13, // B5
  84: 14, // C6
  86: 15, // D6
  88: 16, // E6
};

function stepOf(midi: number): number {
  return MIDI_STEP[midi] ?? MIDI_STEP[midi - 1];
}

function yOf(step: number): number {
  return Y_E4 - (step - 2) * STEP_H;
}

function StaffNotationInner({
  note,
  className,
}: {
  note: Fingering;
  className?: string;
}) {
  const step = stepOf(note.midi);
  const y = yOf(step);
  const stemUp = step < 11;

  // 위 덧줄: step 12(A5)·14(C6)·16(E6) 중 음표 step 이하인 위치마다
  const ledgers = [12, 14, 16].filter((s) => s <= step);

  return (
    <svg
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      className={className}
      role="img"
      aria-label={`${note.kor} (${note.eng}) 악보`}
    >
      {/* 오선 5줄: E4(2)·G4(4)·B4(6)·D5(8)·F5(10) */}
      {[2, 4, 6, 8, 10].map((s) => (
        <line
          key={s}
          x1={16}
          x2={VIEW.w - 16}
          y1={yOf(s)}
          y2={yOf(s)}
          stroke="#2B2B2B"
          strokeWidth={1.6}
        />
      ))}
      {/* 높은음자리표 */}
      <text x={22} y={Y_E4 + 16} fontSize={76} fill="#2B2B2B" aria-hidden>
        𝄞
      </text>

      {/* 덧줄 — 음표보다 좌우로 6px 길게 */}
      {ledgers.map((s) => (
        <line
          key={s}
          x1={NOTE_X - 14 - 6}
          x2={NOTE_X + 14 + 6}
          y1={yOf(s)}
          y2={yOf(s)}
          stroke="#2B2B2B"
          strokeWidth={1.6}
        />
      ))}

      {/* 임시표 ♯ */}
      {note.accidental === "sharp" && (
        <text
          x={NOTE_X - 34}
          y={y + 7}
          fontSize={26}
          fontWeight={700}
          fill="#2B2B2B"
          aria-hidden
        >
          ♯
        </text>
      )}

      {/* 음표 머리(살짝 기울어진 타원) + 기둥 */}
      <g aria-hidden>
        <ellipse
          cx={NOTE_X}
          cy={y}
          rx={10}
          ry={7.2}
          transform={`rotate(-15 ${NOTE_X} ${y})`}
          fill="#2B2B2B"
        />
        {stemUp ? (
          <line
            x1={NOTE_X + 9}
            y1={y - 2}
            x2={NOTE_X + 9}
            y2={y - 46}
            stroke="#2B2B2B"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        ) : (
          <line
            x1={NOTE_X - 9}
            y1={y + 2}
            x2={NOTE_X - 9}
            y2={y + 46}
            stroke="#2B2B2B"
            strokeWidth={2.4}
            strokeLinecap="round"
          />
        )}
      </g>
    </svg>
  );
}

const StaffNotation = memo(StaffNotationInner);
export default StaffNotation;
