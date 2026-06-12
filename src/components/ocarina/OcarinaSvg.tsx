import React, { memo, useId } from "react";
import type { HoleId } from "../../data/holes";
import { HOLE_MAP } from "../../data/holes";
import {
  OCARINA_VIEWBOX,
  VIEW_W,
  FRONT_HOLES,
  BACK_HOLES,
  VOICING,
  BODY_PATH,
  MOUTHPIECE,
  GLOSS,
  FRONT_MOUTH_LABEL,
  BACK_MOUTH_LABEL,
  VOICING_LABEL,
  MIN_HIT_RADIUS,
  SVG_COLORS,
  type HoleCircle,
} from "./constants";

export interface OcarinaSvgProps {
  side: "front" | "back";
  closed: HoleId[]; // 막은 구멍
  half?: HoleId[]; // 반만 막은 구멍
  changed?: HoleId[]; // 직전 음과 상태가 달라진 구멍 → 펄스 강조
  interactive?: boolean; // true면 구멍 탭으로 ●/○ 토글
  onToggleHole?: (id: HoleId) => void;
  showFingerLabels?: boolean; // 구멍 옆 손가락 번호 뱃지(1~5)
  /** 값이 바뀌면 changed 펄스가 다시 재생됨 (보통 음 id) */
  pulseKey?: string;
  /** 오답 표시 등 — 빨간 테두리를 두를 구멍 */
  errorHoles?: HoleId[];
  className?: string;
}

type HoleVisualState = "closed" | "half" | "open";

function holeState(
  id: HoleId,
  closedSet: Set<HoleId>,
  halfSet: Set<HoleId>,
): HoleVisualState {
  if (halfSet.has(id)) return "half";
  if (closedSet.has(id)) return "closed";
  return "open";
}

function stateLabel(state: HoleVisualState): string {
  if (state === "closed") return "막음 ●";
  if (state === "half") return "반만 막음 ◐";
  return "엶 ○";
}

interface HoleProps {
  hole: HoleCircle;
  state: HoleVisualState;
  changed: boolean;
  interactive: boolean;
  onToggle?: (id: HoleId) => void;
  showLabel: boolean;
  error: boolean;
  pulseKey?: string;
  uid: string;
}

