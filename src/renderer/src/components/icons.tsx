/**
 * 앱 아이콘 세트: `~/pdf-editor-live/packages/editor/src/renderer/components/icons.tsx` 와 같은 그림(이 저장소에 있는 export 만). 호출부 API(`fontSize`·`sx`·`color` 등 MUI SvgIcon props)와 `data-testid="<이름>Icon"` 은 그대로다.
 *
 * 1) 두 색 평면 그림(`flat`): 툴바·도구 메뉴·페이지 패널·상태 줄처럼 도구를 고르는 자리(sh-design-system 0.1.3 DESIGN.md §7).
 *    16×16 격자, 1px 윤곽은 x.5 좌표, 면 가장자리는 정수 좌표라 16px 에서 선이 픽셀에 맞는다(그 사이 크기로 키우면 흐려진다, 2배 32 는 괜찮다).
 *    색은 `classic/tokens` 의 `icon` 팔레트만 쓰고 그림에 들어 있다: 상태에 따라 다시 칠하지 않는다. 비활성은 base.css 가 불투명도 0.35.
 *    직접 그린 그림이다(다른 제품 아이콘을 베끼지 않는다).
 * 2) 단색 선 아이콘(`line`, lucide): 화살표·꺾쇠·닫기·더하기 같은 기호, 글자 서식(B·I·U·정렬), 옵션 바의 "라벨: 컨트롤" 회색 의미 아이콘.
 *    글자처럼 currentColor 를 따라야 하는 자리라 단색으로 둔다. SvgIcon 기본 CSS(fill: currentColor)가 lucide 의 fill="none" 을 덮으므로 되돌린다.
 */
import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon'
import * as L from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { icon as P } from '../classic/tokens'

const STROKE_WIDTH = 1.75

function line(Icon: LucideIcon, name: string): (props: SvgIconProps) => JSX.Element {
  const C = (props: SvgIconProps): JSX.Element => (
    <SvgIcon component={Icon} inheritViewBox {...({ strokeWidth: STROKE_WIDTH, 'data-testid': `${name}Icon` } as object)} {...props} sx={{ fill: 'none', ...props.sx }} />
  )
  C.displayName = name
  return C
}

/** 두 색 아이콘 표시용 클래스: base.css 의 비활성 불투명도가 이것을 찾는다 */
const FLAT_CLASS = 'sh-icon2'

function flat(art: JSX.Element, name: string): (props: SvgIconProps) => JSX.Element {
  const C = ({ className, ...props }: SvgIconProps): JSX.Element => (
    <SvgIcon viewBox="0 0 16 16" {...({ 'data-testid': `${name}Icon` } as object)} {...props} className={className ? `${FLAT_CLASS} ${className}` : FLAT_CLASS}>
      {art}
    </SvgIcon>
  )
  C.displayName = name
  return C
}

