/**
 * 디자인 토큰 어긋남 검사: `src/renderer/src/classic/tokens.ts`·`skins.ts` 회색 기본 스킨이 설치된 sh-design-system 토큰(`design-tokens/js/tokens.json`,
 * `sh-ds.json` 의 판·테마)과 같은지. pdf-editor-live `packages/editor/test/tokens.test.ts` 와 같은 검사.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { color, font, icon, size } from '../src/renderer/src/classic/tokens'
import { SKINS } from '../src/renderer/src/classic/skins'

const root = (p: string): string => fileURLToPath(new URL(`../${p}`, import.meta.url))
const ds = JSON.parse(readFileSync(root('design-tokens/js/tokens.json'), 'utf8'))
const meta = JSON.parse(readFileSync(root('sh-ds.json'), 'utf8'))

const camel = (s: string): string => s.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase())
const lower = (o: Record<string, string>): Record<string, string> => Object.fromEntries(Object.entries(o).map(([k, v]) => [camel(k), v.toLowerCase()]))
const px = (v: string): number => Number(v.replace('px', ''))

test('설치 구성은 sh-classic 0.1.3 brand-compositor', () => {
  assert.equal(meta.reference, 'sh-classic')
  assert.equal(meta.version, '0.1.3')
  assert.equal(meta.theme, 'brand-compositor')
})

test('색: 강조·면·선·글자·의미·링크·베벨', () => {
  const c = lower(Object.fromEntries(Object.entries(ds.color).filter(([, v]) => typeof v === 'string')) as Record<string, string>)
  const keys = ['accent', 'accentHover', 'accentPressed', 'accentSubtle', 'accentSubtleHover', 'hoverEdge', 'canvas', 'sunken', 'hover', 'border', 'borderStrong', 'grid', 'text', 'textSecondary', 'textMuted', 'textDisabled', 'link', 'danger', 'dangerSubtle', 'dangerBorder', 'success', 'successSubtle', 'warning', 'warningSubtle'] as const
  for (const k of keys) assert.equal(color[k], c[k], k)
  assert.equal(color.textOnAccent, c.onAccent)
  assert.equal(color.controlTop, ds.color.control.top)
  assert.equal(color.controlBottom, ds.color.control.bottom)
  assert.equal(color.controlPressed, ds.color.control.pressed)
  assert.equal(color.buttonBorder, ds.color.control.border)
})

test('기본 크롬은 회색 스킨이고 디자인 시스템 기본 크롬과 같다', () => {
  assert.deepEqual({ ...SKINS.gray }, lower(ds.color.chrome))
})

test('두 색 아이콘 팔레트 26색', () => {
  const palette = lower(ds.color.icon)
  assert.deepEqual(Object.keys(icon).sort(), Object.keys(palette).sort())
  for (const [k, v] of Object.entries(icon)) assert.equal(v, palette[k], k)
})

test('UI 글꼴은 맑은 고딕 계열(돋움 없음), 크기는 정수 px 10 이상', () => {
  assert.equal(font.sans, ds.font.family.ui)
  assert.doesNotMatch(font.sans, /Dotum|돋움/)
  for (const k of ['xs', 'md', 'lg', 'xl', 'xxl', 'hero'] as const) {
    assert.ok(Number.isInteger(font[k]) && font[k] >= 10, k)
  }
  assert.deepEqual([font.xs, font.md, font.lg, font.xl, font.xxl], ['caption', 'body', 'emphasis', 'title', 'heading'].map((k) => px(ds.font.size[k])))
})

test('크기: 컨트롤·띠·탭·스크롤바·아이콘', () => {
  assert.equal(size.ctlMd, px(ds.size.control.md))
  assert.equal(size.toolBar, px(ds.size.toolbar))
  assert.equal(size.dialogTitle, px(ds.size['dialog-title']))
  assert.equal(size.tab, px(ds.size.tab))
  assert.equal(size.scrollbar, px(ds.size.scrollbar))
  assert.equal(size.icon, px(ds.size.icon))
  assert.equal(size.iconLarge, px(ds.size['icon-large']))
})
