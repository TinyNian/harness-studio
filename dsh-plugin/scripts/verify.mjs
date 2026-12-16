#!/usr/bin/env node
/**
 * dsh-harness-studio 一键门禁校验脚本（零第三方依赖）
 *
 * 检查项：
 *   1. Bundle 契约校验（package.json、cordis.patch.yml、dsh.skills、禁止声明 @deepseek-ai/* 依赖）
 *   2. 全量 JS/MJS 语法检查（node --check）
 *   3. 7+1 模块完整度与静态红线检查（client bundle、__ModuleLoader__.load、无原生 <select>、无硬编码凭据）
 *   4. 自动化单元测试（node --test dsh-plugin/test/*.test.mjs）
 *   5. （可选 --e2e）隔离 profile 实机启动 dsh web + Playwright 浏览器端到端验收
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PLUGIN_ROOT = resolve(__dirname, '..')
const REPO_ROOT = resolve(PLUGIN_ROOT, '..')

const args = new Set(process.argv.slice(2))
const RUN_E2E = args.has('--e2e')
const JSON_OUTPUT = args.has('--json')

const REQUIRED_MODULES = [
  'role-manager',
  'daily-session-hub',
  'system-control',
  'tiny-inbox',
  'mind-pack',
  'praise-me',
  'harness-theme',
]

const results = []
let failed = false

function record(gate, name, ok, detail = '') {
  results.push({ gate, name, ok, detail })
  if (!ok) failed = true
  if (!JSON_OUTPUT) {
    const tag = ok ? '[PASS]' : '[FAIL]'
    console.log(`${tag} [${gate}] ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

function walkFiles(dir, exts, out = []) {
  if (!existsSync(dir)) return out
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === '__pycache__') continue
    const full = join(dir, ent.name)
    if (ent.isDirectory()) walkFiles(full, exts, out)
    else if (exts.some((ext) => ent.name.endsWith(ext))) out.push(full)
  }
  return out
}

function stripComments(src) {
  return String(src || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1')
}

function hasNativeSelectTag(src) {
  return /<select[\s>]/i.test(stripComments(src))
}

// =============================================================================
// Gate 1: Bundle 契约校验
// =============================================================================
function checkBundleContract() {
  const pkgPath = join(PLUGIN_ROOT, 'package.json')
  if (!existsSync(pkgPath)) {
    record('contract', 'package.json 存在', false, '缺少 dsh-plugin/package.json')
    return
  }

  let pkg
  try {
    pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
    record('contract', 'package.json JSON 可解析', true)
  } catch (err) {
    record('contract', 'package.json JSON 可解析', false, err.message)
    return
  }

  record('contract', '包名为 dsh-harness-studio', pkg.name === 'dsh-harness-studio', `实际: ${pkg.name}`)
  record('contract', 'type 为 module', pkg.type === 'module', `实际: ${pkg.type}`)
  record('contract', 'main 指向 index.mjs', pkg.main === 'index.mjs' || pkg.main === './index.mjs', `实际: ${pkg.main}`)

  const exportsMap = pkg.exports || {}
  record('contract', 'exports["."] 声明完整', Boolean(exportsMap['.']), `实际: ${exportsMap['.']}`)
  record('contract', 'exports["./client"] 指向 client.js', Boolean(exportsMap['./client']), `实际: ${exportsMap['./client']}`)
  record('contract', 'dsh.bundle.patch 声明完整', Boolean(pkg.dsh?.bundle?.patch), `实际: ${pkg.dsh?.bundle?.patch}`)
  record('contract', 'dsh.client.platform === "web"', pkg.dsh?.client?.platform === 'web', `实际: ${pkg.dsh?.client?.platform}`)

  // 禁止声明 @deepseek-ai/* 依赖或 peerDependencies（0.3.0-rc.2 兼容红线）
  const allDeps = {
    ...(pkg.dependencies || {}),
    ...(pkg.peerDependencies || {}),
    ...(pkg.optionalDependencies || {}),
  }
  const forbiddenDshDeps = Object.keys(allDeps).filter((k) => k.startsWith('@deepseek-ai/'))
  record(
    'contract',
    '未声明 @deepseek-ai/* 依赖（避免 0.3.0-rc.2 版本不兼容被 skip）',
    forbiddenDshDeps.length === 0,
    forbiddenDshDeps.length ? `违规依赖: ${forbiddenDshDeps.join(', ')}` : '0 个违规依赖',
  )

  // cordis.patch.yml 检查
  const patchRel = pkg.dsh?.bundle?.patch || './cordis.patch.yml'
  const patchPath = resolve(PLUGIN_ROOT, patchRel)
  if (!existsSync(patchPath)) {
    record('contract', 'cordis.patch.yml 存在', false, `缺少 ${patchRel}`)
  } else {
    const patchContent = readFileSync(patchPath, 'utf8')
    const hasInsert = /-\s*insert\s*:/.test(patchContent)
    const hasPkgRef = /name\s*:\s*['"]dsh-harness-studio['"]/.test(patchContent)
    record('contract', 'cordis.patch.yml 含 insert 挂载自身', hasInsert && hasPkgRef, hasInsert && hasPkgRef ? patchRel : '缺少 insert 或带引号的 name: \'dsh-harness-studio\'')
  }

  // dsh.skills 检查
  const skillsDecl = pkg.dsh?.skills
  if (!Array.isArray(skillsDecl) || skillsDecl.length === 0) {
    record('contract', 'dsh.skills 声明 7+1 个技能', false, 'package.json 缺少 dsh.skills 数组')
  } else {
    const missingSkills = []
    for (const rel of skillsDecl) {
      const target = resolve(PLUGIN_ROOT, rel)
      const isDirWithSkill = existsSync(target) && statSync(target).isDirectory() && existsSync(join(target, 'SKILL.md'))
      const isSkillFile = existsSync(target) && statSync(target).isFile() && target.endsWith('SKILL.md')
      if (!isDirWithSkill && !isSkillFile) missingSkills.push(rel)
    }
    record(
      'contract',
      `dsh.skills 声明有效（${skillsDecl.length} 项）`,
      missingSkills.length === 0 && skillsDecl.length >= 7,
      missingSkills.length ? `缺失: ${missingSkills.join(', ')}` : `全部 ${skillsDecl.length} 个 SKILL.md 存在`,
    )
  }

  // index.mjs strict inject 静态检查
  const indexPath = join(PLUGIN_ROOT, 'index.mjs')
  if (!existsSync(indexPath)) {
    record('contract', 'index.mjs 存在', false, '缺少 dsh-plugin/index.mjs')
  } else {
    const src = readFileSync(indexPath, 'utf8')
    const hasName = /export\s+const\s+name\s*=/.test(src)
    const hasInject = /export\s+const\s+inject\s*=/.test(src)
    const hasApply = /export\s+(async\s+)?function\s+apply\b/.test(src) || /export\s+const\s+apply\s*=/.test(src)
    record('contract', 'index.mjs 导出 name / inject / apply', hasName && hasInject && hasApply)
  }
}

// =============================================================================
// Gate 2: 全量 JS/MJS 语法检查
// =============================================================================
function checkSyntax() {
  const files = walkFiles(PLUGIN_ROOT, ['.mjs', '.js', '.cjs'])
  if (files.length === 0) {
    record('syntax', '发现源码文件', false, 'dsh-plugin 下没有 JS/MJS 文件')
    return
  }

  const bad = []
  for (const file of files) {
    const res = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' })
    if (res.status !== 0) {
      bad.push(`${relative(PLUGIN_ROOT, file)}: ${(res.stderr || res.stdout || '').trim().split('\n')[0]}`)
    }
  }
  record(
    'syntax',
    `node --check 全量语法校验（${files.length} 个文件）`,
    bad.length === 0,
    bad.length ? bad.join(' | ') : '全部通过',
  )
}

// =============================================================================
// Gate 3: 7+1 模块完整度与静态红线检查
// =============================================================================
function checkModulesAndRedlines() {
  // Host 核心文件
  const hostRequired = [
    'host/orchestrator.mjs',
    'host/rpc-router.mjs',
    'host/dsh-sessions.mjs',
    'host/dsh-doctor.mjs',
  ]
  const missingHost = hostRequired.filter((f) => !existsSync(join(PLUGIN_ROOT, f)))
  record(
    'modules',
    'Host 后端核心模块完整（4 项）',
    missingHost.length === 0,
    missingHost.length ? `缺失: ${missingHost.join(', ')}` : 'orchestrator / rpc-router / dsh-sessions / dsh-doctor',
  )

  // Client 壳层文件
  const shellRequired = [
    'client/src/bridge.js',
    'client/src/popover-manager.js',
    'client/src/sidebar-rail.js',
    'client/src/studio-settings.js',
    'client/src/entry.js',
    'scripts/build-client.mjs',
  ]
  const missingShell = shellRequired.filter((f) => !existsSync(join(PLUGIN_ROOT, f)))
  record(
    'modules',
    'Client 壳层与打包脚本完整（6 项）',
    missingShell.length === 0,
    missingShell.length ? `缺失: ${missingShell.join(', ')}` : '全部就位',
  )

  // 7 大模块适配器
  const missingMods = REQUIRED_MODULES.filter((id) => !existsSync(join(PLUGIN_ROOT, 'client', 'modules', `${id}.js`)))
  record(
    'modules',
    '7 大业务模块客户端适配器完整',
    missingMods.length === 0,
    missingMods.length ? `缺失: ${missingMods.join(', ')}` : REQUIRED_MODULES.join(', '),
  )

  // Client bundle 产物契约
  const bundlePath = join(PLUGIN_ROOT, 'client', 'client.js')
  if (!existsSync(bundlePath)) {
    record('modules', 'client/client.js 打包产物存在', false, '缺少 dsh-plugin/client/client.js')
  } else {
    const bundle = readFileSync(bundlePath, 'utf8')
    const hasLoader = bundle.includes('__ModuleLoader__') && bundle.includes('.load(')
    const hasId = bundle.includes('dsh-harness-studio')
    const bundleWithoutSharedCss = bundle.replace(/window\.__DSH_HARNESS_STUDIO_SHARED_CSS__\s*=\s*\{[\s\S]*?\};/, '')
    const hasNativeSelect = hasNativeSelectTag(bundleWithoutSharedCss)
    record(
      'modules',
      'client/client.js 含 __ModuleLoader__.load 注册',
      hasLoader && hasId && bundle.length > 1000,
      `体积 ${bundle.length} 字节`,
    )
    record(
      'redline',
      'client/client.js 零原生 <select> 标签',
      !hasNativeSelect,
      hasNativeSelect ? '检测到禁用原生 <select>' : '通过',
    )
  }

  // 检查全部 client 源码无原生 <select> 与明文敏感 token
  const clientFiles = walkFiles(join(PLUGIN_ROOT, 'client'), ['.js', '.css', '.html'])
  const selectHits = []
  const secretHits = []
  for (const f of clientFiles) {
    const content = readFileSync(f, 'utf8')
    const rel = relative(PLUGIN_ROOT, f)
    const scanText = rel === 'client/client.js'
      ? content.replace(/window\.__DSH_HARNESS_STUDIO_SHARED_CSS__\s*=\s*\{[\s\S]*?\};/, '')
      : content
    if (hasNativeSelectTag(scanText)) selectHits.push(rel)
    if (/(?:sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|AIza[0-9A-Za-z_-]{35})/.test(content)) {
      secretHits.push(rel)
    }
  }
  record('redline', 'client/ 源码零原生 <select>', selectHits.length === 0, selectHits.join(', '))
  record('redline', 'client/ 源码零明文凭据', secretHits.length === 0, secretHits.join(', '))

  // 确认原有 Antigravity plugin/ 未被破坏
  record(
    'redline',
    '原有 Antigravity plugin/ 目录完好',
    existsSync(join(REPO_ROOT, 'plugin', 'plugin.json')) && existsSync(join(REPO_ROOT, 'plugin', 'src', 'client.js')),
  )
}

// =============================================================================
// Gate 4: 自动化单元测试
// =============================================================================
function runUnitTests() {
  const testDir = join(PLUGIN_ROOT, 'test')
  const testFiles = existsSync(testDir)
    ? readdirSync(testDir)
        .filter((f) => f.endsWith('.test.mjs'))
        .map((f) => join(testDir, f))
        .sort()
    : []

  if (testFiles.length === 0) {
    record('tests', '单元测试文件存在', false, 'dsh-plugin/test/*.test.mjs 为空')
    return
  }

  const res = spawnSync(process.execPath, ['--test', ...testFiles], {
    cwd: PLUGIN_ROOT,
    encoding: 'utf8',
  })
  const ok = res.status === 0
  if (!JSON_OUTPUT && res.stdout) process.stdout.write(res.stdout)
  if (!JSON_OUTPUT && res.stderr) process.stderr.write(res.stderr)
  record('tests', `node --test 自动化测试（${testFiles.length} 个套件）`, ok, ok ? '全部通过' : `exit=${res.status}`)
}

// =============================================================================
// Gate 5 (可选): 实机隔离 profile 浏览器 E2E
// =============================================================================
function runE2E() {
  const e2eScript = join(PLUGIN_ROOT, 'test', 'e2e_verify.py')
  if (!existsSync(e2eScript)) {
    record('e2e', 'E2E 验证脚本存在', false, '缺少 dsh-plugin/test/e2e_verify.py')
    return
  }
  const res = spawnSync('python3', [e2eScript], {
    cwd: PLUGIN_ROOT,
    encoding: 'utf8',
    stdio: JSON_OUTPUT ? 'pipe' : 'inherit',
  })
  record('e2e', '隔离 DSH web + Playwright 实机视觉与交互验收', res.status === 0, res.status === 0 ? '通过' : `exit=${res.status}`)
}

// 执行
checkBundleContract()
checkSyntax()
checkModulesAndRedlines()
runUnitTests()
if (RUN_E2E) runE2E()

if (JSON_OUTPUT) {
  console.log(JSON.stringify({ ok: !failed, results }, null, 2))
} else {
  const passCount = results.filter((r) => r.ok).length
  const failCount = results.length - passCount
  console.log('\n--------------------------------------------------')
  console.log(`门禁汇总: ${passCount} 通过 / ${failCount} 失败（共 ${results.length} 项）`)
  console.log('--------------------------------------------------')
}

process.exit(failed ? 1 : 0)
