import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { Readable } from 'node:stream'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

import { cleanUserText, createDshSessionsBridge, DAY_MS, logicalDayStart } from '../host/dsh-sessions.mjs'
import { detectDshPluginConflicts, formatDshDiagnosticMarkdown, runDshDoctor } from '../host/dsh-doctor.mjs'
import { createOrchestrator } from '../host/orchestrator.mjs'
import { createRpcRouter, resolveStaticAssetPath, ROUTE_PREFIX } from '../host/rpc-router.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))

function makeTempEnv() {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-hs-test-'))
  const studioHome = join(dir, 'studio-home')
  const dshHome = join(dir, 'dsh-home')
  const themeFile = join(studioHome, 'theme.json')
  mkdirSync(studioHome, { recursive: true })
  mkdirSync(join(dshHome, 'profiles', 'desktop', 'node_modules', 'dsh-session-hub'), { recursive: true })
  writeFileSync(
    join(dshHome, 'profiles', 'desktop', 'package.json'),
    JSON.stringify({
      name: 'dsh-profile-desktop',
      dependencies: { 'dsh-session-hub': 'link:/tmp/old-hub' },
      dsh: { profile: { bundles: ['dsh-session-hub'] } },
    }),
    'utf8',
  )
  return {
    dir,
    env: {
      ...process.env,
      HARNESS_STUDIO_HOME: studioHome,
      DSH_HOME: dshHome,
      HARNESS_THEME_FILE: themeFile,
    },
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  }
}

function fakeRes() {
  return {
    status: 0,
    headers: {},
    bodyRaw: '',
    headersSent: false,
    writeHead(status, headers = {}) {
      this.status = status
      this.headers = headers
      this.headersSent = true
    },
    write(chunk) {
      this.bodyRaw += String(chunk)
    },
    end(chunk = '') {
      if (chunk) this.bodyRaw += String(chunk)
    },
    json() {
      return JSON.parse(this.bodyRaw)
    },
  }
}

async function httpCall(router, method, urlPath, bodyObj = null, headers = {}) {
  const payload = bodyObj !== null ? Buffer.from(JSON.stringify(bodyObj)) : null
  const req = payload ? Readable.from([payload]) : Readable.from([])
  req.method = method
  req.url = urlPath
  req.headers = { host: '127.0.0.1:12345', ...headers }
  const res = fakeRes()
  await router.handleHttp(req, res)
  return res
}

test('DSH 会话桥接：06:00 切日分桶、排除 subagent、持久化标题/置顶/归档与战绩候选收割', async () => {
  const { dir, env, cleanup } = makeTempEnv()
  try {
    const fixedNow = new Date(2026, 11, 16, 14, 0, 0, 0).getTime()
    const start = logicalDayStart(fixedNow)
    assert.equal(new Date(start).getHours(), 6)

    const todayFile = join(dir, 'today.jsonl')
    const yestFile = join(dir, 'yest.jsonl')
    const oldFile = join(dir, 'old.jsonl')
    writeFileSync(todayFile, 'stub')
    writeFileSync(yestFile, 'stub')
    writeFileSync(oldFile, 'stub')
    utimesSync(todayFile, new Date(fixedNow - 30 * 60_000), new Date(fixedNow - 30 * 60_000))
    utimesSync(yestFile, new Date(start - 2 * 3600_000), new Date(start - 2 * 3600_000))
    utimesSync(oldFile, new Date(start - 4 * DAY_MS), new Date(start - 4 * DAY_MS))

    const bridge = createDshSessionsBridge({
      env,
      now: () => fixedNow,
      persistence: {
        list: async () => [
          { header: { id: 'sess-today', cwd: '/tmp/proj-alpha', createdAt: fixedNow - 3600_000 }, location: { path: todayFile } },
          { header: { id: 'sess-yest', cwd: '/tmp/proj-beta', createdAt: start - 5 * 3600_000 }, location: { path: yestFile } },
          { header: { id: 'sess-old', cwd: '/tmp/proj-old', createdAt: start - 5 * DAY_MS }, location: { path: oldFile } },
          { header: { id: 'sess-sub', cwd: '/tmp/proj-alpha', createdAt: fixedNow - 1000, origin: 'subagent' }, location: { path: todayFile } },
        ],
      },
      query: {
        readTitleSnapshots: async (ids) =>
          ids.map((id) => ({ sessionId: id, status: 'fulfilled', value: { title: { title: `原生标题 ${id}` } } })),
        listEvents: async (id) =>
          id === 'sess-today'
            ? [
                { seq: 1, type: 'user/message', timestamp: fixedNow - 1800_000 },
                { seq: 2, type: 'assistant/message', timestamp: fixedNow - 1700_000 },
              ]
            : [],
        readEvent: async ({ seq }) =>
          seq === 1
            ? { target: { data: { message: { content: '帮我做系统健康体检与角色管理' } } } }
            : { target: { data: { message: { content: '已完成全部 12 项体检并生成报告。' } } } },
      },
    })

    assert.equal(bridge.available, true)

    const snap = await bridge.snapshot()
    assert.equal(snap.today.length, 1)
    assert.equal(snap.today[0].id, 'sess-today')
    assert.equal(snap.today[0].project, 'proj-alpha')
    assert.equal(snap.today[0].title, '原生标题 sess-today')
    assert.equal(snap.yesterday.length, 1)
    assert.equal(snap.yesterday[0].id, 'sess-yest')
    // subagent 已被排除
    assert.equal(snap.totals.all, 3)

    // 标题重命名 / 置顶 / 归档持久化
    bridge.setOverride('sess-today', { title: '手动重命名', pinned: true })
    const convs = await bridge.listAsConversations()
    const hit = convs.find((c) => c.id === 'sess-today')
    assert.equal(hit.annotations.title, '手动重命名')
    assert.equal(hit.annotations.pinned, true)

    // 战绩收割候选 + 去重
    const candidates = await bridge.collectHarvestCandidates({ days: 2 })
    assert.equal(candidates.length, 1)
    assert.equal(candidates[0].conversation_id, 'sess-today')
    bridge.markHarvested(candidates[0].sessionId, candidates[0].digest)
    const afterMark = await bridge.collectHarvestCandidates({ days: 2 })
    assert.equal(afterMark.length, 0)

    // 清洗 DSH 系统注入标签与后台子代理通知
    assert.equal(cleanUserText('<system-reminder>The available skill catalog changed.</system-reminder>'), '')
    assert.equal(cleanUserText('Background subagent ux-reviewer finished and will do no further work'), '')
    assert.equal(
      cleanUserText('<system-reminder>foo</system-reminder>\n帮我整理今天的任务清单'),
      '帮我整理今天的任务清单',
    )
  } finally {
    cleanup()
  }
})

