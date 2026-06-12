import { memo, useId } from "react";
import type { CSSProperties } from "react";
import type { HoleId } from "../../data/holes";
import { HOLE_MAP } from "../../data/holes";
import {
  BACK_HOLES,
  FRONT_HOLES,
  OCARINA_VIEWBOX,
  SVG_COLORS,
  type HoleCircle,
} from "./constants";

type FingerState = "closed" | "half" | "open";
type Approach = "top" | "bottom" | "left" | "right";

interface AnimatedFingerLayerProps {
  side: "front" | "back";
  closed: HoleId[];
  half?: HoleId[];
  changed?: HoleId[];
  pulseKey?: string;
}

interface FingerPose {
  approach: Approach;
  angle: number;
  length: number;
  width: number;
  openDx: number;
  openDy: number;
}

const FRONT_FINGER_POSES = {
  L5: { approach: "top", angle: 14, length: 112, width: 28, openDx: -25, openDy: -54 },
  L4: { approach: "top", angle: 7, length: 124, width: 32, openDx: -12, openDy: -62 },
  L3: { approach: "top", angle: 1, length: 132, width: 34, openDx: 0, openDy: -66 },
  L2: { approach: "top", angle: -7, length: 122, width: 32, openDx: 16, openDy: -60 },
  LS: { approach: "top", angle: -14, length: 78, width: 22, openDx: 22, openDy: -44 },
  R2: { approach: "bottom", angle: -10, length: 134, width: 34, openDx: -22, openDy: 64 },
  R3: { approach: "bottom", angle: -3, length: 128, width: 32, openDx: -8, openDy: 62 },
  R4: { approach: "bottom", angle: 5, length: 116, width: 29, openDx: 10, openDy: 56 },
  R5: { approach: "bottom", angle: 12, length: 104, width: 26, openDx: 23, openDy: 50 },
  RS: { approach: "bottom", angle: 16, length: 72, width: 21, openDx: 24, openDy: 38 },
} satisfies Partial<Record<HoleId, FingerPose>>;

const BACK_FINGER_POSES = {
  RT: { approach: "bottom", angle: -14, length: 96, width: 38, openDx: -30, openDy: 54 },
  LT: { approach: "top", angle: 14, length: 100, width: 40, openDx: 30, openDy: -54 },
} satisfies Partial<Record<HoleId, FingerPose>>;

function fingerState(id: HoleId, closed: Set<HoleId>, half: Set<HoleId>): FingerState {
  if (half.has(id)) return "half";
  if (closed.has(id)) return "closed";
  return "open";
}

function motionFactor(state: FingerState): number {
  if (state === "closed") return 0;
  if (state === "half") return 0.42;
  return 1;
}

function fingerOpacity(state: FingerState): number {
  if (state === "closed") return 0.9;
  if (state === "half") return 0.78;
  return 0.43;
}

function fingerStyle(hole: HoleCircle, pose: FingerPose, state: FingerState): CSSProperties {
  const factor = motionFactor(state);
  const x = hole.cx + pose.openDx * factor;
  const y = hole.cy + pose.openDy * factor;

  return {
    opacity: fingerOpacity(state),
    transform: `translate(${x}px, ${y}px) rotate(${pose.angle}deg)`,
  };
}

function bodyRect(pose: FingerPose) {
  const halfW = pose.width / 2;

  switch (pose.approach) {
    case "top":
      return { x: -halfW, y: -pose.length, width: pose.width, height: pose.length + halfW };
    case "bottom":
      return { x: -halfW, y: -halfW, width: pose.width, height: pose.length + halfW };
    case "left":
      return { x: -pose.length, y: -halfW, width: pose.length + halfW, height: pose.width };
    case "right":
      return { x: -halfW, y: -halfW, width: pose.length + halfW, height: pose.width };
  }
}

function nailPosition(pose: FingerPose) {
  const offset = pose.width * 0.28;

  switch (pose.approach) {
    case "top":
      return { cx: 0, cy: -offset, rotate: 0 };
    case "bottom":
      return { cx: 0, cy: offset, rotate: 0 };
    case "left":
      return { cx: -offset, cy: 0, rotate: 90 };
    case "right":
      return { cx: offset, cy: 0, rotate: 90 };
  }
}

function jointLinePath(pose: FingerPose): string {
  const d = pose.length * 0.38;
  const w = pose.width * 0.33;

  switch (pose.approach) {
    case "top":
      return `M ${-w} ${-d} C ${-w / 2} ${-d - 4}, ${w / 2} ${-d + 4}, ${w} ${-d}`;
    case "bottom":
      return `M ${-w} ${d} C ${-w / 2} ${d - 4}, ${w / 2} ${d + 4}, ${w} ${d}`;
    case "left":
      return `M ${-d} ${-w} C ${-d - 4} ${-w / 2}, ${-d + 4} ${w / 2}, ${-d} ${w}`;
    case "right":
      return `M ${d} ${-w} C ${d - 4} ${-w / 2}, ${d + 4} ${w / 2}, ${d} ${w}`;
  }
}

