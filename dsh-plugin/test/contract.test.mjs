import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PLUGIN_ROOT = resolve(__dirname, '..')

test('package.json 符合 DSH 0811 官方 bundle + client + skills 契约', () => {
  const pkgPath = join(PLUGIN_ROOT, 'package.json')
  assert.ok(existsSync(pkgPath), '缺少 dsh-plugin/package.json')
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))

  assert.equal(pkg.name, 'dsh-harness-studio')
  assert.equal(pkg.type, 'module')
  assert.ok(pkg.main === 'index.mjs' || pkg.main === './index.mjs')
  assert.ok(pkg.exports?.['.'], '缺少 exports["."]')
  assert.ok(pkg.exports?.['./client'], '缺少 exports["./client"]')
  assert.ok(pkg.dsh?.bundle?.patch, '缺少 dsh.bundle.patch')
  assert.equal(pkg.dsh?.client?.platform, 'web', 'dsh.client.platform 必须为 web')

  // 严禁声明 @deepseek-ai/* 依赖，否则 DSH 0.3.0-rc.2 会版本不兼容 skip
  const allDeps = {
    ...(pkg.dependencies || {}),
    ...(pkg.peerDependencies || {}),
    ...(pkg.optionalDependencies || {}),
  }
  const badDeps = Object.keys(allDeps).filter((k) => k.startsWith('@deepseek-ai/'))
  assert.deepEqual(badDeps, [], `禁止声明 @deepseek-ai/* 依赖: ${badDeps.join(', ')}`)

  // 校验 dsh.skills 声明至少覆盖 7+1 个 skill 且 SKILL.md 全部存在
  assert.ok(Array.isArray(pkg.dsh?.skills), 'package.json 必须声明 dsh.skills 数组')
  assert.ok(pkg.dsh.skills.length >= 7, `dsh.skills 至少 7 项，当前仅 ${pkg.dsh.skills.length}`)
  for (const rel of pkg.dsh.skills) {
    const target = resolve(PLUGIN_ROOT, rel)
    const ok =
      (existsSync(target) && statSync(target).isDirectory() && existsSync(join(target, 'SKILL.md'))) ||
      (existsSync(target) && statSync(target).isFile() && target.endsWith('SKILL.md'))
    assert.ok(ok, `声明的 skill 缺失 SKILL.md: ${rel}`)
  }
})

test('cordis.patch.yml 合法且挂载 dsh-harness-studio', () => {
  const patchPath = join(PLUGIN_ROOT, 'cordis.patch.yml')
  assert.ok(existsSync(patchPath), '缺少 cordis.patch.yml')
  const content = readFileSync(patchPath, 'utf8')
  assert.match(content, /-\s*insert\s*:/)
  assert.match(content, /name\s*:\s*['"]dsh-harness-studio['"]/)
})

test('index.mjs 满足 Cordis strict inject 契约并能正常挂载与卸载', async () => {
  const mod = await import(join(PLUGIN_ROOT, 'index.mjs'))
  assert.equal(mod.name, 'dsh-harness-studio')
  assert.ok(Array.isArray(mod.inject), 'inject 必须为数组')
  for (const svc of ['webServer', 'sessionPersistence', 'sessionQuery']) {
    assert.ok(mod.inject.includes(svc), `inject 缺少必须服务: ${svc}`)
  }
  assert.equal(typeof mod.apply, 'function')

  const registeredRoutes = []
  const disposers = []
  let disposedRoutes = 0

  const fakeCtx = {
    webServer: {
      register(spec) {
        registeredRoutes.push(spec)
        return () => {
          disposedRoutes += 1
        }
      },
    },
    sessionPersistence: {
      list: async () => [],
    },
    sessionQuery: {
      readTitleSnapshots: async () => [],
      listEvents: async () => [],
      readEvent: async () => null,
    },
    logger: {
      info() {},
      warn() {},
      error() {},
      debug() {},
    },
    effect(fn) {
      const cleanup = fn()
      if (typeof cleanup === 'function') disposers.push(cleanup)
      return cleanup
    },
  }

  await mod.apply(fakeCtx)

  assert.ok(registeredRoutes.length >= 1, 'apply(ctx) 必须通过 ctx.webServer.register 注册至少一条路由')
  const paths = registeredRoutes.map((r) => r.path)
  const hasStudioPrefix = paths.some((p) => typeof p === 'string' && p.startsWith('/plugins/dsh-harness-studio'))
  assert.ok(hasStudioPrefix, `注册的路由必须位于 /plugins/dsh-harness-studio 下，实际: ${paths.join(', ')}`)
  for (const r of registeredRoutes) {
    assert.equal(
      r.path.endsWith('/'),
      false,
      `DSH WebServer 要求 WebRoute.path 不能以斜杠结尾（no trailing slash），实际: ${r.path}`,
    )
  }

  // 触发清理（确认不会抛错且释放路由）
  for (const fn of disposers) {
    await fn()
  }
  assert.ok(disposedRoutes >= 1, '卸载清理时必须注销已注册的 webServer 路由')
})
