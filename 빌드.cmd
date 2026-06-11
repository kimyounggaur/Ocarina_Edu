@echo off
chcp 65001 >nul
rem ============================================================
rem  오카리나 운지 마스터 — 로컬 프로덕션 빌드 (Windows 전용)
rem
rem  이 PC 환경(한글 경로 + Node 25)에서는 npm run build가
rem  Node의 fs.rmSync 버그(0xC0000409)로 실패할 수 있어,
rem  PowerShell에서 vite를 직접 실행하는 이 파일을 사용합니다.
rem  결과물: 이 폴더의 dist\
rem ============================================================
powershell -NoProfile -Command ^
  "Set-Location -LiteralPath '%~dp0';" ^
  "node node_modules\typescript\bin\tsc -b; if ($LASTEXITCODE -ne 0) { Write-Host '타입 오류 — 빌드 중단' -ForegroundColor Red; exit 1 };" ^
  "node node_modules\vite\bin\vite.js build;" ^
  "$t = Join-Path $env:TEMP 'ocarina-master-dist';" ^
  "if (-not (Test-Path (Join-Path $t 'index.html'))) { Write-Host '빌드 실패 — 산출물 없음' -ForegroundColor Red; exit 1 };" ^
  "if (Test-Path dist) { Remove-Item -Recurse -Force dist };" ^
  "Copy-Item -Recurse $t dist;" ^
  "Write-Host ('빌드 완료 → ' + (Resolve-Path dist)) -ForegroundColor Green"
echo.
pause