function Hole({
  hole,
  state,
  changed,
  interactive,
  onToggle,
  showLabel,
  error,
  pulseKey,
  uid,
}: HoleProps) {
  const meta = HOLE_MAP[hole.id];
  const fillColor =
    meta.hand === "left" ? SVG_COLORS.leftHand : SVG_COLORS.rightHand;
  const clipId = `half-${uid}-${hole.id}`;
  const capId = meta.hand === "left" ? `left-cap-${uid}` : `right-cap-${uid}`;
  const rimId = `hole-rim-${uid}`;
  const depthId = `hole-depth-${uid}`;
  const hitR = Math.max(hole.r + 10, MIN_HIT_RADIUS);
  const ariaLabel = `${meta.korName}(${meta.fingerNo}) — ${stateLabel(state)}`;

  const visual = (
    <g
      key={`${hole.id}-${pulseKey ?? "static"}`}
      className={changed ? "svg-pulse" : undefined}
    >
      {/* 실제 구멍처럼 보이도록 림, 깊이, 안쪽 그림자를 분리 */}
      <ellipse
        cx={hole.cx + 2}
        cy={hole.cy + 4}
        rx={hole.r * 1.2}
        ry={hole.r * 0.82}
        fill="#2A160F"
        opacity={0.22}
      />
      <circle
        cx={hole.cx}
        cy={hole.cy}
        r={hole.r + 2.8}
        fill={`url(#${rimId})`}
        stroke={error ? "#DC2626" : SVG_COLORS.holeLine}
        strokeWidth={error ? 4 : 1.5}
      />
      <circle
        cx={hole.cx}
        cy={hole.cy}
        r={hole.r * 0.72}
        fill={`url(#${depthId})`}
      />
      <ellipse
        cx={hole.cx - hole.r * 0.3}
        cy={hole.cy - hole.r * 0.28}
        rx={hole.r * 0.4}
        ry={hole.r * 0.18}
        fill="#FFFFFF"
        opacity={0.28}
      />
      {state === "closed" && (
        <>
          <circle
            cx={hole.cx}
            cy={hole.cy}
            r={hole.r + 4}
            fill={`url(#${capId})`}
            stroke={error ? "#DC2626" : "rgba(255,255,255,0.72)"}
            strokeWidth={error ? 4 : 2}
          />
          <ellipse
            cx={hole.cx - hole.r * 0.34}
            cy={hole.cy - hole.r * 0.38}
            rx={hole.r * 0.56}
            ry={hole.r * 0.22}
            fill="#FFFFFF"
            opacity={0.24}
          />
        </>
      )}
      {state === "half" && (
        <>
          <clipPath id={clipId}>
            <rect
              x={hole.cx - hole.r - 5}
              y={hole.cy - hole.r - 5}
              width={hole.r * 2 + 10}
              height={hole.r + 5}
            />
          </clipPath>
          <circle
            cx={hole.cx}
            cy={hole.cy}
            r={hole.r + 4}
            fill={`url(#${capId})`}
            clipPath={`url(#${clipId})`}
          />
          <line
            x1={hole.cx - hole.r - 2}
            y1={hole.cy}
            x2={hole.cx + hole.r + 2}
            y2={hole.cy}
            stroke="#FFF4EA"
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.75}
          />
          <text
            x={hole.cx}
            y={hole.cy + hole.r * 0.62}
            textAnchor="middle"
            fontSize={hole.r * 0.95}
            fontWeight={800}
            fill={SVG_COLORS.ink}
          >
            ½
          </text>
        </>
      )}
      {error && (
        <circle
          cx={hole.cx}
          cy={hole.cy}
          r={hole.r + 7}
          fill="none"
          stroke="#DC2626"
          strokeWidth={3}
        />
      )}
    </g>
  );

  return (
    <g
      role={interactive ? "button" : "img"}
      aria-label={ariaLabel}
      aria-pressed={interactive ? state !== "open" : undefined}
      tabIndex={interactive ? 0 : undefined}
      className={interactive ? "cursor-pointer" : undefined}
      onClick={interactive ? () => onToggle?.(hole.id) : undefined}
      onKeyDown={
        interactive
          ? (e: React.KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggle?.(hole.id);
              }
            }
          : undefined
      }
    >
      <title>{`${meta.korName}(${meta.fingerNo})`}</title>
      {/* 히트 영역 — 시각 반경보다 넓게 */}
      <circle
        cx={hole.cx}
        cy={hole.cy}
        r={hitR}
        fill="transparent"
        stroke="none"
      />
      {/* 펄스 링 — 상태가 변한 구멍에 1회 */}
      {changed && (
        <circle
          key={`ring-${hole.id}-${pulseKey ?? ""}`}
          className="svg-ring"
          cx={hole.cx}
          cy={hole.cy}
          r={hole.r + 4}
          fill="none"
          stroke={fillColor}
          strokeWidth={4}
        />
      )}
      {visual}
      {/* 손가락 번호 뱃지 */}
      {showLabel && (
        <g aria-hidden>
          <circle
            cx={hole.cx + hole.r + 13}
            cy={hole.cy - hole.r - 8}
            r={13}
            fill="#FFFFFF"
            stroke={fillColor}
            strokeWidth={2.5}
          />
          <text
            x={hole.cx + hole.r + 13}
            y={hole.cy - hole.r - 2.5}
            textAnchor="middle"
            fontSize={16}
            fontWeight={800}
            fill={fillColor}
          >
            {meta.fingerNo}
          </text>
        </g>
      )}
    </g>
  );
}

