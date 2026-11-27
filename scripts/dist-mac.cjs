const fs = require('fs')
const path = require('path')
const { spawnSync } = require('child_process')

const root = path.join(__dirname, '..')
const releaseDir = path.join(root, 'release')
const pkg = require(path.join(root, 'package.json'))

function normalizeArch(value) {
  if (!value) return null
  const raw = String(value).replace(/^--?/, '').replace(/^arch=/, '').toLowerCase()
  if (raw === 'arm64' || raw === 'aarch64' || raw === 'apple-silicon') return 'arm64'
  if (raw === 'x64' || raw === 'x86_64' || raw === 'amd64' || raw === 'intel') return 'x64'
  throw new Error(`Unsupported macOS arch: ${value}. Use --arm64 or --x64.`)
}

function requestedArch() {
  const arg = process.argv.slice(2).find((item) => item.startsWith('--arch=') || ['--arm64', '--x64', '--amd64', '--x86_64', '--intel'].includes(item))
  return normalizeArch(arg) ?? normalizeArch(process.env.MAC_ARCH) ?? (process.arch === 'arm64' ? 'arm64' : 'x64')
}

const arch = requestedArch()
const appOutDir = path.join(releaseDir, arch === 'arm64' ? 'mac-arm64' : 'mac')
const asciiApp = path.join(appOutDir, 'PDFEditor.app')
const displayApp = path.join(appOutDir, 'PDF Editor.app')
const stagingDir = path.join(releaseDir, 'mac-dmg-staging')
const dmgPath = path.join(releaseDir, `PDF-Editor-${pkg.version}-${arch}.dmg`)

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: 'inherit',
    env: process.env,
    ...options
  })
  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

fs.rmSync(appOutDir, { recursive: true, force: true })
fs.rmSync(stagingDir, { recursive: true, force: true })
fs.rmSync(dmgPath, { force: true })

run(process.execPath, [
  path.join(root, 'node_modules', 'electron-builder', 'cli.js'),
  '--mac',
  '--dir',
  `--${arch}`,
  '-c.productName=PDFEditor',
  '-c.mac.extendInfo.CFBundleDisplayName=PDF Editor'
])

if (!fs.existsSync(asciiApp)) {
  throw new Error(`macOS app bundle was not created: ${asciiApp}`)
}

fs.rmSync(displayApp, { recursive: true, force: true })
fs.renameSync(asciiApp, displayApp)

// Developer ID가 아직 없으므로 로컬 배포용 ad-hoc 서명으로 깨진 내부 프레임워크 서명을 정리한다.
run('codesign', ['--force', '--deep', '--sign', '-', displayApp])
run('codesign', ['--verify', '--deep', '--strict', '--verbose=2', displayApp])

fs.mkdirSync(stagingDir, { recursive: true })
run('/usr/bin/ditto', [displayApp, path.join(stagingDir, 'PDF Editor.app')])
fs.symlinkSync('/Applications', path.join(stagingDir, 'Applications'))

run('hdiutil', [
  'create',
  '-volname',
  `PDF Editor ${pkg.version}`,
  '-srcfolder',
  stagingDir,
  '-ov',
  '-format',
  'UDZO',
  dmgPath
])

fs.rmSync(stagingDir, { recursive: true, force: true })
console.log(`created ${path.relative(root, dmgPath)}`)
