// Zero-dependency Chrome DevTools Protocol (CDP) connector for Harness Theme (Node >= 22)
'use strict'

const crypto = require('node:crypto')
const fs = require('node:fs')
const http = require('node:http')
const os = require('node:os')
const path = require('node:path')

const PLUGIN_NAME = 'harness-theme'
const BINDING_NAME = '__harnessThemeSetting'
const DESIGN_DIR = path.join(__dirname, '..', 'design')
const TOKENS_CSS_PATH = path.join(DESIGN_DIR, 'tokens.css')
const BRIDGE_CSS_PATH = path.join(__dirname, 'bridge.css')
const CLIENT_JS_PATH = path.join(__dirname, 'client.js')

const DEFAULTS = {
  // 默认待命，不在安装后擅自覆写用户原有主题；用户可在「设置 → 外观」随时一键启用并与第三方主题互切
  enabled: false,
  palette: 'spring',
  showSidebarPill: true
}

function sanitizeSettings(raw, fallback = DEFAULTS) {
  const src = raw && typeof raw === 'object' ? raw : {}
  const p = String(src.palette || fallback.palette || 'spring').trim().toLowerCase()
  const palette = (p === 'her' || p === 'spring' || p === 'night' || p === 'auto') ? p : 'spring'
  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : Boolean(fallback.enabled),
    palette,
    showSidebarPill: typeof src.showSidebarPill === 'boolean' ? src.showSidebarPill : Boolean(fallback.showSidebarPill)
  }
}

function resolveAppDataDir(platform = process.platform, homeDir = os.homedir(), env = process.env) {
  if (platform === 'darwin') return path.join(homeDir, 'Library', 'Application Support')
  if (platform === 'win32') return env.APPDATA || path.join(homeDir, 'AppData', 'Roaming')
  return env.XDG_CONFIG_HOME || path.join(homeDir, '.config')
}

function resolveGeminiDir(env = process.env, homeDir = os.homedir()) {
  const custom = String(env.HARNESS_THEME_GEMINI_DIR || env.ANTIGRAVITY_GEMINI_DIR || '').trim()
  if (custom) return path.resolve(custom)
  return path.join(homeDir, '.gemini')
}

function resolveStateDir(env = process.env, homeDir = os.homedir()) {
  const explicit = String(env.HARNESS_THEME_STATE_DIR || '').trim()
  if (explicit) return path.resolve(explicit)

  const sidecarData = String(env.ANTIGRAVITY_EXECUTABLE_DATA_DIR || '').trim()
  if (sidecarData) {
    let cur = path.resolve(sidecarData)
    for (let i = 0; i < 6 && path.dirname(cur) !== cur; i++) {
      if (path.basename(cur).toLowerCase() === 'sidecar_data') {
        return path.join(path.dirname(cur), 'plugin_data', PLUGIN_NAME)
      }
      cur = path.dirname(cur)
    }
    return path.resolve(sidecarData)
  }

  return path.join(resolveGeminiDir(env, homeDir), 'antigravity', 'plugin_data', PLUGIN_NAME)
}

function resolvePortFile(env = process.env, platform = process.platform, homeDir = os.homedir()) {
  const explicit = String(env.HARNESS_THEME_PORT_FILE || '').trim()
  if (explicit) return path.resolve(explicit)
  return path.join(resolveAppDataDir(platform, homeDir, env), 'Antigravity', 'DevToolsActivePort')
}

function readActivePort(opts = {}) {
  const env = opts.env || process.env
  if (env.AGY_CDP_PORT) {
    const p = Number.parseInt(String(env.AGY_CDP_PORT).trim(), 10)
    if (Number.isInteger(p) && p > 0 && p <= 65535) return p
  }
  const portFile = opts.portFile || resolvePortFile(env, opts.platform, opts.homeDir)
  try {
    const lines = fs.readFileSync(portFile, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean)
    const port = Number.parseInt(lines[0], 10)
    return Number.isInteger(port) && port > 0 && port <= 65535 ? port : null
  } catch {
    return null
  }
}

function resolveConfigPath(opts = {}) {
  const stateDir = opts.stateDir || resolveStateDir(opts.env, opts.homeDir)
  return path.join(stateDir, 'config.json')
}

function readConfig(opts = {}) {
  const cfgPath = resolveConfigPath(opts)
  try {
    const raw = JSON.parse(fs.readFileSync(cfgPath, 'utf8'))
    return sanitizeSettings(raw, DEFAULTS)
  } catch {
    return { ...DEFAULTS }
  }
}

function writeConfigAtomic(nextCfg, opts = {}) {
  const cfgPath = resolveConfigPath(opts)
  const clean = sanitizeSettings(nextCfg, DEFAULTS)
  fs.mkdirSync(path.dirname(cfgPath), { recursive: true })
  const tmp = `${cfgPath}.tmp.${process.pid}.${Date.now()}`
  fs.writeFileSync(tmp, JSON.stringify(clean, null, 2) + '\n', { mode: 0o600 })
  fs.renameSync(tmp, cfgPath)
  return clean
}

