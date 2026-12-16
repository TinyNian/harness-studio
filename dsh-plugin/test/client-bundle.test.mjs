import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const PLUGIN_ROOT = resolve(__dirname, '..')
const BUNDLE_PATH = join(PLUGIN_ROOT, 'client', 'client.js')

const EXPECTED_MODULES = [
  'role-manager',
  'daily-session-hub',
  'system-control',
  'tiny-inbox',
  'mind-pack',
  'praise-me',
  'harness-theme',
]

function makeMinimalDom() {
  const listeners = new Map()
  const makeEl = (tag) => {
    const attrs = new Map()
    const styles = new Map()
    const children = []
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: '',
      className: '',
      textContent: '',
      innerHTML: '',
      dataset: {},
      children,
      childNodes: children,
      parentNode: null,
      style: {
        setProperty: (k, v) => styles.set(k, String(v)),
        removeProperty: (k) => styles.delete(k),
        getPropertyValue: (k) => styles.get(k) || '',
      },
      classList: {
        _set: new Set(),
        add(...cls) { cls.forEach((c) => this._set.add(c)) },
        remove(...cls) { cls.forEach((c) => this._set.delete(c)) },
        toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c) },
        contains(c) { return this._set.has(c) },
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
      removeAttribute: (k) => attrs.delete(k),
      hasAttribute: (k) => attrs.has(k),
      appendChild(child) {
        if (child) {
          child.parentNode = el
          children.push(child)
        }
        return child
      },
      append(...nodes) { nodes.forEach((n) => el.appendChild(n)) },
      prepend(child) {
        if (child) {
          child.parentNode = el
          children.unshift(child)
        }
        return child
      },
      insertBefore(child) { return el.appendChild(child) },
      removeChild(child) {
        const i = children.indexOf(child)
        if (i >= 0) children.splice(i, 1)
        return child
      },
      remove() {
        if (el.parentNode) el.parentNode.removeChild(el)
      },
      querySelector: () => null,
      querySelectorAll: () => [],
      closest: () => null,
      contains: () => false,
      addEventListener() {},
      removeEventListener() {},
      dispatchEvent() { return true },
      getBoundingClientRect: () => ({ left: 0, top: 0, right: 240, bottom: 40, width: 240, height: 40 }),
      attachShadow() {
        const sr = makeEl('#shadow-root')
        sr.host = el
        return sr
      },
    }
    return el
  }

  const head = makeEl('head')
  const body = makeEl('body')
  const documentElement = makeEl('html')
  documentElement.appendChild(head)
  documentElement.appendChild(body)

  const document = {
    head,
    body,
    documentElement,
    readyState: 'complete',
    createElement: (tag) => makeEl(tag),
    createElementNS: (_ns, tag) => makeEl(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text) }),
    createDocumentFragment: () => makeEl('#fragment'),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set())
      listeners.get(type).add(fn)
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn)
    },
    dispatchEvent: () => true,
  }

  return { document, head, body }
}

test('client/client.js 正确通过 window.__ModuleLoader__.load 注册 dsh-harness-studio', () => {
  assert.ok(existsSync(BUNDLE_PATH), '缺少打包产物 dsh-plugin/client/client.js')
  const bundle = readFileSync(BUNDLE_PATH, 'utf8')
  assert.ok(bundle.length > 2000, 'client.js 产物异常过小')

  let loaded = null
  const { document } = makeMinimalDom()
  const storage = new Map()

  const fakeWindow = {
    document,
    location: { origin: 'http://127.0.0.1:0', href: 'http://127.0.0.1:0/', pathname: '/' },
    innerWidth: 1440,
    innerHeight: 900,
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() { return true },
    setTimeout: () => 1,
    clearTimeout() {},
    setInterval: () => 1,
    clearInterval() {},
    requestAnimationFrame: (cb) => 1,
    cancelAnimationFrame() {},
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    CustomEvent: class { constructor(type, init = {}) { this.type = type; this.detail = init.detail } },
    EventSource: class { addEventListener() {} close() {} },
    fetch: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, config: { enabledModules: EXPECTED_MODULES }, runtime: {}, theme: { global: { enabled: true, family: 'suite', variant: 'her' }, overrides: {} } }),
      text: async () => '',
    }),
    console,
    __ModuleLoader__: {
      load(entry) {
        loaded = entry
      },
    },
  }
  fakeWindow.window = fakeWindow
  fakeWindow.self = fakeWindow
  fakeWindow.globalThis = fakeWindow

  const fn = new Function(
    'window',
    'document',
    'localStorage',
    'MutationObserver',
    'ResizeObserver',
    'CustomEvent',
    'EventSource',
    'fetch',
    'setTimeout',
    'clearTimeout',
    'setInterval',
    'clearInterval',
    'requestAnimationFrame',
    'cancelAnimationFrame',
    'matchMedia',
    bundle,
  )
  fn(
    fakeWindow,
    document,
    fakeWindow.localStorage,
    fakeWindow.MutationObserver,
    fakeWindow.ResizeObserver,
    fakeWindow.CustomEvent,
    fakeWindow.EventSource,
    fakeWindow.fetch,
    fakeWindow.setTimeout,
    fakeWindow.clearTimeout,
    fakeWindow.setInterval,
    fakeWindow.clearInterval,
    fakeWindow.requestAnimationFrame,
    fakeWindow.cancelAnimationFrame,
    fakeWindow.matchMedia,
  )

  assert.ok(loaded, 'client.js 必须调用 window.__ModuleLoader__.load')
  assert.equal(loaded.id, 'dsh-harness-studio')
  assert.equal(typeof loaded.factory, 'function')

  const React = {
    createElement: (type, props, ...children) => ({ type, props: props ?? {}, children }),
    useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
    useEffect() {},
    useMemo: (c) => c(),
    useCallback: (f) => f,
    useRef: (v) => ({ current: v }),
  }

  const plugin = loaded.factory((specifier) => {
    if (specifier === 'react') return React
    return {}
  })

  assert.equal(typeof plugin?.apply, 'function', 'factory 必须返回含 apply(ctx) 的插件对象')

  const disposers = []
  const ctx = {
    effect(run) {
      const cleanup = run()
      if (typeof cleanup === 'function') disposers.push(cleanup)
      return cleanup
    },
    locale: {
      bind: (ns) => (key) => `${ns}.${key}`,
      register() {},
    },
    slots: {
      inject: (_name, cb) => cb?.(),
      register: () => () => {},
    },
    layout: { selectPanel() {} },
    uiWorkspace: { openSession() {}, startSession() {} },
  }

  plugin.apply(ctx)

  const studio = fakeWindow.__DSH_HARNESS_STUDIO__
  assert.ok(studio, 'apply(ctx) 后必须暴露 window.__DSH_HARNESS_STUDIO__')

  // 检查 7 个模块是否全部注册进壳层
  const registry =
    (typeof studio.listRegisteredModules === 'function' && studio.listRegisteredModules()) ||
    (typeof studio.listModules === 'function' && studio.listModules()) ||
    (typeof studio.getModules === 'function' && Object.keys(studio.getModules())) ||
    []

  for (const modId of EXPECTED_MODULES) {
    assert.ok(
      registry.includes(modId) && Boolean(studio.getModule?.(modId)),
      `缺少模块注册: ${modId}（当前已注册: ${registry.join(', ')}）`,
    )
  }

  // 触发 dispose 清理无报错
  for (const d of disposers) d()
})

