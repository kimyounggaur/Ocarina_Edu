import type { HoleId } from "../../data/holes";

/** 오카리나 SVG 공통 viewBox (앞면·뒷면 동일) */
export const OCARINA_VIEWBOX = "0 0 880 420";
export const VIEW_W = 880;
export const VIEW_H = 420;

export interface HoleCircle {
  id: HoleId;
  cx: number;
  cy: number;
  r: number;
}

/**
 * 앞면 구멍 좌표 — 설계 고정값.
 * 규칙: (a) 왼손 4개는 좌상단 호, 오른손 4개는 우하향 대각선
 *       (b) 보조구멍 2개는 작게 각 손 옆에
 *       (c) 뒷면은 앞면의 좌우반전
 */
export const FRONT_HOLES: HoleCircle[] = [
  { id: "L5", cx: 215, cy: 140, r: 12 },
  { id: "L4", cx: 300, cy: 118, r: 16 },
  { id: "L3", cx: 385, cy: 108, r: 18 },
  { id: "L2", cx: 468, cy: 112, r: 17 },
  { id: "LS", cx: 497, cy: 158, r: 7 },
  { id: "R2", cx: 560, cy: 170, r: 18 },
  { id: "R3", cx: 635, cy: 182, r: 17 },
  { id: "R4", cx: 705, cy: 192, r: 14 },
  { id: "R5", cx: 768, cy: 198, r: 12 },
  { id: "RS", cx: 737, cy: 232, r: 7 },
];

/** 뒷면 구멍 좌표 (엄지 2개) */
export const BACK_HOLES: HoleCircle[] = [
  { id: "RT", cx: 350, cy: 215, r: 18 },
  { id: "LT", cx: 590, cy: 165, r: 20 },
];

/** 뒷면 노래구멍(에지) — 운지 구멍이 아님. 절대 막힌 표시 금지 */
export const VOICING = { cx: 660, cy: 275, rx: 22, ry: 10 };

/**
 * 몸통 실루엣 path — 왼쪽이 둥글고 오른쪽 꼬리로 갈수록 가늘어지는 고구마형.
 * 좌표계는 앞면 기준(취구 좌측 하단). 뒷면은 scale(-1,1)로 좌우반전해 재사용.
 */
export const BODY_PATH = [
  "M 132 312",
  "C 70 280, 48 190, 96 122",
  "C 138 64, 240 44, 350 50",
  "C 480 57, 610 96, 706 134",
  "C 783 164, 846 196, 852 224",
  "C 857 250, 822 266, 757 268",
  "C 640 272, 520 258, 420 254",
  "C 330 250, 235 268, 186 288",
  "C 166 296, 148 304, 132 312",
  "Z",
].join(" ");

/** 취구(마우스피스) — 좌측 하단에서 왼쪽 아래로 뻗은 짧은 스텁 (앞면 기준) */
export const MOUTHPIECE = {
  /** 회전된 둥근 사각형으로 그린다 */
  x: 28,
  y: 318,
  width: 132,
  height: 52,
  rx: 22,
  rotate: -38,
  pivotX: 130,
  pivotY: 338,
};

/** 유약 광택 타원 (앞면 기준 좌상단) */
export const GLOSS = { cx: 290, cy: 110, rx: 190, ry: 60, rotate: -12 };

/** 라벨 위치 */
export const FRONT_MOUTH_LABEL = { x: 96, y: 408 };
export const BACK_MOUTH_LABEL = { x: 784, y: 408 };
export const VOICING_LABEL = { x: 660, y: 318 };

/** 인터랙티브 구멍의 최소 히트 반경(px, viewBox 좌표) */
export const MIN_HIT_RADIUS = 30;

/** 디자인 토큰 — SVG 전용 (tailwind.config와 동일 값) */
export const SVG_COLORS = {
  leftHand: "#E0407B",
  rightHand: "#37474F",
  openFill: "#FFFFFF",
  holeLine: "#B9B2A6",
  clayLight: "#E2A077",
  clayDark: "#C97B4A",
  clayLine: "#A05B33",
  ink: "#2B2B2B",
  subtext: "#8A8378",
  gloss: "rgba(255,255,255,0.08)",
  glossStrong: "rgba(255,255,255,0.16)",
} as const;
