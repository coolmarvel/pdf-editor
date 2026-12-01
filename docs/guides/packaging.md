---
title: 배포 패키징 가이드
created: 2026-07-09
updated: 2026-12-01
domain: packaging
---

# 배포 패키징 가이드

## 개요

Windows 와 macOS 설치 파일을 만드는 현재 규칙의 SSOT다. 여러 에이전트가 Windows/맥에서 번갈아 작업해도
패키징 설정을 임의로 바꾸지 않도록, 이 문서를 먼저 확인한다.

## 공통 규칙

- 릴리스 전 검증은 `npm run typecheck && npm test && npm run build`.
- 릴리스급 변경은 `package.json`/`package-lock.json` version, `docs/session-log.md`, `docs/todo.md`,
  `docs/changelog.md`를 같은 턴에 갱신한다.
- MINOR 승격은 사용자 선언이 있을 때만 한다. 일반 수정은 PATCH.
- 개발 기준 런타임은 Node 24 LTS 계열. npm 12의 install-script 승인 기능 때문에 `package.json`의
  `allowScripts`에 `esbuild` 두 버전을 명시해 둔다.
- `release/`는 `.gitignore` 대상이다. 설치 파일은 용량이 커서 git 에 직접 커밋하지 않는다.

## release/ 보관·배포 정책

`release/`는 로컬 빌드 산출물 보관 폴더다. git 에 올리지 않고, 공개 배포가 필요하면 GitHub Release
자산으로 업로드한다.

배포 대상 설치 파일은 최신 버전 기준 3개다.

- Windows: `release/PDF-Editor-Setup-<version>.exe`
- macOS Apple Silicon: `release/PDF-Editor-<version>-arm64.dmg`
- macOS Intel: `release/PDF-Editor-<version>-x64.dmg`

`x64`는 `x86_64`/`amd64`와 같은 Intel Mac 대상이다. 따라서 `amd64.dmg`라는 별도 파일을 만들지 않고,
Electron Builder 표준 명칭인 `x64` 파일명으로 통일한다. 새 버전을 굽고 검증한 뒤에는 이전 버전의 exe/dmg는
혼동을 막기 위해 로컬에서 정리한다. 빌드 중간 산출물(`mac/`, `mac-arm64/`, `*.yml`, `*.blockmap`)과
예전 버전 설치 파일도 git 에 올리지 않는다.

일반 git push 에는 큰 바이너리 파일 제한과 저장소 비대화 문제가 있으므로 설치 파일 커밋은 금지한다.
필요하면 GitHub Release 자산 업로드 스크립트를 사용한다. Git LFS 는 별도 용량/트래픽 관리가 필요하므로
현재 기본 정책으로 쓰지 않는다.

## Windows

- 명령: `npm run dist:win`
- 산출물: `release/PDF-Editor-Setup-<version>.exe`
- 설정: `package.json`의 `build.win`/`build.nsis`
- App ID: `seonghyunlee.pdfeditor` (`package.json`의 전역 `build.appId`)
- Windows 표시 이름·설치 바로가기 이름은 `PDF Editor`(1.8.1~, 설치 앱 이름 규칙 2026-11-27 — 1.8.0 이하는 한글 `PDF 편집기`).
  설정·저장 서명함은 `%AppData%\pdf-editor`(package.json `name`)라 이름을 바꿔도 이어진다.

**같은 appId·같은 파일 이름 규칙(2026-12-01)**: 모노레포 `~/pdf-editor-live/apps/desktop` 2.x 도 appId `seonghyunlee.pdfeditor`, 인스톨러 `PDF-Editor-Setup-<판>.exe` 다.
바탕화면 `seonghyun` 폴더에는 두 인스톨러(1.x 와 2.x)가 같이 놓일 수 있으니 옛 판을 지울 때는 정확한 파일 이름만 지운다(`PDF-Editor-Setup-*.exe` glob 금지).
같은 appId 라 같은 PC 에 1.x 를 설치하면 2.x 설치본과 같은 앱으로 취급될 수 있다: 설치 여부는 사용자가 고른다.

2026-07-09 이전 Windows 설치본은 예전 appId 로 만들어졌을 수 있다. 새 인스톨러는
`seonghyunlee.pdfeditor`를 쓰므로, 첫 Windows 실물 테스트에서 기존 설치본 업그레이드/제거 동작을 확인한다.