test('DSH Environment Doctor：0-100 评分、旧插件冲突检测与脱敏 Markdown', async () => {
  const { env, cleanup } = makeTempEnv()
  try {
    const conflicts = detectDshPluginConflicts(env)
    assert.equal(conflicts.conflicts.length, 1)
    assert.equal(conflicts.conflicts[0].packageName, 'dsh-session-hub')

    const report = await runDshDoctor({
      env,
      dshServices: { webServer: true, sessionPersistence: true, sessionQuery: true },
    })
    assert.equal(report.host, 'dsh')
    assert.ok(report.score >= 0 && report.score <= 100)
    assert.ok(Array.isArray(report.checks) && report.checks.length >= 7)
    const md = formatDshDiagnosticMarkdown(report)
    assert.match(md, /Harness Studio \(DSH\)/)
    assert.match(md, /dsh-session-hub/)
  } finally {
    cleanup()
  }
})

test('Orchestrator：禁用模块不拉起进程，纯前端主题模块直接标记运行，dispose 干净退出', async () => {
  const { env, cleanup } = makeTempEnv()
  try {
    const orch = createOrchestrator({
      env,
      logger: { info() {}, warn() {} },
    })

    // 所有后端模块都关闭时，reconcile 不会拉起 Python 进程
    const runtime = await orch.reconcile({
      enabledModules: {
        'role-manager': false,
        'daily-session-hub': false,
        'system-control': false,
        'tiny-inbox': false,
        'mind-pack': false,
        'praise-me': false,
        'harness-theme': true,
      },
    })

    assert.equal(runtime['role-manager'].running, false)
    assert.equal(runtime['tiny-inbox'].running, false)
    assert.equal(runtime['harness-theme'].enabled, true)

    orch.dispose()
  } finally {
    cleanup()
  }
})

test('静态资源路径白名单与路径穿越攻击严格拦截', () => {
  // 合法资源必须命中
  const okPaths = [
    'shared/design/tokens.css',
    'shared/themes/archive/tokens.css',
    'shared/themes/mochi/tokens.css',
    'shared/runtime/theme-bus.js',
    'modules/role-manager/ui/core.css',
    'modules/role-manager/plugin/ui/core.js',
    'modules/tiny-inbox/ui/core.css',
    'modules/harness-theme/src/bridge.css',
  ]
  for (const p of okPaths) {
    assert.ok(resolveStaticAssetPath(p), `合法静态资源应被放行: ${p}`)
  }

  // 非法/穿越/敏感文件必须被拒绝
  const blocked = [
    'shared/../package.json',
    'shared/%2e%2e/package.json',
    'shared/runtime/theme-store.cjs',
    'shared/runtime/theme_store.py',
    'modules/role-manager/ui/../../core/role_manager.py',
    'modules/role-manager/src/client.js',
    'modules/evil-mod/ui/core.js',
    '/etc/passwd',
    'shared/design/tokens.css\0.png',
  ]
  for (const p of blocked) {
    assert.equal(resolveStaticAssetPath(p), null, `非法路径必须被拦截: ${p}`)
  }
})

