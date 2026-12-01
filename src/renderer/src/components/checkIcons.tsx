/**
 * 클래식 체크박스·라디오 그림(sh-design-system DESIGN.md §4.6): 13px 흰 상자 + 1px 테두리, 체크·점은 진한 글자색(accent 채움 아님).
 * 테두리는 currentColor 라 테마(MuiCheckbox·MuiRadio)가 hover 에 hover-edge 로 바꾼다. 16 격자, 1px 선은 x.5 좌표.
 */
import SvgIcon, { type SvgIconProps } from '@mui/material/SvgIcon'
import { color } from '../classic/tokens'

const BOX = <rect x="1.5" y="1.5" width="12" height="12" fill={color.canvas} stroke="currentColor" shapeRendering="crispEdges" />

export function CheckboxIcon(props: SvgIconProps): JSX.Element {
  return (
    <SvgIcon viewBox="0 0 16 16" {...props}>
      {BOX}
    </SvgIcon>
  )
}

export function CheckboxCheckedIcon(props: SvgIconProps): JSX.Element {
  return (
    <SvgIcon viewBox="0 0 16 16" {...props}>
      {BOX}
      <path d="M4 7.5l2.5 2.5L11 5.5" fill="none" stroke={color.text} strokeWidth="2" />
    </SvgIcon>
  )
}

export function CheckboxIndeterminateIcon(props: SvgIconProps): JSX.Element {
  return (
    <SvgIcon viewBox="0 0 16 16" {...props}>
      {BOX}
      <rect x="4" y="4" width="7" height="7" fill={color.text} />
    </SvgIcon>
  )
}

const RING = <circle cx="7.5" cy="7.5" r="6" fill={color.canvas} stroke="currentColor" />

export function RadioIcon(props: SvgIconProps): JSX.Element {
  return (
    <SvgIcon viewBox="0 0 16 16" {...props}>
      {RING}
    </SvgIcon>
  )
}

export function RadioCheckedIcon(props: SvgIconProps): JSX.Element {
  return (
    <SvgIcon viewBox="0 0 16 16" {...props}>
      {RING}
      <circle cx="7.5" cy="7.5" r="2.5" fill={color.text} />
    </SvgIcon>
  )
}
