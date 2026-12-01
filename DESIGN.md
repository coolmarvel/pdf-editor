# DESIGN.md - PDF Editor 1.x (데스크톱)

이 저장소의 화면 규칙. 내용은 웹 버전 `~/pdf-editor-live/DESIGN.md`(클래식 v2, sh-design-system 0.1.3)와 같고, 여기에는 이 저장소에서 다른 점과 파일 위치만 적는다.

- **원본 디자인 시스템**: `~/sh-design-system` v0.1.3, `sh-classic` 레퍼런스 + `brand-compositor` 테마. 설치 기록 `sh-ds.json`, 생성 토큰 `design-tokens/{css,js}/`
  (`node ~/sh-design-system/bin/sh-ds.mjs init --platform css,js --theme brand-compositor`). 레퍼런스 계약 원본은 `.claude/data/references/sh-classic/DESIGN.md`(미추적, 같은 명령이 다시 만든다).
- **코드가 읽는 SSOT**: `src/renderer/src/classic/tokens.ts`(+ `skins.ts` 13종, `base.css`), MUI 테마 `src/renderer/src/theme.ts`. 값은 pdf-editor-live
  `packages/editor/src/renderer/classic/` 와 같다(세미콜론 없는 스타일만 다름, 손으로 동기화). `test/tokens.test.ts` 가 `design-tokens/js/tokens.json` 과의 어긋남을 잡는다.

## 핵심 규칙 (sh-design-system 0.1.3)

- 반경 0, 모든 선 1px, 컨트롤 24px, 베벨 버튼, 전환 0ms. 기본 크롬은 **회색** 스킨(보기 -> 스킨에서 13종, 파랑은 선택지 하나).
- 강조 `#336ef1`(브랜드 `#3b74f2` 의 흰 글자 대비 AA 음영)은 주 버튼 하나·포커스·진행에만. 선택 행·메뉴의 현재 값은 `accentSubtle` 면 + 진한 글자. 삭제류는 빨강.
- 글꼴: 맑은 고딕 -> Apple SD Gothic Neo -> Noto Sans CJK KR -> Noto Sans KR. **돋움 없음**, 크기는 정수 px, 10px 미만 금지, 크롬 글자 상한 14px.
  PDF 본문 서체 대응(`editor/draw.ts` 의 돋움 매칭)은 문서 내용이라 이 규칙과 별개.
- 대화상자 제목 띠 28px · 13px 굵게. 탭은 높이 24 고정, 선택해도 굵기·크기 불변, 밑줄 indicator 없음. 툴바 구분선 1px 단선. 스크롤바 12px.
  체크박스는 13px 흰 상자 + 진한 체크(accent 채움 아님). 입력 hover 테두리 `hoverEdge`.

## 아이콘

- 툴바·도구 메뉴·페이지 패널·페이지 관리·상단 바·상태 줄은 **두 색 평면 아이콘**(`src/renderer/src/components/icons.tsx` 의 `flat`): 16×16 격자, 1px 윤곽은 x.5 좌표,
  면은 정수 좌표, 색은 `tokens.ts` 의 `icon` 팔레트(26색, `--sh-color-icon-*`)만. 16 또는 32(2배)로만 그린다. 비활성은 불투명도 0.35(`base.css` `.sh-icon2`), 켜진 도구는 버튼 면으로 표시하고 아이콘 색은 바꾸지 않는다.
- 기호(꺾쇠·닫기·더하기)·글자 서식(B·I·U·정렬)·옵션 바의 회색 라벨 아이콘은 lucide 단색 선(1.75) 그대로.
- export 이름과 `data-testid="<이름>Icon"` 은 계약이다(`e2e/pages-check.cjs`·`visual-check.cjs` 가 클릭한다).

## 이 저장소만의 차이

- `theme.ts` 의 `ui.gray`·`ui.brand` 등은 옛 호출부를 위한 호환 뷰(클래식 값에 매핑). 새 코드는 `ui.classic`.
- 툴바·옵션 바 컴포넌트는 웹과 파일 구성이 다르다(`Toolbar.tsx`·`SubToolbar.tsx` 한 파일씩).