function isWorkbenchTarget(target) {
  if (!target || target.type !== 'page' || !target.webSocketDebuggerUrl) return false
  const url = String(target.url || '').trim()
  const title = String(target.title || '').trim()
  if (!url) return false
  const low = url.toLowerCase()
  if (
    low.startsWith('devtools://') ||
    low.startsWith('data:') ||
    low.startsWith('blob:') ||
    low.startsWith('about:') ||
    low.startsWith('chrome:') ||
    low.startsWith('chrome-extension:') ||
    low.startsWith('plugin:')
  ) return false
  if (/^(?:untitled|launchpad)$/i.test(title) || /\/launchpad(?:\.html)?(?:[?#]|$)/i.test(low)) return false
  if (low.startsWith('app://') || low.startsWith('vscode-file://')) return true
  if (low.startsWith('file://')) return /antigravity|workbench/i.test(low) || /\bantigravity\b/i.test(title)
  const m = /^(https?):\/\/(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(\/[^?#]*)?(?:[?#]|$)/i.exec(url)
  if (!m) return false
  if (/\bantigravity\b/i.test(title)) return true
  if (m[1].toLowerCase() === 'https' && (!title || /^127\.0\.0\.1(?::\d+)?/.test(title))) return true
  return false
}

function listWorkbenchTargets(port, timeoutMs = 2000) {
  return new Promise((resolve, reject) => {
    const req = http.get(
      { hostname: '127.0.0.1', port: Number(port), path: '/json/list', agent: false, timeout: timeoutMs },
      (res) => {
        const chunks = []
        res.on('data', c => chunks.push(c))
        res.on('end', () => {
          if (res.statusCode < 200 || res.statusCode >= 300) {
            reject(new Error(`CDP HTTP ${res.statusCode}`))
            return
          }
          try {
            const list = JSON.parse(Buffer.concat(chunks).toString('utf8'))
            resolve(Array.isArray(list) ? list.filter(isWorkbenchTarget) : [])
          } catch (err) {
            reject(err)
          }
        })
        res.on('error', reject)
      }
    )
    req.on('timeout', () => req.destroy(new Error('CDP /json/list timeout')))
    req.on('error', reject)
  })
}

class CdpSession {
  constructor(ws) {
    this.ws = ws
    this.nextId = 1
    this.pending = new Map()
    this.listeners = new Map()
    this.closed = false
    this.onClose = null

    ws.addEventListener('message', (evt) => {
      let msg
      try { msg = JSON.parse(String(evt.data)) } catch { return }
      if (msg.method) {
        const handlers = this.listeners.get(msg.method)
        if (handlers) for (const fn of handlers) fn(msg.params || {})
        return
      }
      const entry = msg.id && this.pending.get(msg.id)
      if (!entry) return
      this.pending.delete(msg.id)
      clearTimeout(entry.timer)
      if (msg.error) entry.reject(new Error(msg.error.message || 'CDP RPC error'))
      else entry.resolve(msg.result)
    })

    const markClosed = () => {
      if (this.closed) return
      this.closed = true
      for (const entry of this.pending.values()) {
        clearTimeout(entry.timer)
        entry.reject(new Error('CDP session closed'))
      }
      this.pending.clear()
      if (typeof this.onClose === 'function') this.onClose()
    }
    ws.addEventListener('close', markClosed)
    ws.addEventListener('error', markClosed)
  }

  static connect(wsUrl, timeoutMs = 3000) {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl)
      const timer = setTimeout(() => {
        try { ws.close() } catch {}
        reject(new Error('CDP WebSocket connect timeout'))
      }, timeoutMs)
      ws.addEventListener('open', () => {
        clearTimeout(timer)
        resolve(new CdpSession(ws))
      }, { once: true })
      ws.addEventListener('error', () => {
        clearTimeout(timer)
        reject(new Error('CDP WebSocket connect failed'))
      }, { once: true })
    })
  }

  send(method, params = {}, timeoutMs = 5000) {
    if (this.closed) return Promise.reject(new Error('CDP session closed'))
    const id = this.nextId++
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`CDP ${method} timeout`))
      }, timeoutMs)
      this.pending.set(id, { resolve, reject, timer })
      this.ws.send(JSON.stringify({ id, method, params }))
    })
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, [])
    this.listeners.get(method).push(fn)
  }

  evaluate(expression) {
    return this.send('Runtime.evaluate', { expression, awaitPromise: false, returnByValue: true })
  }

  close() {
    if (this.closed) return
    try { this.ws.close() } catch {}
  }
}

function buildInjectionSource(cfg = DEFAULTS) {
  const cleanCfg = sanitizeSettings(cfg, DEFAULTS)
  const tokensCss = fs.readFileSync(TOKENS_CSS_PATH, 'utf8')
  const bridgeCss = fs.readFileSync(BRIDGE_CSS_PATH, 'utf8')
  const clientJs = fs.readFileSync(CLIENT_JS_PATH, 'utf8')
  const codeHash = crypto
    .createHash('sha1')
    .update(tokensCss)
    .update(bridgeCss)
    .update(clientJs)
    .digest('hex')
    .slice(0, 12)

  const boot = {
    binding: BINDING_NAME,
    codeHash,
    config: cleanCfg,
    tokensCss,
    bridgeCss
  }

  const script = [
    `window.__HARNESS_THEME_BOOT__ = ${JSON.stringify(boot)};`,
    clientJs
  ].join('\n;\n')

  return { script, codeHash }
}

module.exports = {
  PLUGIN_NAME,
  BINDING_NAME,
  DEFAULTS,
  sanitizeSettings,
  resolveStateDir,
  resolveConfigPath,
  readActivePort,
  readConfig,
  writeConfigAtomic,
  listWorkbenchTargets,
  CdpSession,
  buildInjectionSource
}