function OcarinaSvgInner({
  side,
  closed,
  half = [],
  changed = [],
  interactive = false,
  onToggleHole,
  showFingerLabels = false,
  pulseKey,
  errorHoles = [],
  className,
}: OcarinaSvgProps) {
  const uid = useId().replace(/[«»:]/g, "");
  const gradId = `clay-${uid}`;
  const mouthGradId = `mouth-${uid}`;
  const rimGradId = `hole-rim-${uid}`;
  const depthGradId = `hole-depth-${uid}`;
  const leftCapGradId = `left-cap-${uid}`;
  const rightCapGradId = `right-cap-${uid}`;
  const ceramicId = `ceramic-${uid}`;
  const bodyClipId = `body-clip-${uid}`;
  const slotGradId = `slot-${uid}`;

  const closedSet = new Set(closed);
  const halfSet = new Set(half);
  const changedSet = new Set(changed);
  const errorSet = new Set(errorHoles);

  const holes = side === "front" ? FRONT_HOLES : BACK_HOLES;
  const mouthLabel = side === "front" ? FRONT_MOUTH_LABEL : BACK_MOUTH_LABEL;

  return (
    <svg
      viewBox={OCARINA_VIEWBOX}
      className={className}
      role="group"
      aria-label={`오카리나 ${side === "front" ? "앞면" : "뒷면"} 운지`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0.72" y2="1">
          <stop offset="0%" stopColor={SVG_COLORS.clayLight} />
          <stop offset="34%" stopColor="#E9A26F" />
          <stop offset="68%" stopColor={SVG_COLORS.clayMid} />
          <stop offset="100%" stopColor={SVG_COLORS.clayDark} />
        </linearGradient>
        <linearGradient id={mouthGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F4BA8F" />
          <stop offset="45%" stopColor={SVG_COLORS.clayMid} />
          <stop offset="100%" stopColor={SVG_COLORS.clayDeep} />
        </linearGradient>
        <linearGradient id={slotGradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#28150E" />
          <stop offset="55%" stopColor="#6D351F" />
          <stop offset="100%" stopColor="#1A0E0A" />
        </linearGradient>
        <radialGradient id={rimGradId} cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFE0C7" />
          <stop offset="45%" stopColor="#C27849" />
          <stop offset="100%" stopColor={SVG_COLORS.clayDeep} />
        </radialGradient>
        <radialGradient id={depthGradId} cx="40%" cy="32%" r="78%">
          <stop offset="0%" stopColor="#6A3924" />
          <stop offset="54%" stopColor="#2F180F" />
          <stop offset="100%" stopColor={SVG_COLORS.holeDark} />
        </radialGradient>
        <radialGradient id={leftCapGradId} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FF8FBA" />
          <stop offset="62%" stopColor={SVG_COLORS.leftHand} />
          <stop offset="100%" stopColor="#9D1D4B" />
        </radialGradient>
        <radialGradient id={rightCapGradId} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#7B8C94" />
          <stop offset="62%" stopColor={SVG_COLORS.rightHand} />
          <stop offset="100%" stopColor="#162128" />
        </radialGradient>
        <clipPath id={bodyClipId}>
          <path d={BODY_PATH} />
        </clipPath>
        <filter id={ceramicId} x="-8%" y="-10%" width="116%" height="122%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.018 0.07"
            numOctaves="2"
            seed="11"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0.94 0 0 0 0 0.55 0 0 0 0 0.28 0 0 0 0.16 0"
            result="grain"
          />
          <feBlend in="SourceGraphic" in2="grain" mode="multiply" />
        </filter>
      </defs>

      <ellipse
        cx={462}
        cy={331}
        rx={318}
        ry={42}
        fill="#6E3B23"
        opacity={0.12}
      />

      {/* 본체 + 취구 — 뒷면은 앞면 실루엣의 좌우반전 */}
      <g
        transform={
          side === "back" ? `scale(-1,1) translate(${-VIEW_W},0)` : undefined
        }
      >
        <g
          transform={`rotate(${MOUTHPIECE.rotate} ${MOUTHPIECE.pivotX} ${MOUTHPIECE.pivotY})`}
        >
          <rect
            x={MOUTHPIECE.x}
            y={MOUTHPIECE.y}
            width={MOUTHPIECE.width}
            height={MOUTHPIECE.height}
            rx={MOUTHPIECE.rx}
            fill={`url(#${mouthGradId})`}
            stroke={SVG_COLORS.clayLine}
            strokeWidth={3}
          />
          <rect
            x={MOUTHPIECE.x + 10}
            y={MOUTHPIECE.y + 18}
            width={54}
            height={13}
            rx={5}
            fill={`url(#${slotGradId})`}
            opacity={0.92}
          />
          <path
            d={`M ${MOUTHPIECE.x + 20} ${MOUTHPIECE.y + 10} C ${MOUTHPIECE.x + 52} ${MOUTHPIECE.y + 1}, ${MOUTHPIECE.x + 94} ${MOUTHPIECE.y + 4}, ${MOUTHPIECE.x + 122} ${MOUTHPIECE.y + 17}`}
            fill="none"
            stroke="#FFE2CB"
            strokeWidth={5}
            strokeLinecap="round"
            opacity={0.32}
          />
          <path
            d={`M ${MOUTHPIECE.x + 96} ${MOUTHPIECE.y + 7} C ${MOUTHPIECE.x + 113} ${MOUTHPIECE.y + 23}, ${MOUTHPIECE.x + 119} ${MOUTHPIECE.y + 39}, ${MOUTHPIECE.x + 117} ${MOUTHPIECE.y + 52}`}
            fill="none"
            stroke={SVG_COLORS.clayDeep}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.28}
          />
        </g>
        <path
          d={BODY_PATH}
          fill={`url(#${gradId})`}
          stroke={SVG_COLORS.clayLine}
          strokeWidth={3}
          strokeLinejoin="round"
          filter={`url(#${ceramicId})`}
        />
        <g clipPath={`url(#${bodyClipId})`} aria-hidden>
          <path
            d="M 98 286 C 188 316, 285 268, 387 259 C 503 249, 600 278, 738 281"
            fill="none"
            stroke="#5D2F1C"
            strokeWidth={24}
            strokeLinecap="round"
            opacity={0.14}
          />
          <path
            d="M 110 163 C 185 91, 320 77, 446 95 C 568 112, 684 150, 805 202"
            fill="none"
            stroke="#FFE4CD"
            strokeWidth={11}
            strokeLinecap="round"
            opacity={0.22}
          />
          <path
            d="M 132 200 C 243 154, 383 142, 531 161 C 648 176, 743 204, 842 234"
            fill="none"
            stroke="#7D3E25"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.12}
          />
          <path
            d="M 163 247 C 258 217, 359 203, 472 210 C 577 217, 690 244, 822 249"
            fill="none"
            stroke="#FFF1E3"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={0.16}
          />
          <ellipse
            cx={648}
            cy={170}
            rx={72}
            ry={18}
            transform="rotate(16 648 170)"
            fill="#FFFFFF"
            opacity={0.16}
          />
          <text
            x={350}
            y={126}
            transform="rotate(-8 350 126)"
            fontSize={32}
            fontWeight={800}
            letterSpacing={3}
            fill={SVG_COLORS.clayDeep}
            opacity={0.28}
          >
            C
          </text>
        </g>
        <path
          d={BODY_PATH}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={2}
          strokeLinejoin="round"
          opacity={0.18}
        />
        {/* 유약 광택 */}
        <ellipse
          cx={GLOSS.cx}
          cy={GLOSS.cy}
          rx={GLOSS.rx}
          ry={GLOSS.ry}
          transform={`rotate(${GLOSS.rotate} ${GLOSS.cx} ${GLOSS.cy})`}
          fill={SVG_COLORS.gloss}
        />
        <ellipse
          cx={GLOSS.cx - 60}
          cy={GLOSS.cy - 14}
          rx={GLOSS.rx * 0.45}
          ry={GLOSS.ry * 0.45}
          transform={`rotate(${GLOSS.rotate} ${GLOSS.cx - 60} ${GLOSS.cy - 14})`}
          fill={SVG_COLORS.glossStrong}
        />
      </g>

      {/* 취구 라벨 */}
      <text
        x={mouthLabel.x}
        y={mouthLabel.y}
        textAnchor="middle"
        fontSize={21}
        fontWeight={600}
        fill={SVG_COLORS.subtext}
      >
        취구(무는 곳)
      </text>

      {/* 뒷면 — 노래구멍(에지): 절대 막지 않는 구멍. 운지와 다른 스타일(빗금) */}
      {side === "back" && (
        <g role="img" aria-label="노래구멍(에지) — 소리가 나오는 구멍, 절대 막지 않아요">
          <title>노래구멍 — 막지 않아요!</title>
          <ellipse
            cx={VOICING.cx}
            cy={VOICING.cy}
            rx={VOICING.rx}
            ry={VOICING.ry}
            fill={`url(#${rimGradId})`}
            stroke={SVG_COLORS.clayLine}
            strokeWidth={3}
          />
          <ellipse
            cx={VOICING.cx + 1}
            cy={VOICING.cy + 1}
            rx={VOICING.rx * 0.62}
            ry={VOICING.ry * 0.52}
            fill={`url(#${slotGradId})`}
          />
          <path
            d={`M ${VOICING.cx - VOICING.rx * 0.58} ${VOICING.cy - VOICING.ry * 0.4} C ${VOICING.cx - 4} ${VOICING.cy - VOICING.ry * 1.15}, ${VOICING.cx + VOICING.rx * 0.48} ${VOICING.cy - VOICING.ry * 0.45}, ${VOICING.cx + VOICING.rx * 0.62} ${VOICING.cy - 1}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeLinecap="round"
            opacity={0.38}
          />
          <text
            x={VOICING_LABEL.x}
            y={VOICING_LABEL.y}
            textAnchor="middle"
            fontSize={21}
            fontWeight={700}
            fill={SVG_COLORS.ink}
            stroke="#FFFFFF"
            strokeWidth={5}
            paintOrder="stroke"
          >
            노래구멍 · 막지 않아요!
          </text>
        </g>
      )}

      {/* 운지 구멍 */}
      {holes.map((h) => (
        <Hole
          key={h.id}
          hole={h}
          state={holeState(h.id, closedSet, halfSet)}
          changed={changedSet.has(h.id)}
          interactive={interactive}
          onToggle={onToggleHole}
          showLabel={showFingerLabels}
          error={errorSet.has(h.id)}
          pulseKey={pulseKey}
          uid={uid}
        />
      ))}
    </svg>
  );
}

const OcarinaSvg = memo(OcarinaSvgInner);
export default OcarinaSvg;
