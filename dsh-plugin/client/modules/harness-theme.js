/* Harness Studio · DSH 统一主题外观模块（harness-theme）
 * 1:1 复刻三大主题家族到 DeepSeek Harness 宿主界面与全部 6 个模块 Shadow DOM 弹窗：
 *   - 套件家族（suite）：素白（her）/ 春带彩（spring）/ 暗夜（night）/ 自动（auto）
 *   - 档案家族（archive）：Harness OS 暖白/暗色技术档案风 + 可选机框 + 自定义强调色
 *   - 麻薯家族（mochi）：Tiny Mochi 四配色（peach/cloud/sesame/candy）× 浅/深色 × 3 档毛玻璃 × 自定义强调色
 * 支持：自定义强调色实时派生、单模块独立覆写（moduleOverrides）、热切换全弹窗联动、
 *       以及与独立版 dsh-harness-os 的共存检测、软避让与一键接管。
 */
(function () {
  'use strict';

  const MODULE_ID = 'harness-theme';
  const STYLE_ID = 'hs-dsh-host-theme-css';
  const UI_STYLE_ID = 'hs-dsh-theme-ui-css';
  const NAV_HIDE_STYLE_ID = 'hs-dsh-nav-hide-css';
  const CHROME_ID = 'hs-archive-chrome';
  const NAV_POP_ID = 'hs-dsh-theme-pop';
  const HIDDEN_NAV_KEY = 'harness_theme_dsh_hidden_nav_v1';
  const TAKEOVER_KEY = 'harness_theme_dsh_takeover_v1';

  const ARCHIVE_INLINE_VARS = ['--hos-accent', '--hos-accent-ink'];
  const MOCHI_INLINE_VARS = ['--mochi-accent', '--mochi-accent-2', '--mochi-accent-ink', '--mochi-send-ink', '--mochi-accent-rgb'];

  const QUICK_POP_CSS = [
    '[data-ht-nav-hidden="1"]{display:none !important;}',
    '#' + NAV_POP_ID + '{position:fixed;z-index:2147483500;width:276px;max-height:76vh;overflow:auto;padding:12px;border-radius:16px;background:var(--dsw-alias-bg-layer-1,#ffffff);color:var(--dsw-alias-label-primary,#1b1d22);border:1px solid var(--dsw-alias-border-l2,rgba(125,125,135,.24));box-shadow:0 16px 36px rgba(0,0,0,.18);font-family:-apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;box-sizing:border-box;user-select:none}',
    'body[data-ds-dark-theme] #' + NAV_POP_ID + '{background:var(--dsw-alias-bg-layer-1,#1e2026);color:var(--dsw-alias-label-primary,#f4f4f6);border-color:rgba(255,255,255,.14)}',
    '#' + NAV_POP_ID + ' .ht-pop-sec{padding:2px 2px 10px;margin-bottom:8px;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(125,125,135,.16))}',
    '#' + NAV_POP_ID + ' .ht-pop-row{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}',
    '#' + NAV_POP_ID + ' .ht-pop-title{font-size:12.5px;font-weight:600}',
    '#' + NAV_POP_ID + ' .ht-pop-reset{appearance:none;border:0;background:rgba(125,125,135,.14);color:inherit;font-size:11px;padding:3px 9px;border-radius:999px;cursor:pointer}',
    '#' + NAV_POP_ID + ' .ht-pop-reset:hover{background:rgba(125,125,135,.24)}',
    '#' + NAV_POP_ID + ' .ht-pop-seg{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;padding:3px;border-radius:999px;background:rgba(125,125,135,.12)}',
    '#' + NAV_POP_ID + ' .ht-pop-seg button{appearance:none;border:0;background:transparent;color:inherit;opacity:.76;height:26px;padding:0 4px;border-radius:999px;font-size:11.5px;font-family:inherit;cursor:pointer;white-space:nowrap}',
    '#' + NAV_POP_ID + ' .ht-pop-seg button:hover{opacity:1}',
    '#' + NAV_POP_ID + ' .ht-pop-seg button[aria-pressed="true"]{background:var(--dsw-alias-bg-layer-3,#ffffff);color:var(--dsw-alias-label-primary,#18181b);opacity:1;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.14)}',
    '#' + NAV_POP_ID + ' .ht-pop-banner{font-size:11.5px;line-height:1.45;padding:8px 10px;border-radius:10px;background:rgba(255,107,0,.10);border:1px solid rgba(255,107,0,.28);margin-bottom:8px;display:flex;flex-direction:column;gap:6px}',
    '#' + NAV_POP_ID + ' .ht-pop-banner-acts{display:flex;gap:6px}',
    '#' + NAV_POP_ID + ' .ht-pop-btn{appearance:none;border:0;border-radius:8px;padding:4px 9px;font-size:11.5px;font-weight:600;cursor:pointer;background:#1b1d22;color:#ffffff}',
    '#' + NAV_POP_ID + ' .ht-pop-btn.ghost{background:rgba(125,125,135,.15);color:inherit;font-weight:500}',
    '#' + NAV_POP_ID + ' .ht-pop-item{display:flex;align-items:center;justify-content:space-between;width:100%;appearance:none;border:0;background:transparent;color:inherit;padding:6px 8px;border-radius:9px;font-size:12px;cursor:pointer;text-align:left}',
    '#' + NAV_POP_ID + ' .ht-pop-item:hover{background:rgba(125,125,135,.10)}',
    '#' + NAV_POP_ID + ' .ht-pop-chk{width:16px;height:16px;border-radius:999px;border:1.5px solid rgba(125,125,135,.38);display:inline-flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#ffffff}',
    '#' + NAV_POP_ID + ' .ht-pop-item[data-visible="1"] .ht-pop-chk{background:#7563c0;border-color:#7563c0}',
    '#' + NAV_POP_ID + ' .ht-pop-foot{margin-top:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1,rgba(125,125,135,.16))}',
    '#' + NAV_POP_ID + ' .ht-pop-settings{display:flex;align-items:center;justify-content:space-between;width:100%;appearance:none;border:0;background:rgba(125,125,135,.09);color:inherit;padding:8px 10px;border-radius:10px;font-size:12px;font-weight:500;cursor:pointer}',
    '#' + NAV_POP_ID + ' .ht-pop-settings:hover{background:rgba(125,125,135,.16)}',
  ].join('\n');

  let running = false;
  let studioRef = null;
  let unsubBus = null;
  let unsubHostTheme = null;
  let bodyObs = null;
  let domObs = null;
  let mediaQuery = null;
  let mediaListener = null;
  let outsideClickHandler = null;
  let hiddenNav = loadHiddenNav();
  let externalTakeover = loadTakeoverPref();
  let externalPausedByUs = false;
  let externalSpringJadePausedByUs = false;
  let lastAppliedFamily = '';

  function loadHiddenNav() {
    try {
      const raw = window.localStorage.getItem(HIDDEN_NAV_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return new Set(parsed.map(String));
      }
    } catch {}
    return new Set();
  }

  function saveHiddenNav() {
    try { window.localStorage.setItem(HIDDEN_NAV_KEY, JSON.stringify([...hiddenNav])); } catch {}
  }

  function loadTakeoverPref() {
    try {
      return window.localStorage.getItem(TAKEOVER_KEY) === '1';
    } catch {
      return false;
    }
  }

  function saveTakeoverPref(val) {
    externalTakeover = Boolean(val);
    try {
      if (externalTakeover) window.localStorage.setItem(TAKEOVER_KEY, '1');
      else window.localStorage.removeItem(TAKEOVER_KEY);
    } catch {}
  }

  function ensureStyle(id, cssText) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      el.setAttribute('data-hs-theme-style', '1');
      (document.head || document.documentElement).appendChild(el);
    }
    if (el.textContent !== cssText) el.textContent = cssText;
    return el;
  }

  function removeStyle(id) {
    const el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function isHostDark() {
    if (studioRef && typeof studioRef.isHostDark === 'function') {
      return Boolean(studioRef.isHostDark());
    }
    const b = document.body;
    const html = document.documentElement;
    if (b && b.hasAttribute('data-ds-dark-theme') && b.getAttribute('data-ds-dark-theme') !== 'false') {
      return true;
    }
    if (b && b.hasAttribute('data-ds-dark-theme') === false) {
      // DSH 浅色模式移除 data-ds-dark-theme，再核对 html 兜底
      if (html && (html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark')) return true;
      return false;
    }
    return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  /* ── 独立版 dsh-harness-os 共存检测、软避让与一键接管 ── */
  function findExternalDshHarnessOsStyle() {
    return document.querySelector('style[data-plugin="dsh-harness-os"]');
  }

  function isExternalDshHarnessOsPresent() {
    const st = findExternalDshHarnessOsStyle();
    const chrome = document.getElementById('hos-chrome');
    const bodyHasHos = Boolean(document.body && document.body.hasAttribute('data-hos'));
    return Boolean(st || chrome || bodyHasHos);
  }

  function isExternalDshHarnessOsActive() {
    if (!isExternalDshHarnessOsPresent()) return false;
    if (externalPausedByUs) return false;
    const st = findExternalDshHarnessOsStyle();
    const bodyHasHos = Boolean(document.body && document.body.hasAttribute('data-hos'));
    return bodyHasHos && (!st || !st.disabled);
  }

  function pauseExternalDshHarnessOs() {
    const st = findExternalDshHarnessOsStyle();
    if (st) st.disabled = true;
    const chrome = document.getElementById('hos-chrome');
    if (chrome) {
      chrome.setAttribute('data-hs-hidden-external', '1');
      chrome.hidden = true;
    }
    if (document.body && document.body.hasAttribute('data-hos')) {
      document.body.setAttribute('data-hs-saved-hos', '1');
      document.body.removeAttribute('data-hos');
    }
    externalPausedByUs = true;
  }

  function restoreExternalDshHarnessOs() {
    if (!externalPausedByUs) return;
    const st = findExternalDshHarnessOsStyle();
    if (st) st.disabled = false;
    const chrome = document.getElementById('hos-chrome');
    if (chrome && chrome.getAttribute('data-hs-hidden-external') === '1') {
      chrome.removeAttribute('data-hs-hidden-external');
      chrome.hidden = false;
    }
    if (document.body && document.body.getAttribute('data-hs-saved-hos') === '1') {
      document.body.removeAttribute('data-hs-saved-hos');
      document.body.setAttribute('data-hos', '');
    }
    externalPausedByUs = false;
  }

  /* ── 独立版 @local/spring-jade 共存隔离（启用 Studio 皮肤时自动暂停，避免 New Session 等节点串色） ── */
  function findExternalSpringJadeStyles() {
    const out = [];
    const styles = document.querySelectorAll('style');
    for (const st of styles) {
      if (st.getAttribute('data-hs-theme-style') === '1') continue;
      if (st.getAttribute('data-hs-paused-jade') === '1') {
        out.push(st);
        continue;
      }
      const txt = st.textContent || '';
      if (txt.includes('body[data-jade-palette]')) {
        out.push(st);
      }
    }
    return out;
  }

  function pauseExternalSpringJade() {
    let touched = false;
    for (const st of findExternalSpringJadeStyles()) {
      if (!st.disabled) {
        st.disabled = true;
        st.setAttribute('data-hs-paused-jade', '1');
        touched = true;
      }
    }
    if (document.body && document.body.hasAttribute('data-jade-palette')) {
      const val = document.body.getAttribute('data-jade-palette') || 'spring';
      if (!document.body.hasAttribute('data-hs-saved-jade-palette')) {
        document.body.setAttribute('data-hs-saved-jade-palette', val);
      }
      document.body.removeAttribute('data-jade-palette');
      touched = true;
    }
    if (touched) externalSpringJadePausedByUs = true;
  }

  function restoreExternalSpringJade() {
    if (!externalSpringJadePausedByUs) return;
    for (const st of document.querySelectorAll('style[data-hs-paused-jade="1"]')) {
      st.disabled = false;
      st.removeAttribute('data-hs-paused-jade');
    }
    if (document.body && document.body.hasAttribute('data-hs-saved-jade-palette')) {
      const val = document.body.getAttribute('data-hs-saved-jade-palette') || 'spring';
      document.body.removeAttribute('data-hs-saved-jade-palette');
      document.body.setAttribute('data-jade-palette', val);
    }
    externalSpringJadePausedByUs = false;
  }

  function getExternalSkinStatus() {
    const detected = isExternalDshHarnessOsPresent();
    return {
      detected,
      plugin: detected ? 'dsh-harness-os' : '',
      active: isExternalDshHarnessOsActive(),
      mode: !detected ? 'none' : (externalTakeover ? 'takeover' : 'yield'),
    };
  }

  /* ── 档案机框 DOM 管理（置于 body 最前，遵循 macOS Electron 拖动区铁律） ── */
  function ensureArchiveChrome(visible) {
    let chrome = document.getElementById(CHROME_ID);
    if (!visible) {
      if (chrome && chrome.parentNode) chrome.parentNode.removeChild(chrome);
      return;
    }
    if (chrome) return;
    chrome = document.createElement('div');
    chrome.id = CHROME_ID;
    chrome.setAttribute('aria-hidden', 'true');
    const line = document.createElement('div');
    line.className = 'hs-arch-line';
    chrome.appendChild(line);
    for (const pos of ['tl', 'tr', 'bl', 'br']) {
      const corner = document.createElement('i');
      corner.className = 'hs-arch-c ' + pos;
      chrome.appendChild(corner);
    }
    if (document.body) {
      if (document.body.firstChild) document.body.insertBefore(chrome, document.body.firstChild);
      else document.body.appendChild(chrome);
    }
  }

  function clearInlineAccentVars() {
    const body = document.body;
    if (!body) return;
    for (const k of ARCHIVE_INLINE_VARS) body.style.removeProperty(k);
    for (const k of MOCHI_INLINE_VARS) body.style.removeProperty(k);
  }

  function clearHostThemeDom() {
    removeStyle(STYLE_ID);
    ensureArchiveChrome(false);
    clearInlineAccentVars();
    const attrs = [
      'data-hs-theme',
      'data-harness-theme',
      'data-theme-family',
      'data-theme-variant',
      'data-theme-mode',
      'data-theme-frost',
      'data-palette',
      'data-hs-chassis',
      'data-hs-motion',
    ];
    for (const el of [document.documentElement, document.body]) {
      if (!el) continue;
      for (const a of attrs) el.removeAttribute(a);
    }
    lastAppliedFamily = '';
  }

  function getThemeCssForFamily(family) {
    if (!studioRef || typeof studioRef.getBundledThemeCss !== 'function') return '';
    if (family === 'archive') return studioRef.getBundledThemeCss('dsh-archive.css') || '';
    if (family === 'mochi') return studioRef.getBundledThemeCss('dsh-mochi.css') || '';
    return studioRef.getBundledThemeCss('dsh-suite.css') || '';
  }

  /* ── DSH 侧栏导航显隐管理 ── */
  function collectSidebarNavItems() {
    const sidebar = document.querySelector('[data-slot="sidebar"]');
    if (!sidebar) return [];
    const out = [];
    const seen = new Set();
    const candidates = sidebar.querySelectorAll('[data-slot="sidebar.panellist"] button, [data-hs-rail-btn], button[data-panel-id]');
    for (const el of candidates) {
      const label = (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim().replace(/\s+/g, ' ');
      if (!label || label.length > 28) continue;
      const key = el.getAttribute('data-hs-rail-btn') || el.getAttribute('data-panel-id') || ('dsh:' + label);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ el, key, label });
    }
    return out;
  }

  function applyHiddenNav() {
    ensureStyle(NAV_HIDE_STYLE_ID, '[data-ht-nav-hidden="1"]{display:none !important;}');
    for (const item of collectSidebarNavItems()) {
      const hide = hiddenNav.has(item.key) || hiddenNav.has('text:' + item.label);
      if (hide) item.el.setAttribute('data-ht-nav-hidden', '1');
      else item.el.removeAttribute('data-ht-nav-hidden');
    }
  }

  function restoreHiddenNav() {
    document.querySelectorAll('[data-ht-nav-hidden]').forEach((el) => el.removeAttribute('data-ht-nav-hidden'));
  }

  /* ── 核心宿主应用函数 ── */
  function applyHostState() {
    if (!running) return;
    const Bus = window.HarnessThemeBus;
    const T = window.HarnessThemes;
    if (!Bus || !T) return;

    const hostDark = isHostDark();
    Bus.setHostDarkHint(hostDark);

    const eff = Bus.getEffective('host');
    const html = document.documentElement;
    const body = document.body;
    if (!body) return;

    if (!eff.active) {
      clearHostThemeDom();
      restoreExternalDshHarnessOs();
      restoreExternalSpringJade();
      applyHiddenNav();
      return;
    }

    // 检测到独立版 dsh-harness-os 且用户未授权接管时，软避让宿主层（不覆写宿主 DOM，但所有 Shadow DOM 弹窗继续同步）
    if (isExternalDshHarnessOsPresent() && !externalTakeover) {
      clearHostThemeDom();
      restoreExternalSpringJade();
      applyHiddenNav();
      return;
    }

    if (isExternalDshHarnessOsPresent() && externalTakeover) {
      pauseExternalDshHarnessOs();
    }

    // 若同时安装了独立春带彩插件 @local/spring-jade，启用 Studio 宿主皮肤时自动暂停其样式与标记，防止串色
    pauseExternalSpringJade();

    const family = eff.family || 'suite';
    const cssText = getThemeCssForFamily(family);
    ensureStyle(STYLE_ID, cssText);

    for (const el of [html, body]) {
      if (!el) continue;
      el.setAttribute('data-hs-theme', '1');
      el.setAttribute('data-harness-theme', '1');
      el.setAttribute('data-theme-family', family);
      el.setAttribute('data-theme-variant', eff.variant || 'spring');
      el.setAttribute('data-theme-mode', eff.mode || 'light');
      el.setAttribute('data-palette', eff.legacyPalette || (eff.mode === 'dark' ? 'night' : 'her'));
      if (family === 'mochi') {
        el.setAttribute('data-theme-frost', (eff.options && eff.options.frost) || 'medium');
      } else {
        el.removeAttribute('data-theme-frost');
      }
      if (eff.options && eff.options.reduceMotion) {
        el.setAttribute('data-hs-motion', 'low');
      } else {
        el.removeAttribute('data-hs-motion');
      }
      if (family === 'archive' && eff.options && eff.options.chassis) {
        el.setAttribute('data-hs-chassis', '1');
      } else {
        el.removeAttribute('data-hs-chassis');
      }
    }

    // 档案机框（可选）
    ensureArchiveChrome(family === 'archive' && Boolean(eff.options && eff.options.chassis));

    // 动态自定义强调色派生
    clearInlineAccentVars();
    const isDark = eff.mode === 'dark';
    if (family === 'archive' && eff.accent) {
      const derived = T.deriveAccentPalette('archive', eff.accent);
      if (derived) {
        body.style.setProperty('--hos-accent', isDark ? derived.darkAccent : derived.lightAccent);
        body.style.setProperty('--hos-accent-ink', isDark ? derived.darkAccentInk : derived.lightAccentInk);
      }
    } else if (family === 'mochi' && eff.accent) {
      const derived = T.deriveAccentPalette('mochi', eff.accent);
      if (derived) {
        body.style.setProperty('--mochi-accent', isDark ? derived.darkAccent : derived.lightAccent);
        body.style.setProperty('--mochi-accent-2', isDark ? derived.darkAccent2 : derived.lightAccent2);
        body.style.setProperty('--mochi-accent-ink', isDark ? derived.darkAccentInk : derived.lightAccentInk);
        body.style.setProperty('--mochi-send-ink', isDark ? derived.darkSendInk : derived.lightSendInk);
        body.style.setProperty('--mochi-accent-rgb', isDark ? derived.darkRgb : derived.rgb);
      }
    }

    lastAppliedFamily = family;
    applyHiddenNav();
  }

  /* ── 快捷切肤浮层（纯 DOM，零 innerHTML） ── */
  function closeQuickSwitcher() {
    const pop = document.getElementById(NAV_POP_ID);
    if (pop && pop.parentNode) pop.parentNode.removeChild(pop);
    if (outsideClickHandler) {
      document.removeEventListener('pointerdown', outsideClickHandler, true);
      outsideClickHandler = null;
    }
  }

  function openQuickSwitcher(anchorEl) {
    const Bus = window.HarnessThemeBus;
    if (!Bus) return;
    ensureStyle(UI_STYLE_ID, QUICK_POP_CSS);
    if (document.getElementById(NAV_POP_ID)) {
      closeQuickSwitcher();
      return;
    }

    const eff = Bus.getEffective('host');
    const ext = getExternalSkinStatus();
    const pop = document.createElement('div');
    pop.id = NAV_POP_ID;

    if (ext.detected) {
      const banner = document.createElement('div');
      banner.className = 'ht-pop-banner';
      const txt = document.createElement('div');
      txt.textContent = ext.mode === 'takeover'
        ? '已接管独立版 dsh-harness-os 外观，随时可切回让独立版接管。'
        : '检测到独立版 dsh-harness-os 正在运行，已自动避让宿主皮肤（6 模块弹窗仍正常联动）。';
      banner.appendChild(txt);
      const acts = document.createElement('div');
      acts.className = 'ht-pop-banner-acts';
      const toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = ext.mode === 'takeover' ? 'ht-pop-btn ghost' : 'ht-pop-btn';
      toggleBtn.textContent = ext.mode === 'takeover' ? '释放给独立版' : '由 Studio 接管';
      toggleBtn.addEventListener('click', () => {
        if (ext.mode === 'takeover') releaseExternalSkin();
        else takeOverExternalSkin();
        closeQuickSwitcher();
      });
      acts.appendChild(toggleBtn);
      banner.appendChild(acts);
      pop.appendChild(banner);
    }

    const themeSec = document.createElement('div');
    themeSec.className = 'ht-pop-sec';
    const row = document.createElement('div');
    row.className = 'ht-pop-row';
    const title = document.createElement('span');
    title.className = 'ht-pop-title';
    title.textContent = '外观风格';
    const nativeBtn = document.createElement('button');
    nativeBtn.type = 'button';
    nativeBtn.className = 'ht-pop-reset';
    nativeBtn.textContent = !eff.active ? '当前原版' : '恢复原版';
    nativeBtn.addEventListener('click', () => {
      Bus.disableHost();
      closeQuickSwitcher();
    });
    row.appendChild(title);
    row.appendChild(nativeBtn);
    themeSec.appendChild(row);

    const seg = document.createElement('div');
    seg.className = 'ht-pop-seg';
    const quickThemes = [
      { family: 'suite', variant: 'her', label: '素白' },
      { family: 'suite', variant: 'spring', label: '春带彩' },
      { family: 'suite', variant: 'night', label: '暗夜' },
      { family: 'archive', variant: 'default', label: '档案' },
      { family: 'mochi', variant: 'peach', label: '麻薯' },
    ];
    for (const qt of quickThemes) {
      const tb = document.createElement('button');
      tb.type = 'button';
      tb.textContent = qt.label;
      const isCur = eff.active && (
        qt.family === 'suite'
          ? (eff.family === 'suite' && eff.variant === qt.variant)
          : eff.family === qt.family
      );
      tb.setAttribute('aria-pressed', String(isCur));
      tb.addEventListener('click', () => {
        if (isExternalDshHarnessOsPresent() && !externalTakeover) {
          saveTakeoverPref(true);
        }
        Bus.setGlobal({ enabled: true, family: qt.family, variant: qt.variant });
        seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === tb)));
        nativeBtn.textContent = '恢复原版';
      });
      seg.appendChild(tb);
    }
    themeSec.appendChild(seg);
    pop.appendChild(themeSec);

    const foot = document.createElement('div');
    foot.className = 'ht-pop-foot';
    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'ht-pop-settings';
    const sLbl = document.createElement('span');
    sLbl.textContent = 'Harness Studio 外观设置';
    const sArr = document.createElement('span');
    sArr.textContent = '→';
    settingsBtn.appendChild(sLbl);
    settingsBtn.appendChild(sArr);
    settingsBtn.addEventListener('click', () => {
      closeQuickSwitcher();
      if (studioRef && typeof studioRef.openStudioSettings === 'function') {
        studioRef.openStudioSettings('appearance');
      } else if (window.__harnessStudio && typeof window.__harnessStudio.open === 'function') {
        window.__harnessStudio.open('appearance');
      }
    });
    foot.appendChild(settingsBtn);
    pop.appendChild(foot);

    document.body.appendChild(pop);
    const rect = anchorEl && typeof anchorEl.getBoundingClientRect === 'function'
      ? anchorEl.getBoundingClientRect()
      : { left: window.innerWidth - 300, top: 44, bottom: 44 };
    const pr = pop.getBoundingClientRect();
    pop.style.left = Math.min(Math.max(12, rect.left), window.innerWidth - pr.width - 12) + 'px';
    const top = Math.min(window.innerHeight - pr.height - 12, (rect.bottom || rect.top + 30) + 8);
    pop.style.top = Math.max(12, top) + 'px';

    outsideClickHandler = (ev) => {
      if (pop.contains(ev.target)) return;
      if (anchorEl && anchorEl.contains && anchorEl.contains(ev.target)) return;
      closeQuickSwitcher();
    };
    document.addEventListener('pointerdown', outsideClickHandler, true);
  }

  function takeOverExternalSkin() {
    saveTakeoverPref(true);
    applyHostState();
    return getExternalSkinStatus();
  }

  function releaseExternalSkin() {
    saveTakeoverPref(false);
    clearHostThemeDom();
    restoreExternalDshHarnessOs();
    return getExternalSkinStatus();
  }

  function persistThemeToHost(actionPayload) {
    if (!studioRef || typeof studioRef.studioRpc !== 'function') return;
    studioRef.studioRpc('themeUpdate', actionPayload).then((res) => {
      if (res && res.ok && res.theme && window.HarnessThemeBus) {
        window.HarnessThemeBus.ingestState(res.theme, { reason: 'host-rpc' });
      }
    }).catch(() => {});
  }

  function getCompatSettings() {
    const Bus = window.HarnessThemeBus;
    const st = Bus ? Bus.getState() : { global: { enabled: false, family: 'suite', variant: 'spring', appearance: 'auto', accent: '', options: {} }, overrides: {} };
    const g = st.global || {};
    return {
      enabled: Boolean(g.enabled),
      palette: g.family === 'suite' ? g.variant : (g.appearance === 'dark' ? 'night' : g.appearance === 'light' ? 'her' : 'auto'),
      family: g.family || 'suite',
      variant: g.variant || 'spring',
      appearance: g.appearance || 'auto',
      accent: g.accent || '',
      options: { ...(g.options || {}) },
      overrides: { ...(st.overrides || {}) },
      showSidebarPill: Boolean(g.options && g.options.showSidebarPill),
      externalSkin: getExternalSkinStatus(),
    };
  }

  function exportGlobalApi() {
    const Bus = window.HarnessThemeBus;
    window.__harnessTheme = {
      codeHash: 'dsh-v1',
      getState: () => (Bus ? Bus.getState() : null),
      getSettings: getCompatSettings,
      ingestState: (nextState) => Bus && Bus.ingestState(nextState, { reason: 'host-sync', force: true }),
      refreshConfig: (nextState) => Bus && Bus.ingestState(nextState, { reason: 'host-sync', force: true }),
      setGlobalTheme: (patch, opts) => {
        if (!Bus) return;
        // 用户在 Studio 主动开启或切换皮肤时，若存在独立版 dsh-harness-os 则自动接管避免无效点击
        if (patch && patch.enabled !== false && isExternalDshHarnessOsPresent() && !externalTakeover) {
          saveTakeoverPref(true);
        }
        return Bus.setGlobal(patch, opts);
      },
      disableHostTheme: () => {
        if (!Bus) return;
        return Bus.disableHost();
      },
      setModuleOverride: (moduleId, sel) => Bus && Bus.setModuleOverride(moduleId, sel),
      clearAllOverrides: () => {
        if (!Bus) return;
        const g = Bus.getState().global;
        return Bus.setGlobal(
          { family: g.family, variant: g.variant, appearance: g.appearance, enabled: g.enabled },
          { clearOverrides: true },
        );
      },
      updateSettings: (patch) => {
        if (!Bus || !patch || typeof patch !== 'object') return;
        if (patch.enabled === false && !patch.family && !patch.palette && !patch.variant) {
          Bus.disableHost();
          return;
        }
        if (isExternalDshHarnessOsPresent() && !externalTakeover) {
          saveTakeoverPref(true);
        }
        Bus.setGlobal(patch, {
          clearOverrides: Boolean(patch.family || patch.variant || patch.appearance || patch.palette),
        });
      },
      setPalette: (m) => {
        if (!Bus) return;
        if (isExternalDshHarnessOsPresent() && !externalTakeover) saveTakeoverPref(true);
        return Bus.setGlobal({ enabled: true, family: 'suite', variant: m });
      },
      getSidebarItems: () => collectSidebarNavItems().map((it) => ({
        key: it.key,
        label: it.label,
        visible: !(hiddenNav.has(it.key) || hiddenNav.has('text:' + it.label)),
      })),
      setSidebarItemVisible: (key, visible) => {
        if (!key) return;
        if (visible) hiddenNav.delete(key);
        else hiddenNav.add(key);
        saveHiddenNav();
        applyHiddenNav();
      },
      resetSidebarItems: () => {
        hiddenNav.clear();
        saveHiddenNav();
        applyHiddenNav();
      },
      getExternalSkinStatus,
      takeOverExternalSkin,
      releaseExternalSkin,
      openQuickSwitcher,
      closeQuickSwitcher,
      stop,
    };
  }

  function startObservers() {
    if (studioRef && typeof studioRef.subscribeHostTheme === 'function') {
      unsubHostTheme = studioRef.subscribeHostTheme(() => {
        if (running) applyHostState();
      });
    }

    // 始终监听 body 属性变化（含外部 spring-jade 重新写回 data-jade-palette 或 dsh-harness-os 写入 data-hos）
    if (document.body) {
      bodyObs = new MutationObserver((records) => {
        if (!running) return;
        const hitJade = records.some((r) => r.attributeName === 'data-jade-palette');
        if (hitJade) {
          if (lastAppliedFamily && document.body.hasAttribute('data-jade-palette')) {
            pauseExternalSpringJade();
          }
          return;
        }
        if (!unsubHostTheme) applyHostState();
      });
      bodyObs.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-ds-dark-theme', 'data-hos', 'data-jade-palette', 'class'],
      });
    }

    // 观察独立版 dsh-harness-os 延迟注入或侧栏重载
    if (document.body) {
      domObs = new MutationObserver(() => {
        if (!running) return;
        applyHiddenNav();
        if (externalTakeover && isExternalDshHarnessOsActive()) {
          pauseExternalDshHarnessOs();
        }
        if (lastAppliedFamily && document.body && document.body.hasAttribute('data-jade-palette')) {
          pauseExternalSpringJade();
        }
      });
      domObs.observe(document.body, { childList: true, subtree: false });
    }

    if (window.matchMedia) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaListener = () => {
        if (running) applyHostState();
      };
      if (mediaQuery.addEventListener) mediaQuery.addEventListener('change', mediaListener);
    }
  }

  async function start(ctx) {
    if (running) {
      applyHostState();
      return;
    }
    running = true;
    studioRef = (ctx && ctx.studio) || window.__DSH_HARNESS_STUDIO__ || null;

    const Bus = window.HarnessThemeBus;
    if (Bus) {
      if (ctx && ctx.themeState && ctx.themeState.global) {
        Bus.ingestState(ctx.themeState, { reason: 'boot', force: true });
      }
      unsubBus = Bus.subscribe(() => {
        if (running) applyHostState();
      });
    }

    exportGlobalApi();
    startObservers();
    applyHostState();

    // 后台与 ~/.harness-studio/theme.json 对齐最新状态
    if (studioRef && typeof studioRef.studioRpc === 'function') {
      studioRef.studioRpc('themeGet').then((res) => {
        if (running && res && res.ok && res.theme && window.HarnessThemeBus) {
          window.HarnessThemeBus.ingestState(res.theme, { reason: 'host-boot', force: true });
        }
      }).catch(() => {});
    }
  }

  function stop() {
    if (!running) return;
    running = false;
    closeQuickSwitcher();
    if (unsubBus) { try { unsubBus(); } catch {} unsubBus = null; }
    if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
    if (bodyObs) { bodyObs.disconnect(); bodyObs = null; }
    if (domObs) { domObs.disconnect(); domObs = null; }
    if (mediaQuery && mediaListener && mediaQuery.removeEventListener) {
      try { mediaQuery.removeEventListener('change', mediaListener); } catch {}
    }
    mediaQuery = null;
    mediaListener = null;
    clearHostThemeDom();
    removeStyle(UI_STYLE_ID);
    removeStyle(NAV_HIDE_STYLE_ID);
    restoreHiddenNav();
    restoreExternalDshHarnessOs();
    restoreExternalSpringJade();
  }

  const adapter = {
    id: MODULE_ID,
    mountType: 'theme',
    start,
    stop,
    open: (opts) => openQuickSwitcher(opts && opts.anchorEl),
    close: closeQuickSwitcher,
    toggle: (opts) => openQuickSwitcher(opts && opts.anchorEl),
    isOpen: () => Boolean(document.getElementById(NAV_POP_ID)),
    onThemeChange: () => {
      if (running) applyHostState();
    },
  };

  if (window.__DSH_HARNESS_STUDIO__ && typeof window.__DSH_HARNESS_STUDIO__.registerModule === 'function') {
    window.__DSH_HARNESS_STUDIO__.registerModule(MODULE_ID, adapter);
  }
})();
