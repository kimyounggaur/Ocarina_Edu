import { memo } from "react";
import { OCARINA_VIEWBOX } from "./constants";

/**
 * ✋ 손 위치 가이드 — 앞면 SVG 위에 겹치는 반투명 손 실루엣(단순 5갈래).
 * 왼손은 왼쪽 위에서, 오른손은 오른쪽 아래에서 덮는 방향.
 */
function Finger({
  x,
  y,
  len,
  angle,
  w = 34,
}: {
  x: number;
  y: number;
  /** 양수 = 아래로, 음수 = 위로 뻗는 손가락 */
  len: number;
  angle: number;
  w?: number;
}) {
  const h = Math.abs(len);
  const top = len >= 0 ? y : y - h;
  return (
    <rect
      x={x - w / 2}
      y={top}
      width={w}
      height={h}
      rx={w / 2}
      transform={`rotate(${angle} ${x} ${y})`}
    />
  );
}

function HandGuideInner() {
  return (
    <svg
      viewBox={OCARINA_VIEWBOX}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden
    >
      {/* 왼손 — 좌상단에서 내려와 왼손 구멍(L5·L4·L3·L2)을 덮음 */}
      <g fill="#E0407B" opacity={0.25}>
        <ellipse cx={330} cy={-18} rx={150} ry={80} />
        <Finger x={213} y={28} len={130} angle={14} />
        <Finger x={298} y={14} len={122} angle={6} />
        <Finger x={383} y={8} len={118} angle={0} />
        <Finger x={466} y={12} len={118} angle={-6} />
        {/* 보조구멍 쪽 짧은 갈래 */}
        <Finger x={497} y={84} len={86} angle={-14} w={26} />
      </g>
      <text x={258} y={62} fontSize={24} fontWeight={800} fill="#E0407B" opacity={0.75}>
        왼손
      </text>

      {/* 오른손 — 우하단에서 올라와 오른손 구멍(R2·R3·R4·R5)을 덮음 */}
      <g fill="#37474F" opacity={0.25}>
        <ellipse cx={700} cy={420} rx={170} ry={88} />
        <Finger x={560} y={358} len={-152} angle={-10} />
        <Finger x={636} y={368} len={-152} angle={-4} />
        <Finger x={706} y={376} len={-150} angle={2} />
        <Finger x={769} y={382} len={-150} angle={8} />
        <Finger x={739} y={332} len={-78} angle={14} w={26} />
      </g>
      <text x={636} y={336} fontSize={24} fontWeight={800} fill="#37474F" opacity={0.8}>
        오른손
      </text>
    </svg>
  );
}

const HandGuide = memo(HandGuideInner);
export default HandGuide;