test('Host RPC 路由：总控 RPC、主题切换、非法方法与跨站拦截、静态资源与模块边界', async () => {
  const { env, cleanup } = makeTempEnv()
  const prevThemeFile = process.env.HARNESS_THEME_FILE
  process.env.HARNESS_THEME_FILE = env.HARNESS_THEME_FILE

  const orch = createOrchestrator({ env, logger: { info() {}, warn() {} } })
  const dshSessions = createDshSessionsBridge({ env, persistence: { list: async () => [] }, query: {} })
  const router = createRpcRouter({
    orchestrator: orch,
    dshSessions,
    env,
    logger: { info() {}, warn() {} },
  })

  try {
    // 1. GET 调 RPC -> 405
    const getRpc = await httpCall(router, 'GET', `${ROUTE_PREFIX}rpc`)
    assert.equal(getRpc.status, 405)

    // 2. 跨站 POST 拦截 -> 403
    const crossSite = await httpCall(router, 'POST', `${ROUTE_PREFIX}rpc`, { action: 'getState' }, { 'sec-fetch-site': 'cross-site' })
    assert.equal(crossSite.status, 403)

    // 3. getState / get_state 均返回完整契约
    const st = await httpCall(router, 'POST', `${ROUTE_PREFIX}rpc`, { action: 'get_state' })
    assert.equal(st.status, 200)
    const stBody = st.json()
    assert.equal(stBody.ok, true)
    assert.equal(stBody.host, 'dsh')
    assert.ok(stBody.catalog && Array.isArray(stBody.catalog.modules))
    assert.equal(stBody.catalog.modules.length, 7)
    assert.ok(stBody.doctor && typeof stBody.doctor.score === 'number')
    assert.ok(stBody.theme && stBody.theme.global)

    // 4. 主题三大家族切换与单模块覆写
    const setArchive = await httpCall(router, 'POST', `${ROUTE_PREFIX}rpc`, {
      action: 'themeUpdate',
      payload: { family: 'archive', appearance: 'dark' },
    })
    assert.equal(setArchive.status, 200)
    assert.equal(setArchive.json().theme.global.family, 'archive')

    const setMochiOverride = await httpCall(router, 'POST', `${ROUTE_PREFIX}rpc`, {
      action: 'set_theme',
      payload: { scope: 'module', moduleId: 'tiny-inbox', family: 'mochi', variant: 'peach' },
    })
    assert.equal(setMochiOverride.status, 200)
    assert.equal(setMochiOverride.json().theme.overrides['tiny-inbox'].family, 'mochi')

    // 5. 未知 moduleId 拒绝（400/404 或 RPC { ok: false }）
    const badMod = await httpCall(router, 'POST', `${ROUTE_PREFIX}module/not-a-module/rpc`, { action: 'health' })
    assert.ok(
      badMod.status === 400 || badMod.status === 404 || (badMod.status === 200 && badMod.json().ok === false),
      `未知 moduleId 必须拒绝，实际 status=${badMod.status} body=${badMod.bodyRaw}`,
    )

    // 6. 静态资源正常返回 + 穿越返回 403/404
    const cssRes = await httpCall(router, 'GET', `${ROUTE_PREFIX}assets/shared/design/tokens.css`)
    assert.equal(cssRes.status, 200)
    assert.match(cssRes.headers['content-type'] || '', /text\/css/)
    assert.ok(cssRes.bodyRaw.length > 100)

    const traversalRes = await httpCall(router, 'GET', `${ROUTE_PREFIX}assets/shared/%2e%2e/package.json`)
    assert.ok(traversalRes.status === 403 || traversalRes.status === 404)

    // 7. shared-ui.json 打包接口正常返回
    const sharedUi = await httpCall(router, 'GET', `${ROUTE_PREFIX}assets/bundle/shared-ui.json`)
    assert.equal(sharedUi.status, 200)
    const uiJson = sharedUi.json()
    assert.equal(uiJson.ok, true)
    assert.ok(Array.isArray(uiJson.designCssParts) && uiJson.designCssParts.length > 0)
  } finally {
    router.dispose()
    orch.dispose()
    if (prevThemeFile === undefined) delete process.env.HARNESS_THEME_FILE
    else process.env.HARNESS_THEME_FILE = prevThemeFile
    cleanup()
  }
})
