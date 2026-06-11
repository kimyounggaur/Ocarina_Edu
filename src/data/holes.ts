export type HoleId =
  | "LT" | "RT"
  | "L2" | "L3" | "L4" | "L5" | "LS"
  | "R2" | "R3" | "R4" | "R5" | "RS";

export interface HoleMeta {
  id: HoleId;
  hand: "left" | "right";
  fingerNo: 1 | 2 | 3 | 4 | 5; // 엄지=1 검지=2 중지=3 약지=4 새끼=5
  korName: string;
  small?: boolean;  // 보조구멍 여부
  back?: boolean;   // 뒷면 구멍 여부
}

export const HOLES: HoleMeta[] = [
  { id: "LT", hand: "left",  fingerNo: 1, korName: "왼손 엄지",     back: true },
  { id: "RT", hand: "right", fingerNo: 1, korName: "오른손 엄지",   back: true },
  { id: "L2", hand: "left",  fingerNo: 2, korName: "왼손 검지" },
  { id: "L3", hand: "left",  fingerNo: 3, korName: "왼손 중지" },
  { id: "L4", hand: "left",  fingerNo: 4, korName: "왼손 약지" },
  { id: "L5", hand: "left",  fingerNo: 5, korName: "왼손 새끼" },
  { id: "LS", hand: "left",  fingerNo: 2, korName: "왼손 보조구멍", small: true },
  { id: "R2", hand: "right", fingerNo: 2, korName: "오른손 검지" },
  { id: "R3", hand: "right", fingerNo: 3, korName: "오른손 중지" },
  { id: "R4", hand: "right", fingerNo: 4, korName: "오른손 약지" },
  { id: "R5", hand: "right", fingerNo: 5, korName: "오른손 새끼" },
  { id: "RS", hand: "right", fingerNo: 5, korName: "오른손 보조구멍", small: true },
];

export const HOLE_MAP: Record<HoleId, HoleMeta> = Object.fromEntries(
  HOLES.map((h) => [h.id, h]),
) as Record<HoleId, HoleMeta>;

export const ALL_HOLE_IDS: HoleId[] = HOLES.map((h) => h.id);
