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
 * 앞면 구멍 좌표 — 10홀 도자기 오카리나 사진 기준으로 재배치.
 * 규칙: (a) 왼손 4개는 윗면 능선을 따라 완만한 호
 *       (b) 오른손 4개는 꼬리 쪽으로 작아지며 내려가는 대각선
 *       (c) 보조구멍 2개는 실제 악기처럼 주 구멍 사이에 작게 배치
 */
export const FRONT_HOLES: HoleCircle[] = [
  { id: "L5", cx: 224, cy: 146, r: 12 },
  { id: "L4", cx: 310, cy: 121, r: 16 },
  { id: "L3", cx: 395, cy: 110, r: 18 },
  { id: "L2", cx: 478, cy: 115, r: 17 },
  { id: "LS", cx: 508, cy: 160, r: 7 },
  { id: "R2", cx: 570, cy: 172, r: 18 },
  { id: "R3", cx: 646, cy: 184, r: 17 },
  { id: "R4", cx: 716, cy: 196, r: 14 },
  { id: "R5", cx: 778, cy: 204, r: 12 },
  { id: "RS", cx: 748, cy: 236, r: 7 },
];

/** 뒷면 구멍 좌표 (엄지 2개) */
export const BACK_HOLES: HoleCircle[] = [
  { id: "RT", cx: 342, cy: 216, r: 19 },
  { id: "LT", cx: 592, cy: 166, r: 21 },
];

/** 뒷면 노래구멍(에지) — 운지 구멍이 아님. 절대 막힌 표시 금지 */
export const VOICING = { cx: 658, cy: 276, rx: 27, ry: 12 };

/**
 * 몸통 실루엣 path — 도자기 오카리나 특유의 부풀어 오른 몸통과 얇아지는 꼬리.
 * 좌표계는 앞면 기준(취구 좌측 하단). 뒷면은 scale(-1,1)로 좌우반전해 재사용.
 */
export const BODY_PATH = [
  "M 94 306",
  "C 52 280, 43 219, 73 167",
  "C 114 96, 220 62, 348 68",
  "C 483 74, 634 116, 755 166",
  "C 824 194, 865 226, 858 252",
  "C 850 280, 797 293, 707 288",
  "C 587 281, 482 253, 377 263",
  "C 271 273, 190 304, 126 323",
  "C 111 327, 101 319, 94 306",
  "Z",
].join(" ");

/** 취구(마우스피스) — 좌측 하단에서 왼쪽 아래로 뻗은 짧은 스텁 (앞면 기준) */
export const MOUTHPIECE = {
  /** 회전된 둥근 사각형으로 그린다 */
  x: 34,
  y: 318,
  width: 140,
  height: 56,
  rx: 20,
  rotate: -38,
  pivotX: 132,
  pivotY: 340,
};

/** 유약 광택 타원 (앞면 기준 좌상단) */
export const GLOSS = { cx: 316, cy: 112, rx: 198, ry: 56, rotate: -11 };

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
  holeLine: "#A9653C",
  clayLight: "#F1B284",
  clayMid: "#D88B55",
  clayDark: "#B96538",
  clayDeep: "#7D3E25",
  clayLine: "#904E2C",
  holeDark: "#1E130E",
  holeWall: "#6F3A24",
  ink: "#2B2B2B",
  subtext: "#8A8378",
  gloss: "rgba(255,255,255,0.18)",
  glossStrong: "rgba(255,255,255,0.42)",
} as const;