function FingerShape({
  hole,
  pose,
  state,
  changed,
  pulseKey,
  skinId,
}: {
  hole: HoleCircle;
  pose: FingerPose;
  state: FingerState;
  changed: boolean;
  pulseKey?: string;
  skinId: string;
}) {
  const meta = HOLE_MAP[hole.id];
  const handColor = meta.hand === "left" ? SVG_COLORS.leftHand : SVG_COLORS.rightHand;
  const rect = bodyRect(pose);
  const nail = nailPosition(pose);
  const isActive = state !== "open";

  return (
    <g
      className="animated-finger"
      style={fingerStyle(hole, pose, state)}
      aria-hidden
    >
      <g
        key={changed ? `${hole.id}-${pulseKey ?? "changed"}` : hole.id}
        className={changed ? "animated-finger-tap" : undefined}
      >
        <ellipse
          cx={0}
          cy={0}
          rx={pose.width * 0.72}
          ry={pose.width * 0.46}
          fill="#5B2F1F"
          opacity={isActive ? 0.24 : 0.1}
        />
        <rect
          {...rect}
          rx={pose.width / 2}
          fill={`url(#${skinId})`}
          stroke="#B87050"
          strokeWidth={1.6}
        />
        <ellipse
          cx={nail.cx}
          cy={nail.cy}
          rx={pose.width * 0.28}
          ry={pose.width * 0.15}
          transform={`rotate(${nail.rotate} ${nail.cx} ${nail.cy})`}
          fill="#FFE1CD"
          stroke="#D49A7C"
          strokeWidth={0.8}
          opacity={0.9}
        />
        <path
          d={jointLinePath(pose)}
          fill="none"
          stroke="#C88767"
          strokeWidth={1.6}
          strokeLinecap="round"
          opacity={0.6}
        />
        <circle
          cx={0}
          cy={0}
          r={Math.max(hole.r + 7, pose.width * 0.42)}
          fill="#F1B184"
          stroke={handColor}
          strokeWidth={isActive ? 3.4 : 2.2}
          opacity={isActive ? 0.98 : 0.72}
        />
        <ellipse
          cx={-pose.width * 0.14}
          cy={-pose.width * 0.18}
          rx={pose.width * 0.22}
          ry={pose.width * 0.1}
          fill="#FFFFFF"
          opacity={0.28}
        />
      </g>
    </g>
  );
}

function HandBase({ side }: { side: "front" | "back" }) {
  if (side === "back") {
    return (
      <g aria-hidden opacity={0.16}>
        <ellipse cx={338} cy={338} rx={116} ry={48} fill={SVG_COLORS.rightHand} />
        <ellipse cx={612} cy={46} rx={116} ry={48} fill={SVG_COLORS.leftHand} />
      </g>
    );
  }

  return (
    <g aria-hidden opacity={0.14}>
      <ellipse cx={338} cy={-8} rx={164} ry={78} fill={SVG_COLORS.leftHand} />
      <ellipse cx={696} cy={428} rx={176} ry={82} fill={SVG_COLORS.rightHand} />
    </g>
  );
}

function AnimatedFingerLayerInner({
  side,
  closed,
  half = [],
  changed = [],
  pulseKey,
}: AnimatedFingerLayerProps) {
  const uid = useId().replace(/[«»:]/g, "");
  const skinId = `finger-skin-${uid}`;
  const closedSet = new Set(closed);
  const halfSet = new Set(half);
  const changedSet = new Set(changed);
  const holes = side === "front" ? FRONT_HOLES : BACK_HOLES;
  const poses: Partial<Record<HoleId, FingerPose>> =
    side === "front" ? FRONT_FINGER_POSES : BACK_FINGER_POSES;

  return (
    <svg
      viewBox={OCARINA_VIEWBOX}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
      aria-hidden
    >
      <defs>
        <linearGradient id={skinId} x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#FFE0C7" />
          <stop offset="45%" stopColor="#F1B184" />
          <stop offset="100%" stopColor="#D58A61" />
        </linearGradient>
      </defs>
      <HandBase side={side} />
      {holes.map((hole) => {
        const pose = poses[hole.id];
        if (!pose) return null;

        return (
          <FingerShape
            key={hole.id}
            hole={hole}
            pose={pose}
            state={fingerState(hole.id, closedSet, halfSet)}
            changed={changedSet.has(hole.id)}
            pulseKey={pulseKey}
            skinId={skinId}
          />
        );
      })}
    </svg>
  );
}

const AnimatedFingerLayer = memo(AnimatedFingerLayerInner);
export default AnimatedFingerLayer;