## macOS

- 명령:
  - `npm run dist:mac` — 현재 맥 CPU 기준 기본값
  - `npm run dist:mac:arm64` — Apple Silicon(M1/M2/M3/M4)용
  - `npm run dist:mac:x64` — Intel Mac용 (`x64` = `x86_64` = `amd64`)
- 산출물:
  - `release/PDF-Editor-<version>-arm64.dmg`
  - `release/PDF-Editor-<version>-x64.dmg`
- 구현: `scripts/dist-mac.cjs`
- Bundle ID: `seonghyunlee.pdfeditor`

macOS 번들의 내부 이름은 반드시 ASCII `PDFEditor`를 유지한다.

- `CFBundleName`: `PDFEditor`
- `CFBundleExecutable`: `PDFEditor`
- Helper app 이름: `PDFEditor Helper...`
- 외부 `.app` 폴더명: `PDF Editor.app`
- Finder 표시 이름: `CFBundleDisplayName = PDF Editor` (1.8.1~, macOS 미검증 — 맥 세션에서 DMG 확인)

2026-07-09 사고: 내부 제품명/실행 파일명/helper 이름까지 한글 `PDF 편집기`로 만들면 macOS에서
시작 즉시 `EXC_BREAKPOINT(SIGTRAP)` / `CrBrowserMain` / V8 스택으로 크래시했다. `app.asar`는 정상이고,
내부 이름을 `PDFEditor`로 통일한 번들은 정상 실행됐다. 외부 `.app` 폴더명만 한글인 것은 안전하다.

Developer ID 인증서가 아직 없으므로 `scripts/dist-mac.cjs`는 DMG 생성 전 ad-hoc `codesign --sign -`으로
내부 프레임워크 서명을 정리한다. 정식 배포 전에는 `Developer ID Application` 인증서와 notarization을 추가한다.

`scripts/dist-mac.cjs`는 `--x64`, `--amd64`, `--intel`, `--arm64`, `MAC_ARCH=x64|arm64`를 지원한다.
Intel Mac 대상은 Electron Builder 기준 명칭인 `x64`로 파일명을 남긴다.

## GitHub Release 업로드 (포트폴리오 다운로드 링크용)

`coolmarvel_portfolio` 사이트가 `coolmarvel/pdf-editor` GitHub Releases 의 자산 URL 을 다운로드 링크로 쓴다.
인스톨러를 구운 뒤 공개 배포가 필요하면:

```bash
bash scripts/upload-release-win.sh <classic token> [버전]   # exe (WSL, release/ 산출물)
bash scripts/upload-release-mac.sh <classic token> [버전] [dmg 경로]   # dmg (맥 또는 WSL)
```

- 버전 생략 시 `package.json` 값. 두 스크립트 모두 **같은 태그의 릴리스가 있으면 자산만 추가**
  (win/mac 어느 쪽이 먼저 올라가도 안전).
- macOS 는 arm64/x64 각각 한 번씩 올린다. dmg 경로를 넘기면 파일명에서 아키텍처를 자동 판별해
  GitHub 자산명을 `PDF-Editor-<v>-arm64.dmg` / `PDF-Editor-<v>-x64.dmg` 로 맞춘다.
- 자산 이름은 ASCII (`PDF-Editor-Setup-<v>.exe`, `PDF-Editor-<v>-arm64.dmg`,
  `PDF-Editor-<v>-x64.dmg`) — 포트폴리오 링크와 1:1.
- 2026-07-10: v1.4.7 mac 스크립트가 버전 하드코딩이라 릴리스마다 복사본이 쌓이던 것을 파라미터화로 정리
  (하드코딩 `upload-release.sh` 삭제).

v1.8.1 예시:

```bash
bash scripts/upload-release-mac.sh "$GH_TOKEN" 1.8.1 release/PDF-Editor-1.8.1-arm64.dmg
bash scripts/upload-release-mac.sh "$GH_TOKEN" 1.8.1 release/PDF-Editor-1.8.1-x64.dmg
```

## 관련 코드

- `package.json`: npm scripts, electron-builder 기본 설정
- `scripts/dist-mac.cjs`: macOS DMG 생성 후처리
- `scripts/upload-release-win.sh` / `upload-release-mac.sh`: GitHub Release 업로드
- `build/icon.png`, `build/icon.ico`: 앱/설치 아이콘
