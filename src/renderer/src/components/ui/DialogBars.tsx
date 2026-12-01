import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import type { SxProps, Theme } from '@mui/material/styles'
import { ui } from '@renderer/theme'

const { chrome, size, space, font, surface } = ui.classic
const BAR_BORDER = `1px solid ${chrome.frame}`
/** 제목 띠 28px · 13px 굵게 (MUI DialogTitle 과 같은 모양, sh-design-system DESIGN.md §4.9) */
const HEAD_SX = { minHeight: size.dialogTitle, display: 'flex', alignItems: 'center', px: `${space.lg}px`, borderBottom: BAR_BORDER, background: surface.chrome, flexShrink: 0 } as const

/** 다이얼로그 제목 띠. action 이 있으면 우측 끝에 놓는다 */
export function DialogHeader({ title, action }: { title: string; action?: React.ReactNode }): JSX.Element {
  const label = <Typography sx={{ fontSize: font.lg, fontWeight: font.bold, lineHeight: font.lhTight, whiteSpace: 'nowrap' }}>{title}</Typography>
  if (!action) return <Box sx={HEAD_SX}>{label}</Box>
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={HEAD_SX}>
      {label}
      {action}
    </Stack>
  )
}

/** 다이얼로그 하단 버튼 줄 (px 3 / py 1.8, 위 구분선). sx 로 여백·정렬을 덮어쓸 수 있다 */
export function DialogFooter({ children, sx }: { children: React.ReactNode; sx?: SxProps<Theme> }): JSX.Element {
  return (
    <Stack direction="row" alignItems="center" sx={[{ px: `${space.base}px`, py: `${space.base}px`, borderTop: BAR_BORDER, background: surface.status }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {children}
    </Stack>
  )
}
