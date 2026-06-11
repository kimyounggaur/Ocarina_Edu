import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// content 경로를 절대경로로 — 빌드 래퍼가 cwd를 옮겨도 스캔이 깨지지 않게
const root = dirname(fileURLToPath(import.meta.url));
const abs = (p) => join(root, p).replace(/\\/g, "/");

/** @type {import('tailwindcss').Config} */
export default {
  content: [abs("index.html"), abs("src/**/*.{ts,tsx}")],
  theme: {
    extend: {
      colors: {
        // 도자기 공방 디자인 토큰 — 마스터 컨텍스트 고정값
        bisque: "#FAF6EF", // 배경(소지)
        ink: "#2B2B2B", // 본문 잉크
        subtext: "#6E675C", // 보조 텍스트 (크림 배경 위 WCAG 4.5:1 충족)
        clay: { light: "#E2A077", DEFAULT: "#D98E5F", dark: "#C97B4A", line: "#A05B33" },
        cobalt: { DEFAULT: "#2E5AAC", dark: "#234887", soft: "#E4EBF7" },
        success: "#2FA46A",
        star: "#F2B33D",
        lefthand: "#E0407B", // 왼손 ●
        righthand: "#37474F", // 오른손 ●
        holeline: "#B9B2A6", // 연 구멍 테두리
      },
      fontFamily: {
        sans: [
          "Pretendard Variable",
          "Pretendard",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "Roboto",
          "Helvetica Neue",
          "Segoe UI",
          "Apple SD Gothic Neo",
          "Noto Sans KR",
          "Malgun Gothic",
          "sans-serif",
        ],
      },
      borderRadius: { card: "16px" },
      boxShadow: {
        card: "0 2px 10px rgba(43, 43, 43, 0.06), 0 1px 3px rgba(43, 43, 43, 0.05)",
        lift: "0 6px 18px rgba(43, 43, 43, 0.12)",
      },
      keyframes: {
        holePulse: {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.25)" },
          "100%": { transform: "scale(1)" },
        },
        holeRing: {
          "0%": { transform: "scale(1)", opacity: "0.8" },
          "100%": { transform: "scale(2.1)", opacity: "0" },
        },
        cardShake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-8px)" },
          "40%": { transform: "translateX(8px)" },
          "60%": { transform: "translateX(-5px)" },
          "80%": { transform: "translateX(5px)" },
        },
        popIn: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        fadeUp: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        holePulse: "holePulse 0.5s ease-out",
        holeRing: "holeRing 0.5s ease-out forwards",
        cardShake: "cardShake 0.45s ease-in-out",
        popIn: "popIn 0.2s ease-out",
        fadeUp: "fadeUp 0.25s ease-out",
      },
    },
  },
  plugins: [],
};