// ── 그림 부품 ────────────────
/** 직선 도형을 픽셀에 딱 맞춘다(사선·곡선에는 쓰지 않는다) */
const K = { shapeRendering: 'crispEdges' } as const
/** 채움 + 1px 윤곽 */
const fs = (fill: string, stroke: string) => ({ fill, stroke, strokeWidth: 1 })
/** 윤곽선만 */
const st = (stroke: string, w = 1) => ({ fill: 'none', stroke, strokeWidth: w })
/** 둥근 끝 선 */
const rd = (stroke: string, w = 1) => ({ fill: 'none', stroke, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' }) as const

/** 접힌 귀가 있는 종이: 바깥 (x0,y0)-(x1,y1) 픽셀 사각형, 귀 3px */
function Paper({ x0, y0, x1, y1, fold = 3 }: { x0: number; y0: number; x1: number; y1: number; fold?: number }): JSX.Element {
  const l = x0 + 0.5
  const t = y0 + 0.5
  const r = x1 - 0.5
  const b = y1 - 0.5
  return (
    <>
      <path d={`M${l} ${t}H${r - fold}L${r} ${t + fold}V${b}H${l}Z`} {...fs(P.paper, P.line)} />
      <path d={`M${r - fold} ${t}V${t + fold}H${r}`} {...fs(P.paperShade, P.line)} {...K} />
    </>
  )
}

/** 종이 안 글줄(1px, line-light): [x, y, 길이] */
const Lines = ({ rows, color = P.lineLight }: { rows: [number, number, number][]; color?: string }): JSX.Element => (
  <path d={rows.map(([x, y, w]) => `M${x} ${y + 0.5}h${w}`).join('')} {...st(color)} {...K} />
)

/** 초록 + 배지(흰 테두리로 아래 그림과 떼어 놓는다): 가운데 (cx, cy), 팔 길이 3 */
const PlusBadge = ({ cx, cy }: { cx: number; cy: number }): JSX.Element => {
  const d = `M${cx - 1} ${cy - 3}h2v2h2v2h-2v2h-2v-2h-2v-2h2z`
  return (
    <>
      <path d={d} fill="none" stroke={P.paper} strokeWidth={2} strokeLinejoin="round" />
      <path d={d} fill={P.green} {...K} />
    </>
  )
}

/** 파란 블록 화살표(윤곽 blue-dark): 위쪽을 가리키는 모양을 회전한다 */
const BlockArrow = ({ rotate = 0 }: { rotate?: number }): JSX.Element => (
  <path d="M8 1.5L13.5 7H10.5V14.5H5.5V7H2.5Z" {...fs(P.blue, P.blueDark)} strokeLinejoin="miter" transform={rotate ? `rotate(${rotate} 8 8)` : undefined} />
)

/** 돌리기: 오른쪽 아래 종이 + 위에서 왼쪽으로 내려오는 파란 굽은 화살표(시계 반대). 오른쪽은 좌우 뒤집기 */
const Rotate = ({ dir }: { dir: 'left' | 'right' }): JSX.Element => (
  <g transform={dir === 'right' ? 'matrix(-1 0 0 1 16 0)' : undefined}>
    <Paper x0={7} y0={6} x1={15} y1={16} fold={2} />
    <path d="M14 3H8C5.2 3 3 5.2 3 8V9" {...st(P.blue, 2)} />
    <path d="M0 9H6L3 13Z" fill={P.blue} />
  </g>
)

/** 돋보기 렌즈 + 손잡이, 가운데 기호(+ / - / 없음) */
const Magnifier = ({ sign }: { sign?: '+' | '-' }): JSX.Element => (
  <>
    <path d="M9.5 9.5L14 14" {...rd(P.line, 2.5)} />
    <circle cx="6.5" cy="6.5" r="5" {...fs(P.blueLight, P.blueDark)} />
    {sign && <path d={sign === '+' ? 'M4 6.5h5M6.5 4v5' : 'M4 6.5h5'} {...st(P.ink, 1.5)} />}
  </>
)

// ── 그림 ────────────────
const ART = {
  pages: (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" {...fs(P.paper, P.line)} {...K} />
      <rect x="2" y="3" width="4" height="10" fill={P.blueLight} {...K} />
      <path d="M6.5 3V13" {...st(P.line)} {...K} />
      <rect x="3" y="4" width="2" height="3" fill={P.blue} {...K} />
      <rect x="3" y="8" width="2" height="3" fill={P.blue} {...K} />
      <Lines
        rows={[
          [8, 5, 5],
          [8, 7, 5],
          [8, 9, 4],
        ]}
      />
    </>
  ),
  cursor: <path d="M3.5 1.5V13.5L6.5 10.5L8.5 14.5L10.5 13.5L8.5 9.5H12.5Z" {...fs(P.paper, P.ink)} strokeLinejoin="round" />,
  undo: (
    <>
      <path d="M5 6H9.5C12 6 14 7.8 14 10S12 14 9.5 14H6" {...st(P.blue, 2)} />
      <path d="M1 6L5 2V10Z" fill={P.blue} />
    </>
  ),
  redo: (
    <>
      <path d="M11 6H6.5C4 6 2 7.8 2 10S4 14 6.5 14H10" {...st(P.blue, 2)} />
      <path d="M15 6L11 2V10Z" fill={P.blue} />
    </>
  ),
  /** 글자 T(ink, 픽셀 블록) */
  glyphT: (
    <>
      <rect x="3" y="2" width="10" height="2" fill={P.ink} {...K} />
      <rect x="7" y="4" width="2" height="10" fill={P.ink} {...K} />
    </>
  ),
  /** 텍스트 추가: T + 초록 + */
  addText: (
    <>
      <rect x="1" y="2" width="10" height="2" fill={P.ink} {...K} />
      <rect x="5" y="4" width="2" height="10" fill={P.ink} {...K} />
      <PlusBadge cx={12} cy={11} />
    </>
  ),
  /** 텍스트 수정: 입력칸 안 선택된 글줄 + I 커서 */
  editText: (
    <>
      <rect x="0.5" y="4.5" width="15" height="7" {...fs(P.paper, P.line)} {...K} />
      <rect x="2" y="6" width="6" height="4" fill={P.blueLight} {...K} />
      <rect x="3" y="7" width="4" height="2" fill={P.blue} {...K} />
      <path d="M10.5 3V13M9 2.5H12M9 13.5H12" {...st(P.ink)} {...K} />
    </>
  ),
  eraser: (
    <>
      <path d="M9.5 1.5L14.5 6.5L9.5 11.5L4.5 6.5Z" {...fs(P.red, P.redDark)} strokeLinejoin="round" />
      <path d="M4.5 6.5L9.5 11.5L7.5 13.5H4.5L1.5 10.5Z" {...fs(P.paper, P.line)} strokeLinejoin="round" />
      <path d="M9 14.5H14.5" {...st(P.line)} {...K} />
    </>
  ),
  highlighter: (
    <>
      <rect x="1" y="13" width="14" height="2" fill={P.yellow} {...K} />
      <path d="M10.5 1.5L14.5 5.5L8.5 11.5L4.5 7.5Z" {...fs(P.yellowLight, P.yellowDark)} strokeLinejoin="round" />
      <path d="M4.5 7.5L8.5 11.5L6.5 12.5H3.5V9.5Z" {...fs(P.yellow, P.yellowDark)} strokeLinejoin="round" />
    </>
  ),
  pencil: (
    <>
      <path d="M11.5 1.5L14.5 4.5L5.5 13.5L2.5 10.5Z" {...fs(P.yellow, P.yellowDark)} strokeLinejoin="round" />
      <path d="M10 3L13 6" {...st(P.yellowDark)} />
      <path d="M2.5 10.5L5.5 13.5L1.5 14.5Z" {...fs(P.paperShade, P.line)} strokeLinejoin="round" />
    </>
  ),
  image: (
    <>
      <rect x="1.5" y="2.5" width="13" height="11" {...fs(P.blueLight, P.line)} {...K} />
      <path d="M2 13L6 8L9 11L11 9L14 13Z" fill={P.green} />
      <rect x="10" y="4" width="3" height="3" fill={P.yellow} {...K} />
    </>
  ),
  stamp: (
    <>
      <rect x="6.5" y="1.5" width="3" height="5" {...fs(P.orangeLight, P.orangeDark)} {...K} />
      <rect x="2.5" y="6.5" width="11" height="4" {...fs(P.orange, P.orangeDark)} {...K} />
      <rect x="2" y="12" width="12" height="2" fill={P.red} {...K} />
    </>
  ),
  rect: <rect x="2.5" y="3.5" width="11" height="9" {...fs(P.blueLight, P.blueDark)} {...K} />,
  ellipse: <ellipse cx="8" cy="8" rx="6.5" ry="5.5" {...fs(P.blueLight, P.blueDark)} />,
  cross: <path d="M3 3L13 13M13 3L3 13" {...st(P.red, 2.25)} strokeLinecap="square" />,
  checkMark: <path d="M2 8.5L6 12.5L14 4.5" {...st(P.green, 2.25)} strokeLinecap="square" />,
  sign: (
    <>
      <path d="M1.5 13.5H14.5" {...st(P.line)} {...K} />
      <path d="M2 11C3 7 4 4 5 5S4.5 11 6 11 7.5 7 8.5 7.5 9.5 10.5 10.5 10 12 8 14 8" {...rd(P.blueDark, 1.25)} />
    </>
  ),
  note: (
    <>
      <path d="M1.5 2.5H14.5V11.5H7.5L4.5 14.5V11.5H1.5Z" {...fs(P.yellowLight, P.yellowDark)} strokeLinejoin="round" />
      <Lines
        rows={[
          [4, 5, 8],
          [4, 8, 6],
        ]}
        color={P.yellowDark}
      />
    </>
  ),
  link: (
    <g transform="rotate(-45 8 8)">
      <rect x="0.5" y="5.5" width="8" height="5" rx="2.5" {...st(P.blueDark, 1.5)} />
      <rect x="7.5" y="5.5" width="8" height="5" rx="2.5" {...st(P.blue, 1.5)} />
    </g>
  ),
  watermark: (
    <>
      <Paper x0={1} y0={0} x1={12} y1={16} />
      <Lines
        rows={[
          [3, 5, 5],
          [3, 7, 6],
          [3, 9, 3],
        ]}
      />
      <path d="M11.5 6C11.5 6 8.5 9.5 8.5 11.5A3 3 0 0 0 14.5 11.5C14.5 9.5 11.5 6 11.5 6Z" {...fs(P.blue, P.blueDark)} />
    </>
  ),
  layout: (
    <>
      <rect x="1.5" y="1.5" width="13" height="13" {...fs(P.paper, P.line)} {...K} />
      <rect x="2" y="2" width="12" height="3" fill={P.blueLight} {...K} />
      <rect x="2" y="6" width="4" height="8" fill={P.blueLight} {...K} />
      <path d="M1.5 5.5H14.5M6.5 5.5V14.5" {...st(P.line)} {...K} />
    </>
  ),
  grid: (
    <>
      <rect x="1.5" y="1.5" width="5" height="5" {...fs(P.paper, P.line)} {...K} />
      <rect x="9.5" y="1.5" width="5" height="5" {...fs(P.blueLight, P.blueDark)} {...K} />
      <rect x="1.5" y="9.5" width="5" height="5" {...fs(P.paper, P.line)} {...K} />
      <rect x="9.5" y="9.5" width="5" height="5" {...fs(P.paper, P.line)} {...K} />
    </>
  ),
  pageSingle: (
    <>
      <Paper x0={3} y0={1} x1={13} y1={15} />
      <Lines
        rows={[
          [5, 5, 4],
          [5, 7, 6],
          [5, 9, 6],
          [5, 11, 4],
        ]}
      />
    </>
  ),
  pageDouble: (
    <>
      <rect x="0.5" y="2.5" width="7" height="11" {...fs(P.paper, P.line)} {...K} />
      <rect x="8.5" y="2.5" width="7" height="11" {...fs(P.paper, P.line)} {...K} />
      <Lines
        rows={[
          [2, 5, 4],
          [2, 7, 4],
          [2, 9, 3],
          [10, 5, 4],
          [10, 7, 4],
          [10, 9, 3],
        ]}
      />
    </>
  ),
  fit: (
    <>
      <rect x="4.5" y="4.5" width="7" height="7" {...fs(P.paper, P.line)} {...K} />
      <path d="M1.5 5V1.5H5M11 1.5H14.5V5M14.5 11V14.5H11M5 14.5H1.5V11" {...st(P.blue)} {...K} />
    </>
  ),
  scrollContinuous: (
    <>
      <path d="M3.5 0V6.5H12.5V0" {...fs(P.paper, P.line)} {...K} />
      <path d="M3.5 16V8.5H12.5V16" {...fs(P.paper, P.line)} {...K} />
      <Lines
        rows={[
          [5, 2, 6],
          [5, 4, 4],
          [5, 11, 6],
          [5, 13, 4],
        ]}
      />
    </>
  ),
  scrollPaged: (
    <>
      <rect x="3.5" y="3.5" width="9" height="9" {...fs(P.paper, P.line)} {...K} />
      <Lines
        rows={[
          [5, 6, 6],
          [5, 8, 4],
        ]}
      />
      <path d="M5 3L8 0L11 3Z" fill={P.blue} />
      <path d="M5 13L8 16L11 13Z" fill={P.blue} />
    </>
  ),
  rotateLeft: <Rotate dir="left" />,
  rotateRight: <Rotate dir="right" />,
  trash: (
    <>
      <path d="M3.5 4.5H12.5L11.5 14.5H4.5Z" {...fs(P.redLight, P.redDark)} strokeLinejoin="round" />
      <path d="M6.5 6.5V12.5M9.5 6.5V12.5" {...st(P.redDark)} {...K} />
      <path d="M6.5 2.5V1.5H9.5V2.5" {...st(P.redDark)} {...K} />
      <rect x="1.5" y="2.5" width="13" height="2" {...fs(P.red, P.redDark)} {...K} />
    </>
  ),
  copy: (
    <>
      <rect x="1.5" y="1.5" width="8" height="10" {...fs(P.paperShade, P.line)} {...K} />
      <rect x="5.5" y="4.5" width="9" height="11" {...fs(P.paper, P.blueDark)} {...K} />
      <Lines
        rows={[
          [7, 7, 6],
          [7, 9, 6],
          [7, 11, 6],
          [7, 13, 4],
        ]}
        color={P.blue}
      />
    </>
  ),
  download: (
    <>
      <path d="M1.5 10.5V14.5H14.5V10.5" {...fs(P.paperShade, P.line)} {...K} />
      <path d="M5.5 0.5H10.5V6.5H13.5L8 12L2.5 6.5H5.5Z" {...fs(P.blue, P.blueDark)} strokeLinejoin="miter" />
    </>
  ),
  printer: (
    <>
      <rect x="4.5" y="0.5" width="7" height="5" {...fs(P.paper, P.line)} {...K} />
      <rect x="0.5" y="5.5" width="15" height="6" {...fs(P.paperShade, P.line)} {...K} />
      <rect x="12" y="7" width="2" height="1" fill={P.green} {...K} />
      <rect x="3.5" y="9.5" width="9" height="6" {...fs(P.paper, P.line)} {...K} />
      <Lines
        rows={[
          [5, 11, 6],
          [5, 13, 4],
        ]}
      />
    </>
  ),
  search: <Magnifier />,
  zoomIn: <Magnifier sign="+" />,
  zoomOut: <Magnifier sign="-" />,
  hand: (
    <path
      d="M4.5 9V4.5C4.5 3.9 5 3.5 5.5 3.5S6.5 3.9 6.5 4.5V8M6.5 8V2.5C6.5 1.9 7 1.5 7.5 1.5S8.5 1.9 8.5 2.5V8M8.5 8V3.5C8.5 2.9 9 2.5 9.5 2.5S10.5 2.9 10.5 3.5V8M10.5 8V5.5C10.5 4.9 11 4.5 11.5 4.5S12.5 4.9 12.5 5.5V10.5C12.5 13 11 14.5 8.5 14.5H7.5C6 14.5 5 13.8 4.3 12.6L2.3 9.6C2 9 2.2 8.4 2.7 8.2S3.8 8.1 4.1 8.6L4.5 9.2Z"
      {...fs(P.paper, P.line)}
      strokeLinejoin="round"
    />
  ),
  filePlus: (
    <>
      <Paper x0={1} y0={0} x1={12} y1={16} />
      <Lines
        rows={[
          [3, 5, 5],
          [3, 7, 6],
        ]}
      />
      <PlusBadge cx={12} cy={12} />
    </>
  ),
  fileUp: (
    <>
      <Paper x0={1} y0={0} x1={12} y1={16} />
      <Lines
        rows={[
          [3, 5, 5],
          [3, 7, 6],
        ]}
      />
      <path d="M12 8L15 11H13V15H11V11H9Z" fill="none" stroke={P.paper} strokeWidth={2} strokeLinejoin="round" />
      <path d="M12 8L15 11H13V15H11V11H9Z" fill={P.green} />
    </>
  ),
  fileText: (
    <>
      <Paper x0={2} y0={0} x1={14} y1={16} />
      <Lines
        rows={[
          [4, 5, 5],
          [4, 7, 8],
          [4, 9, 8],
          [4, 11, 6],
        ]}
        color={P.blue}
      />
    </>
  ),
  squareDashed: (
    <>
      <rect x="2.5" y="2.5" width="11" height="11" fill={P.paper} stroke={P.line} strokeDasharray="2 1" {...K} />
      <path d="M6 6L10 10M10 6L6 10" {...st(P.red, 1.5)} />
    </>
  ),
} satisfies Record<string, JSX.Element>

// ── 상단 툴바(두 색) ────────────────
export const IconPages = flat(ART.pages, 'IconPages')
export const IconCursor = flat(ART.cursor, 'IconCursor')
export const IconUndo = flat(ART.undo, 'IconUndo')
export const IconRedo = flat(ART.redo, 'IconRedo')
export const IconText = flat(ART.addText, 'IconText')
export const IconTextEdit = flat(ART.editText, 'IconTextEdit')
export const IconEraser = flat(ART.eraser, 'IconEraser')
export const IconHighlighter = flat(ART.highlighter, 'IconHighlighter')
export const IconPen = flat(ART.pencil, 'IconPen')
export const IconImage = flat(ART.image, 'IconImage')
export const IconStamp = flat(ART.stamp, 'IconStamp')
export const IconSquare = flat(ART.rect, 'IconSquare')
export const IconCircle = flat(ART.ellipse, 'IconCircle')
export const IconCross = flat(ART.cross, 'IconCross')
export const IconCheck = flat(ART.checkMark, 'IconCheck')
export const IconSign = flat(ART.sign, 'IconSign')
export const IconWatermark = flat(ART.watermark, 'IconWatermark')
export const IconNote = flat(ART.note, 'IconNote')
export const IconLink = flat(ART.link, 'IconLink')
export const IconLayout = flat(ART.layout, 'IconLayout')
export const IconGrid = flat(ART.grid, 'IconGrid')
export const IconChevronDown = line(L.ChevronDown, 'IconChevronDown')
export const IconPageSingle = flat(ART.pageSingle, 'IconPageSingle')
export const IconPageDouble = flat(ART.pageDouble, 'IconPageDouble')
export const IconFit = flat(ART.fit, 'IconFit')
export const IconScrollContinuous = flat(ART.scrollContinuous, 'IconScrollContinuous')
export const IconScrollPaged = flat(ART.scrollPaged, 'IconScrollPaged')
export const IconRotateLeft = flat(ART.rotateLeft, 'IconRotateLeft')
export const IconRotateRight = flat(ART.rotateRight, 'IconRotateRight')

// ── 그 외 화면 (이름은 옛 lucide 이름 그대로) ───────────
// 문서·페이지 동작(두 색): 페이지 패널 메뉴·페이지 관리 툴바·상단 바·상태 줄
export const Trash2 = flat(ART.trash, 'Trash2')
export const FileUp = flat(ART.fileUp, 'FileUp')
export const RotateCw = flat(ART.rotateRight, 'RotateCw')
export const RotateCcw = flat(ART.rotateLeft, 'RotateCcw')
export const FileText = flat(ART.fileText, 'FileText')
export const Copy = flat(ART.copy, 'Copy')
export const ZoomIn = flat(ART.zoomIn, 'ZoomIn')
export const ZoomOut = flat(ART.zoomOut, 'ZoomOut')
export const Undo2 = flat(ART.undo, 'Undo2')
export const Redo2 = flat(ART.redo, 'Redo2')
export const Type = flat(ART.glyphT, 'Type')
export const SquareDashed = flat(ART.squareDashed, 'SquareDashed')
export const Download = flat(ART.download, 'Download')
export const Printer = flat(ART.printer, 'Printer')
export const Hand = flat(ART.hand, 'Hand')
export const FilePlus = flat(ART.filePlus, 'FilePlus')
export const ImageIcon = flat(ART.image, 'ImageIcon')
export const LayoutGrid = flat(ART.grid, 'LayoutGrid')
export const Pencil = flat(ART.pencil, 'Pencil')
export const Search = flat(ART.search, 'Search')
export const ArrowUp = flat(<BlockArrow />, 'ArrowUp')
export const ArrowRight = flat(<BlockArrow rotate={90} />, 'ArrowRight')
export const ArrowDown = flat(<BlockArrow rotate={180} />, 'ArrowDown')
export const ArrowLeft = flat(<BlockArrow rotate={270} />, 'ArrowLeft')
/** 주 버튼(파랑 채움) 안처럼 글자색을 따라야 하는 자리의 파일 열기 */
export const FileUpLine = line(L.FileUp, 'FileUpLine')

// 기호·글자 서식·옵션 바 라벨(단색 선)
export const Plus = line(L.Plus, 'Plus')
export const AlignVerticalJustifyStart = line(L.AlignVerticalJustifyStart, 'AlignVerticalJustifyStart')
export const AlignVerticalJustifyCenter = line(L.AlignVerticalJustifyCenter, 'AlignVerticalJustifyCenter')
export const AlignVerticalJustifyEnd = line(L.AlignVerticalJustifyEnd, 'AlignVerticalJustifyEnd')
export const Shield = line(L.Shield, 'Shield')
export const SquareDashedMousePointer = line(L.SquareDashedMousePointer, 'SquareDashedMousePointer')
export const EllipsisVertical = line(L.EllipsisVertical, 'EllipsisVertical')
export const Minus = line(L.Minus, 'Minus')
export const Spline = line(L.Spline, 'Spline')
export const Layers = line(L.Layers, 'Layers')
export const Languages = line(L.Languages, 'Languages')
export const ChevronUp = line(L.ChevronUp, 'ChevronUp')
export const ChevronDown = line(L.ChevronDown, 'ChevronDown')
export const Grid3x3 = line(L.Grid3x3, 'Grid3x3')
export const Underline = line(L.Underline, 'Underline')
export const Italic = line(L.Italic, 'Italic')
export const Bold = line(L.Bold, 'Bold')
export const Baseline = line(L.Baseline, 'Baseline')
export const PaintBucket = line(L.PaintBucket, 'PaintBucket')
export const AlignLeft = line(L.AlignLeft, 'AlignLeft')
export const AlignCenter = line(L.AlignCenter, 'AlignCenter')
export const AlignRight = line(L.AlignRight, 'AlignRight')
export const FilePen = line(L.FilePen, 'FilePen')
export const Contrast = line(L.Contrast, 'Contrast')
export const Check = line(L.Check, 'Check')
export const Droplets = line(L.Droplets, 'Droplets')
export const PenLine = line(L.PenLine, 'PenLine')
export const Zap = line(L.Zap, 'Zap')
export const BookOpen = line(L.BookOpen, 'BookOpen')
export const Maximize = line(L.Maximize, 'Maximize')
export const ChevronLeft = line(L.ChevronLeft, 'ChevronLeft')
export const ChevronRight = line(L.ChevronRight, 'ChevronRight')
export const X = line(L.X, 'X')
