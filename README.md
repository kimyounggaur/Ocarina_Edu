# 🎼 오카리나 운지 마스터

12공(알토 C) 오카리나 운지법을 **소리 · 애니메이션 · 게임**으로 배우는 교육 웹앱(PWA).
표준 한국식 운지표 약속(왼손 ● 핑크 / 오른손 ● 차콜 / 열기 ○ / 반홀 ◐)을 그대로 화면에 옮겼습니다.

| 탭 | 기능 |
|---|---|
| 🎵 운지표 | 음 선택 → 앞·뒷면 운지 + 오선보 + 소리 + 입김 게이지. 바뀐 구멍만 펄스. **탐구 모드**(구멍을 직접 눌러 음 역검색), 손 위치 가이드 |
| 📚 배우기 | 잡는 법부터 반음까지 **10개 레슨**(L0~L9) + 동요(비행기·학교종) 따라 연주(듣기/연주 모드, 속도 50·75·100%) |
| 🎮 연습 | 운지 만들기 · 음 맞히기 · 귀 트기 · 60초 타임어택 · **🎤 직접 불기**(마이크 음정 판정). 콤보·오답 복습·최고 기록·연속 일수 |
| ⚙️ 설정 | 계이름 표기(한글/영문/병행), 자동재생·비브라토, 반음 표시, 레슨 잠금 해제, 진행도 초기화, 개발자 모드(운지·소리 검증 데모) |

- 기술: Vite + React 18 + TypeScript + Tailwind CSS + zustand (라우터 없음)
- 소리: **Web Audio API 직접 합성** (외부 오디오 라이브러리 없음)
- 그림: 오카리나·오선보 모두 **직접 SVG** (외부 차트 라이브러리 없음)
- 데이터: `src/data/fingerings.json` 이 단일 진실 공급원 — 교재와 다르면 이 파일의 `closed`만 수정
- 진행도·기록: localStorage (오프라인 PWA 동작)

## 실행

```bash
npm install
npm run dev        # http://localhost:5173
```

## 빌드

```bash
npm run build      # 결과물: dist/
```

### ⚠ 이 PC(Windows + 한글 경로 + Node 25) 특이사항

이 프로젝트 폴더처럼 **경로에 한글이 있으면** Node 25.2.1의 `fs.rmSync` 버그(0xC0000409)로
일반적인 vite 빌드가 도중에 죽습니다. 그래서:

- `vite.config.ts`가 빌드 출력을 **ASCII 임시 폴더**(`%TEMP%\ocarina-master-dist`)로 보내고,
  `scripts/build-all.mjs`가 검증 후 `dist/`로 복사합니다 (Linux/CI에서도 동일하게 동작).
- 그래도 `npm run build`가 이 PC에서 실패 코드로 끝나면 **`빌드.cmd` 더블클릭** 또는
  PowerShell에서 아래 2줄을 실행하세요(검증된 경로):

```powershell
node node_modules\vite\bin\vite.js build
Remove-Item -Recurse -Force dist -ErrorAction SilentlyContinue; Copy-Item -Recurse "$env:TEMP\ocarina-master-dist" dist
```

(Vercel 등 Linux 빌드 서버에서는 `npm run build`가 그대로 잘 동작합니다.)

## 배포 (Vercel)

```bash
npx vercel         # 로그인 → 프로젝트 연결 → 배포 (vercel.json 자동 적용)
npx vercel --prod  # 프로덕션 배포
```

배포 후 스마트폰에서 확인할 것:
1. HTTPS 주소에서 소리 재생 (iOS는 첫 터치 후 소리 나는지)
2. 🎤 직접 불기 — 마이크 권한 허용/거부 두 경우 모두
3. 홈 화면에 추가(PWA 설치) → 비행기 모드에서 실행(오프라인)

## 데이터 검증

앱 시작 시 `validateFingerings()`가 콘솔에 `✅ 운지 데이터 검증 통과` 를 출력합니다.
교재와 운지가 다르면 `src/data/fingerings.json`에서 해당 음의 `closed` 배열만 고치세요.
(예: 높은 도를 오른손 엄지로 남기는 교재 → `highDo`의 `closed`를 `["RT"]`로)

## 폴더 구조

```
src/
  data/        holes.ts · fingerings.json(SSOT) · notes.ts · lessons.ts · songs.ts · validate.ts
  audio/       synth.ts(음색 합성) · useAudio.ts · pitchDetect.ts(ACF2+)
  components/  ocarina/(constants·OcarinaSvg·FingeringView·HandGuide)
               StaffNotation · NoteRibbon · BreathGauge · Onboarding
               LessonPlayer · LessonCards · SongPlayer · TunerGauge
               practice/(GameSession·TimeAttack·BlowPractice·ResultScreen·practiceUtils)
               TabBar · DevGallery · ErrorBoundary
  views/       ExplorerView · LearnView · PracticeView · SettingsView
  store/       useAppStore.ts (zustand persist)
  utils/       storage.ts (safeStorage — localStorage 폴백)
```
