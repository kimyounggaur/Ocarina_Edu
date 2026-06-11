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
  const hitR = Math.max(hole.r + 10, MIN_HIT_RADIUS);
  const ariaLabel = `${meta.korName}(${meta.fingerNo}) — ${stateLabel(state)}`;

  const visual = (
    <g
      key={`${hole.id}-${pulseKey ?? "static"}`}
      className={changed ? "svg-pulse" : undefined}
    >
      {/* 바탕(연 구멍 모양) */}
      <circle
        cx={hole.cx}
        cy={hole.cy}
        r={hole.r}
        fill={SVG_COLORS.openFill}
        stroke={error ? "#DC2626" : SVG_COLORS.holeLine}
        strokeWidth={error ? 4 : 2}
      />
      {state === "closed" && (
        <circle cx={hole.cx} cy={hole.cy} r={hole.r} fill={fillColor} stroke={error ? "#DC2626" : "none"} strokeWidth={error ? 4 : 0} />
      )}
      {state === "half" && (
        <>
          <clipPath id={clipId}>
            <rect
              x={hole.cx - hole.r}
              y={hole.cy - hole.r}
              width={hole.r * 2}
              height={hole.r}
            />
          </clipPath>
          <circle
            cx={hole.cx}
            cy={hole.cy}
            r={hole.r}
            fill={fillColor}
            clipPath={`url(#${clipId})`}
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
  const hatchId = `hatch-${uid}`;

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
        <linearGradient id={gradId} x1="0" y1="0" x2="0.55" y2="1">
          <stop offset="0%" stopColor={SVG_COLORS.clayLight} />
          <stop offset="100%" stopColor={SVG_COLORS.clayDark} />
        </linearGradient>
        <pattern
          id={hatchId}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="10" height="10" fill="#F4E7D8" />
          <line x1="0" y1="0" x2="0" y2="10" stroke={SVG_COLORS.clayLine} strokeWidth="3" />
        </pattern>
      </defs>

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
            fill={`url(#${gradId})`}
            stroke={SVG_COLORS.clayLine}
            strokeWidth={3}
          />
        </g>
        <path
          d={BODY_PATH}
          fill={`url(#${gradId})`}
          stroke={SVG_COLORS.clayLine}
          strokeWidth={3}
          strokeLinejoin="round"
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
            fill={`url(#${hatchId})`}
            stroke={SVG_COLORS.clayLine}
            strokeWidth={3}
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
