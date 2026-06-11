import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

// 빌드는 ASCII 임시 폴더에 쓴 뒤 scripts/build-all.mjs가 프로젝트 dist/로 복사한다.
// PostCSS/Tailwind 설정도 cwd와 무관하게 절대경로로 고정한다.
// (한글·공백 경로에서 vite 프로세스가 종료 시 0xC0000409로 죽는 환경 우회. Linux/CI 동일 동작)
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon-192.png", "icon-512.png"],
      manifest: {
        name: "오카리나 운지 마스터",
        short_name: "오카리나",
        description:
          "12공 알토C 오카리나 운지법을 소리·애니메이션·게임으로 배우는 교육 앱",
        lang: "ko",
        start_url: ".",
        display: "standalone",
        theme_color: "#2E5AAC",
        background_color: "#FAF6EF",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // 모든 데이터가 내장이므로 전부 프리캐시 → 완전 오프라인 동작
        globPatterns: ["**/*.{js,css,html,png,svg,woff2}"],
        runtimeCaching: [
          {
            // Pretendard CDN — 첫 로드 후 캐시(오프라인 폰트)
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "pretendard-cdn",
              expiration: { maxEntries: 40, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  server: { host: true },
  css: {
    postcss: {
      plugins: [
        tailwindcss({ config: join(projectRoot, "tailwind.config.js") }),
        autoprefixer(),
      ],
    },
  },
  build: {
    outDir: join(tmpdir(), "ocarina-master-dist"),
    emptyOutDir: true,
  },
});