test('回归防线：顶栏拖拽区不被全屏透明层遮挡且素白/麻薯皮肤显式覆写 New Session 并隔离 spring-jade', () => {
  const popoverSrc = readFileSync(join(PLUGIN_ROOT, 'client', 'src', 'popover-manager.js'), 'utf8')
  assert.ok(
    popoverSrc.includes('width:0;height:0;overflow:visible'),
    'popover-manager createHost 必须使用 0x0 零尺寸锚点，避免吞掉 macOS Electron 顶栏拖拽与双击缩放',
  )
  assert.ok(
    !popoverSrc.includes('position:fixed;inset:0;z-index:${baseZ};pointer-events:none;'),
    'popover-manager createHost 不得使用 inset:0 全屏覆盖层',
  )

  const settingsSrc = readFileSync(join(PLUGIN_ROOT, 'client', 'src', 'studio-settings.js'), 'utf8')
  assert.ok(
    settingsSrc.includes("modalHost.style.display = 'none'"),
    'studio-settings 关闭模态弹窗时必须 display:none，避免空全屏层残留遮挡顶栏',
  )

  const stripCssComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '')
  const suiteCss = stripCssComments(readFileSync(join(PLUGIN_ROOT, 'client', 'themes', 'dsh-suite.css'), 'utf8'))
  const mochiCss = stripCssComments(readFileSync(join(PLUGIN_ROOT, 'client', 'themes', 'dsh-mochi.css'), 'utf8'))
  assert.ok(suiteCss.includes('_newSession'), 'dsh-suite.css 必须显式覆写侧栏 _newSession 按钮样式')
  assert.ok(mochiCss.includes('_newSession'), 'dsh-mochi.css 必须显式覆写侧栏 _newSession 按钮样式')
  assert.ok(!suiteCss.includes('::before'), 'dsh-suite.css 不得使用 body::before 全屏 fixed 伪元素遮挡 macOS 顶栏拖拽')
  assert.ok(!mochiCss.includes('::before'), 'dsh-mochi.css 不得使用 body::before 全屏 fixed 伪元素遮挡 macOS 顶栏拖拽')
  assert.ok(!suiteCss.includes('isolation: isolate'), 'dsh-suite.css 不得在 body 上设置 isolation: isolate')
  assert.ok(!mochiCss.includes('isolation: isolate'), 'dsh-mochi.css 不得在 body 上设置 isolation: isolate')

  const themeModSrc = readFileSync(join(PLUGIN_ROOT, 'client', 'modules', 'harness-theme.js'), 'utf8')
  assert.ok(
    themeModSrc.includes('pauseExternalSpringJade') && themeModSrc.includes('restoreExternalSpringJade'),
    'harness-theme.js 必须包含独立 @local/spring-jade 暂停与恢复逻辑，防止素白皮肤下串色',
  )

  const rpcRouterSrc = readFileSync(join(PLUGIN_ROOT, 'host', 'rpc-router.mjs'), 'utf8')
  assert.ok(
    rpcRouterSrc.includes("'dsh-theme.json'"),
    'rpc-router.mjs 必须默认使用独立的 dsh-theme.json，避免修改 DSH 外观时联动影响 Antigravity 的 theme.json',
  )
})
