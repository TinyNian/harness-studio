// Harness Theme Client · 零 innerHTML / Trusted Types 兼容 / 全局四态联动
;(function () {
  'use strict'

  const boot = window.__HARNESS_THEME_BOOT__
  if (!boot) return

  const NS = 'harness-theme'
  const ACTIVE_SKIN_KEY = 'agy-active-skin'
  const STORAGE_KEY = 'harness_ui_palette_v1'
  const HIDDEN_NAV_KEY = 'harness_theme_hidden_nav_v1'
  const PALETTE_EVENT = 'harness:palette-change'
  const SPEC_STYLE_ID = 'harness-theme-spec-css'
  const BRIDGE_STYLE_ID = 'harness-theme-bridge-css'
  const SETTINGS_STYLE_ID = 'harness-theme-settings-css'
  const DOCK_ID = 'harness-theme-dock'
  const NAV_POP_ID = 'harness-theme-nav-pop'
  const SETTINGS_SEC_ID = 'harness-theme-settings-sec'

  // 独立于 bridge.css / tokens.css 的自包含控件样式，保证关闭皮肤（enabled=false）后设置卡片仍保持正常排版，不会退化成纯文字
  const SETTINGS_WIDGET_CSS = [
    '#' + SETTINGS_SEC_ID + '{--ht-bg:rgba(128,128,138,.07);--ht-ink:inherit;--ht-muted:rgba(110,115,128,.88);--ht-line:rgba(125,125,135,.16);--ht-seg:rgba(125,125,135,.12);--ht-btn:#ffffff;--ht-btn-ink:#18181b;--ht-acc:#3b6cf6;--ht-acc-soft:rgba(59,108,246,.12);margin-top:20px;padding:16px 18px;border-radius:16px;border:1px solid var(--ht-line);background:var(--surface,var(--ht-bg));color:var(--ink,var(--ht-ink));font-family:var(--sans,-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif);box-sizing:border-box}',
    ':is(html.dark,body.dark,html[data-theme="dark"],body[data-theme="dark"],body[data-palette="night"]) #' + SETTINGS_SEC_ID + '{--ht-bg:rgba(255,255,255,.04);--ht-muted:rgba(180,185,196,.78);--ht-line:rgba(255,255,255,.12);--ht-seg:rgba(255,255,255,.08);--ht-btn:rgba(255,255,255,.14);--ht-btn-ink:#f4f4f6}',
    '#' + SETTINGS_SEC_ID + ' .ht-sec-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}',
    '#' + SETTINGS_SEC_ID + ' .ht-sec-title{font-size:15px;font-weight:600;color:var(--ink,var(--ht-ink))}',
    '#' + SETTINGS_SEC_ID + ' .ht-sec-badge{font-size:11px;padding:2px 9px;border-radius:999px;background:var(--acc-soft,var(--ht-acc-soft));color:var(--acc,var(--ht-acc));font-weight:600}',
    '#' + SETTINGS_SEC_ID + ' .ht-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:10px 0;border-top:1px solid var(--line,var(--ht-line))}',
    '#' + SETTINGS_SEC_ID + ' .ht-row-label{display:flex;flex-direction:column;gap:2px;min-width:0}',
    '#' + SETTINGS_SEC_ID + ' .ht-row-label b{font-size:13px;font-weight:600;color:var(--ink,var(--ht-ink))}',
    '#' + SETTINGS_SEC_ID + ' .ht-row-label small{font-size:11.5px;color:var(--ink-3,var(--ht-muted));line-height:1.45}',
    '#' + SETTINGS_SEC_ID + ' .ht-seg{display:inline-flex;flex:none;gap:2px;padding:3px;border-radius:999px;background:var(--fill-2,var(--ht-seg))}',
    '#' + SETTINGS_SEC_ID + ' .ht-seg button{appearance:none;border:0;background:transparent;color:var(--ink-3,var(--ht-muted));height:26px;padding:0 11px;border-radius:999px;font-size:12px;font-family:inherit;cursor:pointer;white-space:nowrap;transition:background-color .14s ease,color .14s ease}',
    '#' + SETTINGS_SEC_ID + ' .ht-seg button[aria-pressed="true"]{background:var(--raise,var(--ht-btn));color:var(--ink,var(--ht-btn-ink));font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.12)}',
    '#' + NAV_POP_ID + '{position:fixed;z-index:2147483500;width:240px;max-height:70vh;overflow:auto;padding:8px;border-radius:14px;background:var(--paper,#ffffff);color:var(--ink,#18181b);border:1px solid var(--line,rgba(125,125,135,.22));box-shadow:0 14px 32px rgba(0,0,0,.18);font-family:var(--sans,-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif)}',
    ':is(html.dark,body.dark,html[data-theme="dark"],body[data-theme="dark"],body[data-palette="night"]) #' + NAV_POP_ID + '{background:var(--paper,#1e2026);color:var(--ink,#f4f4f6);border-color:rgba(255,255,255,.14)}',
    '#' + NAV_POP_ID + ' .ht-pop-head{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 8px;border-bottom:1px solid var(--line,rgba(125,125,135,.16));margin-bottom:4px}',
    '#' + NAV_POP_ID + ' .ht-pop-title{font-size:12px;font-weight:600}',
    '#' + NAV_POP_ID + ' .ht-pop-reset{border:0;background:transparent;color:var(--acc,#3b6cf6);font-size:11.5px;cursor:pointer;padding:2px 6px;border-radius:6px}',
    '#' + NAV_POP_ID + ' .ht-pop-item{display:flex;align-items:center;justify-content:space-between;width:100%;border:0;background:transparent;color:inherit;padding:7px 8px;border-radius:8px;font-size:12.5px;cursor:pointer;text-align:left}',
    '#' + NAV_POP_ID + ' .ht-pop-item:hover{background:var(--fill-1,rgba(125,125,135,.12))}',
    '#' + NAV_POP_ID + ' .ht-pop-chk{width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--acc,#3b6cf6)}'
  ].join('\n')

  // 默认不隐藏用户原有的任何侧栏按钮，由用户在「侧栏菜单显示管理」中自行勾选
  const DEFAULT_HIDDEN_NAV = []

  const VALID_MODES = ['her', 'spring', 'night', 'auto']
  const MODE_LABELS = {
    her: '素白',
    spring: '春带彩',
    night: '暗夜',
    auto: '自动'
  }

  // 如果已有旧实例，先卸载避免重复监听
  if (window.__harnessTheme && typeof window.__harnessTheme.stop === 'function') {
    try { window.__harnessTheme.stop() } catch {}
  }

  let cfg = normalizeConfig(boot.config)
  let hiddenNav = loadHiddenNav()
  let stopped = false
  let syncingEvent = false
  let observer = null
  let themeObserver = null
  let peerSkinObserver = null
  let mediaQuery = null
  let mediaListener = null
  let outsideClickHandler = null

  function loadHiddenNav() {
    try {
      const raw = window.localStorage.getItem(HIDDEN_NAV_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) return new Set(parsed.map(String))
      }
    } catch { /* ignore */ }
    return new Set(DEFAULT_HIDDEN_NAV)
  }

  function saveHiddenNav() {
    try {
      window.localStorage.setItem(HIDDEN_NAV_KEY, JSON.stringify([...hiddenNav]))
    } catch { /* ignore */ }
  }

  function getNavItemKey(el) {
    const tid = (el.getAttribute('data-testid') || '').trim()
    const txt = (el.textContent || '').trim().replace(/\s+/g, ' ')
    const cleanLabel = txt.replace(/v\d+\.\d+\.\d+.*$/, '').replace(/\d+$/, '').trim()
    if (tid && tid !== 'plugin-sidebar-mcp-app-item') return { key: tid, label: cleanLabel || tid }
    return { key: 'text:' + (cleanLabel || txt), label: cleanLabel || txt }
  }

  function collectSidebarNavItems() {
    const navWrap = document.querySelector('[data-testid="sidebar-navigation-items"]')
    if (!navWrap) return []
    const out = []
    const els = navWrap.querySelectorAll('a, button')
    for (const el of els) {
      const tid = (el.getAttribute('data-testid') || '').trim()
      if (tid === 'new-conversation-button') continue
      if (/-(collapse|more|expand)-button$/i.test(tid)) continue
      const { key, label } = getNavItemKey(el)
      if (!label || label === tid) continue
      out.push({ el, key, label })
    }
    return out
  }

  function applyHiddenNav() {
    const items = collectSidebarNavItems()
    for (const item of items) {
      const shouldHide = hiddenNav.has(item.key) || hiddenNav.has('text:' + item.label)
      if (shouldHide) {
        item.el.setAttribute('data-ht-nav-hidden', '1')
      } else {
        item.el.removeAttribute('data-ht-nav-hidden')
      }
    }
  }

  function closeNavPopover() {
    const pop = document.getElementById(NAV_POP_ID)
    if (pop && pop.parentNode) pop.parentNode.removeChild(pop)
    const btn = document.getElementById('harness-theme-nav-cust-btn')
    if (btn) btn.setAttribute('aria-expanded', 'false')
    if (outsideClickHandler) {
      document.removeEventListener('pointerdown', outsideClickHandler, true)
      outsideClickHandler = null
    }
  }

  function openNavPopover(anchorEl) {
    ensureStyle(SETTINGS_STYLE_ID, SETTINGS_WIDGET_CSS)
    const existing = document.getElementById(NAV_POP_ID)
    if (existing) {
      closeNavPopover()
      return
    }
    const items = collectSidebarNavItems()
    const pop = document.createElement('div')
    pop.id = NAV_POP_ID

    const head = document.createElement('div')
    head.className = 'ht-pop-head'
    const title = document.createElement('span')
    title.className = 'ht-pop-title'
    title.textContent = '侧栏菜单显示管理'
    const resetBtn = document.createElement('button')
    resetBtn.type = 'button'
    resetBtn.className = 'ht-pop-reset'
    resetBtn.textContent = '全部显示'
    resetBtn.addEventListener('click', () => {
      hiddenNav.clear()
      saveHiddenNav()
      applyHiddenNav()
      closeNavPopover()
      openNavPopover(anchorEl)
    })
    head.appendChild(title)
    head.appendChild(resetBtn)
    pop.appendChild(head)

    // 去重展示（按 label 合并，比如人格工坊可能有两个入口）
    const byLabel = new Map()
    for (const it of items) {
      if (!byLabel.has(it.label)) byLabel.set(it.label, { label: it.label, keys: [] })
      byLabel.get(it.label).keys.push(it.key)
    }

    for (const entry of byLabel.values()) {
      const isHidden = entry.keys.every(k => hiddenNav.has(k) || hiddenNav.has('text:' + entry.label))
      const row = document.createElement('button')
      row.type = 'button'
      row.className = 'ht-pop-item'
      row.setAttribute('data-visible', isHidden ? '0' : '1')

      const lbl = document.createElement('span')
      lbl.textContent = entry.label
      const chk = document.createElement('span')
      chk.className = 'ht-pop-chk'
      chk.textContent = isHidden ? '' : '✓'

      row.appendChild(lbl)
      row.appendChild(chk)
      row.addEventListener('click', () => {
        const curVis = row.getAttribute('data-visible') === '1'
        const nextVis = !curVis
        for (const k of entry.keys) {
          if (nextVis) hiddenNav.delete(k)
          else hiddenNav.add(k)
        }
        if (nextVis) hiddenNav.delete('text:' + entry.label)
        else hiddenNav.add('text:' + entry.label)
        saveHiddenNav()
        applyHiddenNav()
        row.setAttribute('data-visible', nextVis ? '1' : '0')
        chk.textContent = nextVis ? '✓' : ''
      })
      pop.appendChild(row)
    }

    document.body.appendChild(pop)
    const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: 16, top: window.innerHeight - 60 }
    const popRect = pop.getBoundingClientRect()
    const left = Math.min(Math.max(12, rect.left), window.innerWidth - popRect.width - 12)
    const top = Math.max(12, rect.top - popRect.height - 8)
    pop.style.left = left + 'px'
    pop.style.top = top + 'px'

    const btn = document.getElementById('harness-theme-nav-cust-btn')
    if (btn) btn.setAttribute('aria-expanded', 'true')

    outsideClickHandler = (ev) => {
      if (pop.contains(ev.target)) return
      if (anchorEl && anchorEl.contains(ev.target)) return
      closeNavPopover()
    }
    document.addEventListener('pointerdown', outsideClickHandler, true)
  }

  function normalizeMode(val) {
    const m = String(val || '').trim().toLowerCase()
    if (VALID_MODES.includes(m)) return m
    if (m === 'sky' || m === 'moss' || m === 'light') return 'her'
    if (m === 'dark') return 'night'
    return 'spring'
  }

  function normalizeConfig(raw) {
    const src = raw && typeof raw === 'object' ? raw : {}
    return {
      enabled: typeof src.enabled === 'boolean' ? src.enabled : false,
      palette: normalizeMode(src.palette || readStoredMode() || 'spring'),
      showSidebarPill: typeof src.showSidebarPill === 'boolean' ? src.showSidebarPill : true
    }
  }

  function readActiveSkinOwner() {
    try {
      return String(window.localStorage.getItem(ACTIVE_SKIN_KEY) || '')
    } catch {
      return ''
    }
  }

  function writeActiveSkinOwner(owner) {
    try {
      window.localStorage.setItem(ACTIVE_SKIN_KEY, String(owner || ''))
    } catch { /* ignore */ }
  }

  function isPeerSkinActiveInDom() {
    const body = document.body
    if (!body) return false
    return body.hasAttribute('data-mochi') || body.hasAttribute('data-hos-theme')
  }

  // 与 tiny-mochi / agy-harness-os 共享 agy-active-skin 协议：温和软关闭对方皮肤，保留对方在「设置 → 外观」里的设置卡片，绝不调用 stop() 强杀
  function pausePeerSkins() {
    for (const key of ['__tinyMochi', '__agyHarnessOs']) {
      const peer = window[key]
      if (peer && typeof peer.updateSettings === 'function') {
        try {
          const ps = typeof peer.getSettings === 'function' ? peer.getSettings() : null
          if (!ps || ps.enabled !== false) {
            peer.updateSettings({ enabled: false })
          }
        } catch { /* ignore */ }
      }
    }
  }

  function yieldToPeerSkin() {
    if (!cfg.enabled) return
    cfg.enabled = false
    persistToSidecar({ enabled: false, palette: cfg.palette, showSidebarPill: cfg.showSidebarPill })
    applyPalette(cfg.palette, { persist: false, broadcast: false, fromPeerYield: true })
  }

  function readStoredMode() {
    try {
      const v = window.localStorage.getItem(STORAGE_KEY)
      return v ? normalizeMode(v) : null
    } catch {
      return null
    }
  }

  function writeStoredMode(mode) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode)
    } catch { /* ignore */ }
  }

  function detectHostDark() {
    const html = document.documentElement
    const body = document.body
    if (html && (html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark')) return true
    if (body && (body.classList.contains('dark') || body.classList.contains('vscode-dark') || body.getAttribute('data-theme') === 'dark')) return true
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return true
    return false
  }

  function resolvePalette(mode) {
    if (mode === 'auto') return detectHostDark() ? 'night' : 'her'
    return mode === 'spring' || mode === 'night' ? mode : 'her'
  }

  function ensureStyle(id, cssText) {
    let el = document.getElementById(id)
    if (!el) {
      el = document.createElement('style')
      el.id = id
      el.setAttribute('data-harness-theme-style', '1')
      ;(document.head || document.documentElement).appendChild(el)
    }
    if (el.textContent !== cssText) el.textContent = cssText
    return el
  }

  function removeStyle(id) {
    const el = document.getElementById(id)
    if (el && el.parentNode) el.parentNode.removeChild(el)
  }

  function persistToSidecar(patch) {
    const fn = window[boot.binding]
    if (typeof fn === 'function') {
      try { fn(JSON.stringify(patch)) } catch { /* ignore */ }
    }
  }

  function restoreHiddenNav() {
    const hiddenEls = document.querySelectorAll('[data-ht-nav-hidden]')
    for (const el of hiddenEls) {
      el.removeAttribute('data-ht-nav-hidden')
    }
  }

  function applyPalette(mode, opts = {}) {
    const cleanMode = normalizeMode(mode)
    cfg.palette = cleanMode
    const resolved = resolvePalette(cleanMode)

    const html = document.documentElement
    const body = document.body

    if (!cfg.enabled) {
      if (!opts.fromPeerYield && readActiveSkinOwner() === NS) {
        writeActiveSkinOwner('')
      }
      removeStyle(SPEC_STYLE_ID)
      removeStyle(BRIDGE_STYLE_ID)
      restoreHiddenNav()
      if (html) {
        html.removeAttribute('data-harness-theme')
        html.removeAttribute('data-palette')
      }
      if (body) {
        body.removeAttribute('data-harness-theme')
        body.removeAttribute('data-palette')
      }
      const dock = document.getElementById(DOCK_ID)
      if (dock && dock.parentNode) dock.parentNode.removeChild(dock)
      updateControlStates()
      mountSettingsSection()
      return
    }

    writeActiveSkinOwner(NS)
    pausePeerSkins()
    ensureStyle(SPEC_STYLE_ID, boot.tokensCss || '')
    ensureStyle(BRIDGE_STYLE_ID, boot.bridgeCss || '')

    if (html) {
      html.setAttribute('data-harness-theme', '1')
      html.setAttribute('data-palette', resolved)
    }
    if (body) {
      body.setAttribute('data-harness-theme', '1')
      body.setAttribute('data-palette', resolved)
    }

    if (opts.persist !== false) {
      writeStoredMode(cleanMode)
      persistToSidecar({ palette: cleanMode, enabled: cfg.enabled, showSidebarPill: cfg.showSidebarPill })
    } else {
      // 确保 localStorage 始终与当前系统级主题同步，避免晚加载的插件读到旧值
      writeStoredMode(cleanMode)
    }

    if (opts.broadcast !== false && !syncingEvent) {
      syncingEvent = true
      try {
        window.dispatchEvent(new CustomEvent(PALETTE_EVENT, { detail: { mode: cleanMode, palette: cleanMode, resolved } }))
      } finally {
        syncingEvent = false
      }
    }

    updateControlStates()
    applyHiddenNav()
    mountSidebarDock()
    mountSettingsSection()
  }

  function makeSegButtons(modes, onPick) {
    const wrap = document.createElement('div')
    wrap.className = 'ht-seg'
    for (const m of modes) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.setAttribute('data-ht-mode', m)
      btn.setAttribute('aria-pressed', String(cfg.palette === m))
      btn.textContent = MODE_LABELS[m]
      btn.addEventListener('click', () => onPick(m))
      wrap.appendChild(btn)
    }
    return wrap
  }

  function updateControlStates() {
    const btns = document.querySelectorAll('[data-ht-mode]')
    for (const b of btns) {
      b.setAttribute('aria-pressed', String(cfg.enabled && b.getAttribute('data-ht-mode') === cfg.palette))
    }
    const toggle = document.getElementById('harness-theme-enable-btn')
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(cfg.enabled))
      toggle.textContent = cfg.enabled ? '已启用' : '已停用'
    }
    const sec = document.getElementById(SETTINGS_SEC_ID)
    if (sec) {
      sec.setAttribute('data-skin-off', cfg.enabled ? '0' : '1')
    }
  }

  function findSidebarColumn() {
    const split = document.querySelector('[data-testid="sidebar-split"] > div:first-child')
    if (!split) return null
    const settingsBtn = [...split.querySelectorAll('button, a')].find(el => /^(设置|Settings)$/i.test((el.textContent || '').trim()))
    if (settingsBtn && settingsBtn.parentElement && settingsBtn.parentElement.parentElement) {
      return settingsBtn.parentElement.parentElement
    }
    return split.querySelector('.flex-col') || null
  }

  function mountSidebarDock() {
    if (!cfg.enabled || !cfg.showSidebarPill) {
      const existing = document.getElementById(DOCK_ID)
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing)
      return
    }
    const sidebarCol = findSidebarColumn()
    if (!sidebarCol) return
    const existing = document.getElementById(DOCK_ID)
    if (existing) {
      if (existing.parentElement !== sidebarCol) sidebarCol.appendChild(existing)
      updateControlStates()
      return
    }

    const dock = document.createElement('div')
    dock.id = DOCK_ID

    const navBtn = document.createElement('button')
    navBtn.id = 'harness-theme-nav-cust-btn'
    navBtn.type = 'button'
    navBtn.className = 'ht-nav-btn'
    navBtn.title = '自定义侧栏显示项'
    navBtn.setAttribute('aria-label', '自定义侧栏显示项')
    navBtn.setAttribute('aria-expanded', 'false')
    navBtn.textContent = '☰'
    navBtn.addEventListener('click', () => openNavPopover(navBtn))

    const seg = makeSegButtons(['her', 'spring', 'night'], (m) => {
      cfg.enabled = true
      applyPalette(m, { persist: true, broadcast: true })
    })
    const offBtn = document.createElement('button')
    offBtn.type = 'button'
    offBtn.setAttribute('data-ht-off', '1')
    offBtn.title = '关闭 Harness 主题并还原原生/原有主题'
    offBtn.textContent = '原版'
    offBtn.addEventListener('click', () => {
      cfg.enabled = false
      persistToSidecar({ enabled: false, palette: cfg.palette, showSidebarPill: cfg.showSidebarPill })
      applyPalette(cfg.palette, { persist: false, broadcast: false })
    })
    seg.appendChild(offBtn)

    dock.appendChild(navBtn)
    dock.appendChild(seg)
    sidebarCol.appendChild(dock)
  }

  function findAppearanceContainer() {
    const dialogs = document.querySelectorAll('[role="dialog"]')
    for (const dlg of dialogs) {
      // 方案 1：右侧正文里包含强调色/外观标题的滚动容器
      const headings = dlg.querySelectorAll('h1, h2, h3, [role="heading"], div, span')
      let foundAppearanceHeading = null
      for (const h of headings) {
        if (h.closest && h.closest('#' + SETTINGS_SEC_ID)) continue
        const txt = (h.textContent || '').trim()
        if (/^(强调色|Accent Color|外观|Appearance)$/i.test(txt) && h.children.length === 0) {
          // 跳过左侧导航栏按钮
          if (h.closest('nav, aside, button')) continue
          foundAppearanceHeading = h
          break
        }
      }
      if (foundAppearanceHeading) {
        let cur = foundAppearanceHeading.parentElement
        while (cur && cur !== dlg) {
          const st = window.getComputedStyle(cur)
          if ((st.overflowY === 'auto' || st.overflowY === 'scroll') && cur.clientWidth > 260) {
            return cur.firstElementChild || cur
          }
          cur = cur.parentElement
        }
      }
    }
    return null
  }

  function mountSettingsSection() {
    // 当由 Harness Studio 套件统一托管时，外观与侧栏显示管理已收口至全局设置「Harness Studio → 外观与侧栏」，不再重复散落在原生「外观」页底部
    if (window.__harnessStudio) {
      const stale = document.getElementById(SETTINGS_SEC_ID)
      if (stale && stale.parentNode) stale.parentNode.removeChild(stale)
      return
    }
    const container = findAppearanceContainer()
    if (!container) return
    ensureStyle(SETTINGS_STYLE_ID, SETTINGS_WIDGET_CSS)
    if (document.getElementById(SETTINGS_SEC_ID)) {
      updateControlStates()
      return
    }

    const sec = document.createElement('section')
    sec.id = SETTINGS_SEC_ID

    const head = document.createElement('div')
    head.className = 'ht-sec-head'
    const title = document.createElement('span')
    title.className = 'ht-sec-title'
    title.textContent = 'Harness 主题外观'
    const badge = document.createElement('span')
    badge.className = 'ht-sec-badge'
    badge.textContent = 'v1.0 · 联动全插件'
    head.appendChild(title)
    head.appendChild(badge)
    sec.appendChild(head)

    // 行 1：总开关
    const rowEnable = document.createElement('div')
    rowEnable.className = 'ht-row'
    const lblEnable = document.createElement('div')
    lblEnable.className = 'ht-row-label'
    const b1 = document.createElement('b')
    b1.textContent = '启用 Harness 视觉规范皮肤'
    const s1 = document.createElement('small')
    s1.textContent = '基于 Harness UI tokens v0.8.1，启用时会自动软关闭其他主题皮肤并保留其设置卡片，随时可互相切换。'
    lblEnable.appendChild(b1)
    lblEnable.appendChild(s1)

    const enableWrap = document.createElement('div')
    enableWrap.className = 'ht-seg'
    const enableBtn = document.createElement('button')
    enableBtn.id = 'harness-theme-enable-btn'
    enableBtn.type = 'button'
    enableBtn.setAttribute('aria-pressed', String(cfg.enabled))
    enableBtn.textContent = cfg.enabled ? '已启用' : '已停用'
    enableBtn.addEventListener('click', () => {
      cfg.enabled = !cfg.enabled
      persistToSidecar({ enabled: cfg.enabled, palette: cfg.palette, showSidebarPill: cfg.showSidebarPill })
      applyPalette(cfg.palette, { persist: false, broadcast: false })
    })
    enableWrap.appendChild(enableBtn)
    rowEnable.appendChild(lblEnable)
    rowEnable.appendChild(enableWrap)
    sec.appendChild(rowEnable)

    // 行 2：四态配色切换
    const rowPalette = document.createElement('div')
    rowPalette.className = 'ht-row'
    const lblPalette = document.createElement('div')
    lblPalette.className = 'ht-row-label'
    const b2 = document.createElement('b')
    b2.textContent = '配色方案'
    const s2 = document.createElement('small')
    s2.textContent = '切换后同步更新主界面与全部 7 个 Harness 浮窗插件。'
    lblPalette.appendChild(b2)
    lblPalette.appendChild(s2)

    const seg = makeSegButtons(VALID_MODES, (m) => {
      cfg.enabled = true
      applyPalette(m, { persist: true, broadcast: true })
    })
    rowPalette.appendChild(lblPalette)
    rowPalette.appendChild(seg)
    sec.appendChild(rowPalette)

    // 行 3：侧栏导航项显隐管理
    const rowNav = document.createElement('div')
    rowNav.className = 'ht-row'
    const lblNav = document.createElement('div')
    lblNav.className = 'ht-row-label'
    const b3 = document.createElement('b')
    b3.textContent = '侧栏菜单显示管理'
    const s3 = document.createElement('small')
    s3.textContent = '自定义左侧栏显示或隐藏自动化、插件、仪表盘等入口，可随时找回。'
    lblNav.appendChild(b3)
    lblNav.appendChild(s3)

    const navActWrap = document.createElement('div')
    navActWrap.className = 'ht-seg'
    const manageBtn = document.createElement('button')
    manageBtn.type = 'button'
    manageBtn.textContent = '管理菜单'
    manageBtn.addEventListener('click', () => openNavPopover(manageBtn))
    const restoreBtn = document.createElement('button')
    restoreBtn.type = 'button'
    restoreBtn.textContent = '全部显示'
    restoreBtn.addEventListener('click', () => {
      hiddenNav.clear()
      saveHiddenNav()
      applyHiddenNav()
    })
    navActWrap.appendChild(manageBtn)
    navActWrap.appendChild(restoreBtn)
    rowNav.appendChild(lblNav)
    rowNav.appendChild(navActWrap)
    sec.appendChild(rowNav)

    container.appendChild(sec)
  }

  function onExternalPaletteChange(evt) {
    if (syncingEvent || stopped) return
    const detail = evt && evt.detail
    const nextMode = detail && detail.mode ? normalizeMode(detail.mode) : readStoredMode()
    if (!nextMode || nextMode === cfg.palette) return
    syncingEvent = true
    try {
      applyPalette(nextMode, { persist: true, broadcast: false })
    } finally {
      syncingEvent = false
    }
  }

  function onStorageChange(evt) {
    if (stopped || !evt || evt.key !== STORAGE_KEY || !evt.newValue) return
    const nextMode = normalizeMode(evt.newValue)
    if (nextMode !== cfg.palette) {
      applyPalette(nextMode, { persist: false, broadcast: false })
    }
  }

  function startObservers() {
    if (observer) observer.disconnect()
    observer = new MutationObserver(() => {
      if (stopped) return
      if (!document.getElementById(SETTINGS_SEC_ID)) mountSettingsSection()
      if (!cfg.enabled) return
      applyHiddenNav()
      if (!document.getElementById(DOCK_ID)) mountSidebarDock()
    })
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true })
    }

    if (themeObserver) themeObserver.disconnect()
    themeObserver = new MutationObserver(() => {
      if (stopped || !cfg.enabled || cfg.palette !== 'auto') return
      applyPalette('auto', { persist: false, broadcast: false })
    })
    if (document.documentElement) {
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    }

    if (peerSkinObserver) peerSkinObserver.disconnect()
    peerSkinObserver = new MutationObserver(() => {
      if (stopped || !cfg.enabled) return
      const owner = readActiveSkinOwner()
      if ((owner && owner !== NS) || isPeerSkinActiveInDom()) {
        yieldToPeerSkin()
      }
    })
    if (document.body) {
      peerSkinObserver.observe(document.body, { attributes: true, attributeFilter: ['data-mochi', 'data-hos-theme'] })
    }

    if (window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      mediaListener = () => {
        if (!stopped && cfg.enabled && cfg.palette === 'auto') {
          applyPalette('auto', { persist: false, broadcast: false })
        }
      }
      if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', mediaListener)
    }

    window.addEventListener(PALETTE_EVENT, onExternalPaletteChange)
    window.addEventListener('storage', onStorageChange)
  }

  function stop() {
    stopped = true
    closeNavPopover()
    if (observer) { observer.disconnect(); observer = null }
    if (themeObserver) { themeObserver.disconnect(); themeObserver = null }
    if (peerSkinObserver) { peerSkinObserver.disconnect(); peerSkinObserver = null }
    if (mediaQuery && mediaListener && mediaQuery.removeEventListener) {
      mediaQuery.removeEventListener('change', mediaListener)
    }
    window.removeEventListener(PALETTE_EVENT, onExternalPaletteChange)
    window.removeEventListener('storage', onStorageChange)
    removeStyle(SPEC_STYLE_ID)
    removeStyle(BRIDGE_STYLE_ID)
    removeStyle(SETTINGS_STYLE_ID)
    restoreHiddenNav()
    const dock = document.getElementById(DOCK_ID)
    if (dock && dock.parentNode) dock.parentNode.removeChild(dock)
    const sec = document.getElementById(SETTINGS_SEC_ID)
    if (sec && sec.parentNode) sec.parentNode.removeChild(sec)
    if (document.documentElement) {
      document.documentElement.removeAttribute('data-harness-theme')
      document.documentElement.removeAttribute('data-palette')
    }
    if (document.body) {
      document.body.removeAttribute('data-harness-theme')
      document.body.removeAttribute('data-palette')
    }
  }

  function refreshConfig(nextCfg) {
    cfg = normalizeConfig(nextCfg)
    applyPalette(cfg.palette, { persist: false, broadcast: true })
  }

  function updateSettings(patch) {
    if (!patch || typeof patch !== 'object') return
    if (typeof patch.enabled === 'boolean') cfg.enabled = patch.enabled
    if (patch.palette) cfg.palette = normalizeMode(patch.palette)
    if (typeof patch.showSidebarPill === 'boolean') cfg.showSidebarPill = patch.showSidebarPill
    persistToSidecar({ enabled: cfg.enabled, palette: cfg.palette, showSidebarPill: cfg.showSidebarPill })
    applyPalette(cfg.palette, { persist: false, broadcast: cfg.enabled })
  }

  window.__harnessTheme = {
    codeHash: boot.codeHash,
    refreshConfig,
    getSettings: () => ({ ...cfg }),
    updateSettings,
    setPalette: (m) => { cfg.enabled = true; applyPalette(m, { persist: true, broadcast: true }) },
    getSidebarItems: () => collectSidebarNavItems().map((it) => ({
      key: it.key,
      label: it.label,
      visible: !(hiddenNav.has(it.key) || hiddenNav.has('text:' + it.label))
    })),
    setSidebarItemVisible: (key, visible) => {
      if (!key) return
      if (visible) {
        hiddenNav.delete(key)
      } else {
        hiddenNav.add(key)
      }
      saveHiddenNav()
      applyHiddenNav()
    },
    resetSidebarItems: () => {
      hiddenNav.clear()
      saveHiddenNav()
      applyHiddenNav()
    },
    stop
  }

  // 启动：优先尊重 localStorage 中已有的联动皮肤设置，并检查是否有其他主题已占主导
  const stored = readStoredMode()
  if (stored) cfg.palette = stored
  const activeOwner = readActiveSkinOwner()
  if ((activeOwner && activeOwner !== NS) || isPeerSkinActiveInDom()) {
    cfg.enabled = false
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (stopped) return
      startObservers()
      applyPalette(cfg.palette, { persist: false, broadcast: true })
      setTimeout(() => { if (!stopped) applyPalette(cfg.palette, { persist: false, broadcast: true }) }, 900)
    }, { once: true })
  } else {
    startObservers()
    applyPalette(cfg.palette, { persist: false, broadcast: true })
    setTimeout(() => { if (!stopped) applyPalette(cfg.palette, { persist: false, broadcast: true }) }, 900)
  }
})()
