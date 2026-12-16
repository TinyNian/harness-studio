/* Harness Studio for DeepSeek Harness — 统一前端运行时桥接层 (window.__DSH_HARNESS_STUDIO__)
   负责：
   - Host RPC（总控 + 7 模块代理）与 SSE 实时事件流
   - 原版 shared/design/*、shared/themes/* 与模块 ui/core.{css,js} 静态资产加载与缓存
   - DSH 原生能力桥接（openSession / startSession / isHostDark / isDark / 顶栏挂件槽）
   - 模块注册表与按 enabledModules 的热启停协调 */
(function (root) {
  'use strict';

  const PLUGIN_ID = 'dsh-harness-studio';
  const BASE_PATH = `/plugins/${PLUGIN_ID}`;
  const RPC_URL = `${BASE_PATH}/rpc`;
  const ASSETS_BASE = `${BASE_PATH}/assets`;
  const EVENTS_URL = `${BASE_PATH}/events`;

  const LONG_ACTION_TIMEOUTS = {
    role_avatar_gen: 150000,
    avatar_generate_draft: 150000,
    discovery_synthesize: 120000,
    repo_create: 120000,
    sessions_batch_auto_rename: 115000,
    harvest: 65000,
    xray_scan: 65000,
    insights_get: 65000,
    discovery_scan: 65000,
    runUpdate: 90000,
    perform_update: 90000,
  };

  const textCache = new Map();
  const textInflight = new Map();
  const executedScripts = new Set();
  const modulesRegistry = new Map(); // id -> adapter
  const runningModules = new Set();  // currently started module ids
  const moduleCounts = new Map();    // id -> latest counts payload
  const themeListeners = new Set();
  const eventListeners = new Map();  // eventName -> Set<fn>
  const sseListeners = new Set();    // fn({ type, ...data })

  let dshCtx = null;
  let dshReact = null;
  let studioState = {
    catalog: null,
    config: null,
    doctor: null,
    runtime: {},
    localVersion: null,
    theme: null,
  };
  let sharedCssCache = null;
  let sharedBundlePromise = null;
  let hostThemeObserver = null;
  let htmlThemeObserver = null;
  let mediaQuery = null;
  let mediaHandler = null;
  let unsubBus = null;
  let eventSource = null;
  let sseReconnectTimer = null;
  let sseStopped = false;
  let topbarSlotEl = null;
  let topbarStyleEl = null;
  let lastHostDark = null;

  function emitLocal(eventName, detail) {
    const set = eventListeners.get(eventName);
    if (!set) return;
    for (const fn of Array.from(set)) {
      try { fn(detail); } catch (err) { console.warn('[dsh-harness-studio] listener error:', eventName, err); }
    }
  }

  function on(eventName, fn) {
    if (typeof fn !== 'function') return () => {};
    if (!eventListeners.has(eventName)) eventListeners.set(eventName, new Set());
    eventListeners.get(eventName).add(fn);
    return () => { eventListeners.get(eventName)?.delete(fn); };
  }

  function subscribeEvents(cb) {
    if (typeof cb !== 'function') return () => {};
    sseListeners.add(cb);
    return () => { sseListeners.delete(cb); };
  }

  function emitSseEvent(type, data) {
    const evt = Object.assign({ type }, data && typeof data === 'object' ? data : { data });
    for (const fn of Array.from(sseListeners)) {
      try { fn(evt); } catch (err) { console.warn('[dsh-harness-studio] sse listener error:', type, err); }
    }
  }

  function normalizeAssetPath(relPath) {
    let clean = String(relPath || '').trim().replace(/^\/+/, '');
    // 兼容原版路径如 modules/<id>/plugin/ui/core.css -> modules/<id>/ui/core.css
    clean = clean.replace(/^modules\/([^/]+)\/plugin\/(ui|assets|src)\//, 'modules/$1/$2/');
    return clean;
  }

  function assetUrl(relPath) {
    const clean = normalizeAssetPath(relPath);
    if (!clean) return ASSETS_BASE;
    return `${ASSETS_BASE}/${clean}`;
  }

  async function postJson(url, body, timeoutMs = 45000) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body || {}),
        signal: ctrl ? ctrl.signal : undefined,
      });
      const text = await res.text();
      let parsed = null;
      try { parsed = text ? JSON.parse(text) : null; } catch {}
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          offline: res.status === 502 || res.status === 503 || res.status === 504,
          error: (parsed && parsed.error) || `HTTP ${res.status}`,
        };
      }
      if (parsed && typeof parsed === 'object') {
        if (parsed.ok === undefined) return { ok: true, ...parsed };
        return parsed;
      }
      return { ok: false, error: '服务端返回了非 JSON 响应' };
    } catch (err) {
      const aborted = err && (err.name === 'AbortError' || /abort/i.test(String(err.message || '')));
      return {
        ok: false,
        offline: !aborted,
        error: aborted ? '请求超时' : `网络请求失败：${err?.message || err}`,
      };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function studioRpc(action, payload = {}, opts = {}) {
    const timeoutMs = Number(opts.timeoutMs) || LONG_ACTION_TIMEOUTS[action] || 45000;
    return postJson(RPC_URL, { action, payload }, timeoutMs);
  }

  async function moduleRpc(moduleId, action, payload = {}, opts = {}) {
    const id = String(moduleId || '').trim();
    if (!id) return { ok: false, error: '缺少 moduleId' };
    const timeoutMs = Number(opts.timeoutMs) || LONG_ACTION_TIMEOUTS[action] || 45000;
    const url = `${BASE_PATH}/module/${encodeURIComponent(id)}/rpc`;
    return postJson(url, { action, payload }, timeoutMs);
  }

  async function fetchText(relPath, opts = {}) {
    const clean = normalizeAssetPath(relPath);
    if (!clean) return '';
    if (!opts.noCache && textCache.has(clean)) {
      return textCache.get(clean);
    }
    if (!opts.noCache && textInflight.has(clean)) {
      return textInflight.get(clean);
    }
    const p = (async () => {
      const res = await fetch(assetUrl(clean), {
        method: 'GET',
        credentials: 'same-origin',
        cache: opts.noCache ? 'no-store' : 'default',
      });
      if (!res.ok) {
        throw new Error(`加载资源失败 (${res.status}): ${clean}`);
      }
      const txt = await res.text();
      textCache.set(clean, txt);
      return txt;
    })().finally(() => {
      textInflight.delete(clean);
    });
    textInflight.set(clean, p);
    return p;
  }

  function getSharedCss() {
    if (sharedCssCache) return sharedCssCache;
    const bundled = root.__DSH_HARNESS_STUDIO_SHARED_CSS__;
    if (bundled && typeof bundled === 'object') {
      const designCss = String(bundled.designCss || '');
      const themeCss = String(bundled.themeCss || '');
      sharedCssCache = {
        designCss,
        themeCss,
        fullCss: [designCss, themeCss].filter(Boolean).join('\n\n'),
      };
      return sharedCssCache;
    }
    return { designCss: '', themeCss: '', fullCss: '' };
  }

  async function ensureSharedBundleFromHost() {
    if (sharedBundlePromise) return sharedBundlePromise;
    sharedBundlePromise = (async () => {
      try {
        const res = await fetch(`${ASSETS_BASE}/bundle/shared-ui.json`, {
          method: 'GET',
          credentials: 'same-origin',
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (!data || !data.ok) return null;
        const designCss = Array.isArray(data.designCssParts) ? data.designCssParts.join('\n\n') : '';
        const themeCss = Array.isArray(data.themeCssParts) ? data.themeCssParts.join('\n\n') : '';
        sharedCssCache = {
          designCss,
          themeCss,
          fullCss: [designCss, themeCss].filter(Boolean).join('\n\n'),
        };
        if (Array.isArray(data.jsParts) && !root.HarnessThemeBus) {
          for (let i = 0; i < data.jsParts.length; i++) {
            const key = `shared-bundle-js-${i}`;
            if (!executedScripts.has(key)) {
              evalGlobalScript(data.jsParts[i], key);
            }
          }
        }
        if (data.initialThemeState && root.HarnessThemeBus) {
          root.HarnessThemeBus.ingestState(data.initialThemeState, { reason: 'shared-bundle' });
        }
        return data;
      } catch (err) {
        console.warn('[dsh-harness-studio] 拉取 shared-ui.json 失败:', err);
        return null;
      }
    })();
    return sharedBundlePromise;
  }

  async function loadSharedCss() {
    const cur = getSharedCss();
    if (cur.designCss && cur.themeCss) return cur;
    await ensureSharedBundleFromHost();
    return getSharedCss();
  }

  async function loadSharedJs() {
    if (root.HIcons && root.HarnessUI && root.HarnessThemes && root.HarnessLayout && root.HarnessThemeBus) {
      return true;
    }
    await ensureSharedBundleFromHost();
    return Boolean(root.HarnessThemes && root.HarnessLayout && root.HarnessThemeBus);
  }

  function buildShadowCss(moduleCoreCss, extraCss) {
    const { designCss, themeCss } = getSharedCss();
    // 严格保持原版 cdp.cjs 级联顺序：shared/design -> module core.css -> shared/themes -> extraCss
    return [designCss, String(moduleCoreCss || ''), themeCss, String(extraCss || '')]
      .filter((part) => part && part.trim().length > 0)
      .join('\n\n');
  }

  function getBundledThemeCss(filename) {
    const map = root.__DSH_HARNESS_STUDIO_BUNDLED_THEMES__;
    if (!map || typeof map !== 'object') return '';
    return String(map[String(filename || '')] || '');
  }

  function evalGlobalScript(code, cacheKey) {
    const key = String(cacheKey || '');
    if (key && executedScripts.has(key)) return true;
    if (!code || !String(code).trim()) return false;
    try {
      const fn = new Function(String(code) + (key ? `\n//# sourceURL=dsh-harness-studio/${key}` : ''));
      fn.call(root);
      if (key) executedScripts.add(key);
      return true;
    } catch (err) {
      console.error(`[dsh-harness-studio] 执行脚本失败 (${key}):`, err);
      throw err;
    }
  }

  async function loadModuleAssets(moduleId, opts = {}) {
    const id = String(moduleId || '').trim();
    await loadSharedJs();
    await loadSharedCss();
    const cssPath = opts.cssPath || `modules/${id}/ui/core.css`;
    const jsPath = opts.jsPath || `modules/${id}/ui/core.js`;
    const [rawCss, rawJs] = await Promise.all([
      cssPath ? fetchText(cssPath).catch(() => '') : Promise.resolve(''),
      jsPath ? fetchText(jsPath).catch(() => '') : Promise.resolve(''),
    ]);
    let coreJsLoaded = false;
    if (rawJs) {
      coreJsLoaded = evalGlobalScript(rawJs, normalizeAssetPath(jsPath));
    }
    return {
      rawCss,
      css: buildShadowCss(rawCss, opts.extraCss || ''),
      coreJsLoaded,
    };
  }

  /* ───────── 暗色模式与宿主主题同步 ───────── */
  function isHostDark() {
    const doc = root.document;
    const body = doc && doc.body;
    const html = doc && doc.documentElement;
    if (body) {
      if (body.hasAttribute('data-ds-dark-theme')) return true;
      if (body.classList.contains('dark') || body.classList.contains('dark-theme') || body.classList.contains('theme-dark')) {
        return true;
      }
      if (body.getAttribute('data-theme') === 'dark') return true;
    }
    if (html) {
      if (html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark') return true;
    }
    // DSH 宿主就绪时，浅色模式会移除 body[data-ds-dark-theme]
    if (doc && doc.querySelector('[data-slot="root"]')) {
      return false;
    }
    if (html && (html.classList.contains('light') || html.getAttribute('data-theme') === 'light')) {
      return false;
    }
    return Boolean(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function isDark() {
    const body = root.document && root.document.body;
    const html = root.document && root.document.documentElement;
    if (body) {
      const tm = body.getAttribute('data-theme-mode') || (html && html.getAttribute('data-theme-mode'));
      if (tm === 'dark') return true;
      if (tm === 'light') return false;
      const sub = body.getAttribute('data-mochi-theme') || body.getAttribute('data-hos-theme');
      if (sub === 'dark') return true;
      if (sub === 'light') return false;
      if (body.getAttribute('data-palette') === 'night') return true;
    }
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.getEffective === 'function') {
      try {
        const eff = root.HarnessThemeBus.getEffective('host');
        if (eff && eff.mode) return eff.mode === 'dark';
      } catch {}
    }
    return isHostDark();
  }

  function notifyThemeSubscribers(reason) {
    const hostDark = isHostDark();
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.setHostDarkHint === 'function') {
      root.HarnessThemeBus.setHostDarkHint(hostDark);
    }
    const detail = {
      reason: reason || 'host',
      hostDark,
      dark: isDark(),
      effective: root.HarnessThemeBus?.getEffective ? root.HarnessThemeBus.getEffective('host') : null,
    };
    for (const fn of Array.from(themeListeners)) {
      try { fn(detail); } catch {}
    }
    for (const id of runningModules) {
      const mod = modulesRegistry.get(id);
      if (mod && typeof mod.onThemeChange === 'function') {
        try {
          const eff = root.HarnessThemeBus?.getEffective ? root.HarnessThemeBus.getEffective(id) : detail.effective;
          mod.onThemeChange(eff, detail);
        } catch {}
      }
    }
  }

  function startHostThemeWatch() {
    stopHostThemeWatch();
    lastHostDark = isHostDark();
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.setHostDarkHint === 'function') {
      root.HarnessThemeBus.setHostDarkHint(lastHostDark);
      unsubBus = root.HarnessThemeBus.subscribe((detail) => {
        for (const fn of Array.from(themeListeners)) {
          try {
            fn({
              reason: detail?.reason || 'bus',
              hostDark: isHostDark(),
              dark: isDark(),
              effective: root.HarnessThemeBus.getEffective('host'),
            });
          } catch {}
        }
        for (const id of runningModules) {
          const mod = modulesRegistry.get(id);
          if (mod && typeof mod.onThemeChange === 'function') {
            try { mod.onThemeChange(root.HarnessThemeBus.getEffective(id), detail); } catch {}
          }
        }
      });
    }

    const onAttrChange = () => {
      const next = isHostDark();
      if (next !== lastHostDark) {
        lastHostDark = next;
        notifyThemeSubscribers('host-attr');
      }
    };

    try {
      if (root.document?.body) {
        hostThemeObserver = new MutationObserver(onAttrChange);
        hostThemeObserver.observe(root.document.body, {
          attributes: true,
          attributeFilter: ['data-ds-dark-theme', 'class', 'data-theme', 'data-theme-mode', 'data-palette', 'data-mochi-theme', 'data-hos-theme'],
        });
      }
      if (root.document?.documentElement) {
        htmlThemeObserver = new MutationObserver(onAttrChange);
        htmlThemeObserver.observe(root.document.documentElement, {
          attributes: true,
          attributeFilter: ['class', 'data-theme', 'data-theme-mode'],
        });
      }
    } catch {}

    try {
      if (root.matchMedia) {
        mediaQuery = root.matchMedia('(prefers-color-scheme: dark)');
        mediaHandler = () => {
          const next = isHostDark();
          lastHostDark = next;
          notifyThemeSubscribers('media');
        };
        if (typeof mediaQuery.addEventListener === 'function') {
          mediaQuery.addEventListener('change', mediaHandler);
        }
      }
    } catch {}
  }

  function stopHostThemeWatch() {
    if (unsubBus) { try { unsubBus(); } catch {} unsubBus = null; }
    if (hostThemeObserver) { try { hostThemeObserver.disconnect(); } catch {} hostThemeObserver = null; }
    if (htmlThemeObserver) { try { htmlThemeObserver.disconnect(); } catch {} htmlThemeObserver = null; }
    if (mediaQuery && mediaHandler && typeof mediaQuery.removeEventListener === 'function') {
      try { mediaQuery.removeEventListener('change', mediaHandler); } catch {}
    }
    mediaQuery = null;
    mediaHandler = null;
  }

  function subscribeHostTheme(cb) {
    if (typeof cb !== 'function') return () => {};
    themeListeners.add(cb);
    return () => { themeListeners.delete(cb); };
  }

  /* ───────── DSH 原生会话与外链桥接 ───────── */
  function openSession(sessionId, opts = {}) {
    const id = String(sessionId || '').trim();
    if (!id) return false;
    if (opts.closePopovers !== false && studio.popovers) {
      studio.popovers.closeAll();
    }
    try {
      if (dshCtx?.uiWorkspace && typeof dshCtx.uiWorkspace.openSession === 'function') {
        dshCtx.uiWorkspace.openSession(id);
        if (dshCtx.layout && typeof dshCtx.layout.selectPanel === 'function') {
          dshCtx.layout.selectPanel('conversation');
        }
        return true;
      }
    } catch (err) {
      console.warn('[dsh-harness-studio] openSession 失败:', err);
    }
    return false;
  }

  function fillComposerFallback(promptText) {
    const text = String(promptText || '');
    if (!text) return false;
    const selectors = [
      '[data-slot="main.conversation"] [data-composer-input]',
      '[data-composer-card="true"] textarea',
      '[data-composer-card="true"] [contenteditable="true"]',
      'textarea',
      '[contenteditable="true"]',
    ];
    let target = null;
    for (const sel of selectors) {
      const list = Array.from(document.querySelectorAll(sel)).filter((el) => {
        if (el.closest && el.closest('[data-hs-popover-host="1"], #harness-studio-popover-host, #harness-studio-settings-pane-host')) return false;
        const r = el.getBoundingClientRect();
        return r.width >= 100 && r.height >= 18;
      });
      if (list.length) {
        list.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom);
        target = list[0];
        break;
      }
    }
    if (!target) return false;
    try {
      target.focus();
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') {
        const proto = target.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        const nextVal = target.value ? `${target.value}\n${text}` : text;
        if (setter) setter.call(target, nextVal);
        else target.value = nextVal;
        target.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        const prefix = target.textContent && target.textContent.trim() ? '\n' : '';
        document.execCommand('insertText', false, prefix + text);
      }
      return true;
    } catch {
      return false;
    }
  }

  function startSession(prompt, opts = {}) {
    const text = String(prompt ?? '');
    if (opts.closePopovers !== false && studio.popovers) {
      studio.popovers.closeAll();
    }
    try {
      if (dshCtx?.uiWorkspace && typeof dshCtx.uiWorkspace.startSession === 'function') {
        dshCtx.uiWorkspace.startSession(opts.workspaceId, {
          prompt: text,
          whenDraftExists: opts.whenDraftExists || 'append',
        });
        if (dshCtx.layout && typeof dshCtx.layout.selectPanel === 'function') {
          dshCtx.layout.selectPanel('conversation');
        }
        return true;
      }
    } catch (err) {
      console.warn('[dsh-harness-studio] uiWorkspace.startSession 失败，走输入框兜底:', err);
    }
    return fillComposerFallback(text);
  }

  function handleConversationActionResult(res, opts = {}) {
    if (!res || !res.ok) return false;
    if (res.conversation_id) {
      return openSession(res.conversation_id, opts);
    }
    if ((res.mode === 'dsh_draft' || res.mode === 'client_start') && res.prompt !== undefined) {
      return startSession(res.prompt, { ...opts, ...(res.meta || {}) });
    }
    return false;
  }

  function openExternal(url) {
    const u = String(url || '').trim();
    if (!u) return false;
    try {
      root.open(u, '_blank', 'noopener,noreferrer');
      return true;
    } catch {
      return false;
    }
  }

  /* ───────── DSH 顶栏挂件挂载槽（给 mind-pack / praise-me 共用） ───────── */
  function ensureTopbarSlotStyle() {
    if (topbarStyleEl && document.head?.contains(topbarStyleEl)) return;
    topbarStyleEl = document.createElement('style');
    topbarStyleEl.id = 'dsh-hs-topbar-slot-style';
    topbarStyleEl.textContent = [
      '#dsh-hs-topbar-widgets{position:fixed;top:8px;right:48px;z-index:2147482900;display:inline-flex;align-items:center;gap:6px;padding:3px 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.76));border:1px solid var(--dsw-alias-border-l1,rgba(27,29,34,.09));box-shadow:0 4px 14px -6px rgba(15,23,42,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);pointer-events:auto;-webkit-app-region:no-drag;app-region:no-drag;transition:background-color .15s ease,border-color .15s ease;}',
      '#dsh-hs-topbar-widgets:empty{display:none;}',
      'body[data-ds-dark-theme] #dsh-hs-topbar-widgets,body[data-theme-mode="dark"] #dsh-hs-topbar-widgets,body[data-palette="night"] #dsh-hs-topbar-widgets{background:rgba(28,31,38,.78);border-color:rgba(255,255,255,.12);box-shadow:0 6px 18px -6px rgba(0,0,0,.45);}',
      'body[data-hos-chassis] #dsh-hs-topbar-widgets{top:34px;right:68px;border-radius:0;}',
      'body:has([data-sidebar-right-open="true"]) #dsh-hs-topbar-widgets{right:396px;}',
    ].join('\n');
    (document.head || document.documentElement).appendChild(topbarStyleEl);
  }

  function getTopbarWidgetSlot() {
    if (!document.body) return null;
    ensureTopbarSlotStyle();
    if (topbarSlotEl && document.body.contains(topbarSlotEl)) return topbarSlotEl;
    const old = document.getElementById('dsh-hs-topbar-widgets');
    if (old) old.remove();
    topbarSlotEl = document.createElement('div');
    topbarSlotEl.id = 'dsh-hs-topbar-widgets';
    topbarSlotEl.setAttribute('data-hs-topbar-widgets', '1');
    topbarSlotEl.setAttribute('aria-label', 'Harness Studio 顶栏挂件');
    document.body.appendChild(topbarSlotEl);
    return topbarSlotEl;
  }

  function removeTopbarWidgetSlot() {
    try { topbarSlotEl?.remove(); } catch {}
    topbarSlotEl = null;
    try { topbarStyleEl?.remove(); } catch {}
    topbarStyleEl = null;
  }

  /* ───────── SSE 实时同步（主题 / 计数 / 启停） ───────── */
  function connectEvents() {
    if (sseStopped || typeof EventSource !== 'function') return;
    disconnectEvents(false);
    try {
      const es = new EventSource(EVENTS_URL, { withCredentials: true });
      eventSource = es;

      const handleEvent = (name) => (ev) => {
        let data = null;
        try { data = ev.data ? JSON.parse(ev.data) : null; } catch {}
        if (!data) return;
        if (name === 'theme_changed' && data.theme && root.HarnessThemeBus) {
          root.HarnessThemeBus.ingestState(data.theme, { reason: 'sse' });
        } else if (name === 'counts' && data.moduleId) {
          moduleCounts.set(data.moduleId, data.counts || {});
          emitLocal('counts', data);
          if (studio.sidebar && typeof studio.sidebar.onCounts === 'function') {
            studio.sidebar.onCounts(data.moduleId, data.counts || {});
          }
        } else if (name === 'runtime_changed') {
          if (data.runtime) studioState.runtime = data.runtime;
          if (data.config) studioState.config = data.config;
          emitLocal('runtime_changed', data);
        } else if (name === 'progress') {
          emitLocal('progress', data);
        } else if (name === 'hello') {
          if (data.theme && root.HarnessThemeBus) {
            root.HarnessThemeBus.ingestState(data.theme, { reason: 'sse-hello' });
          }
          emitLocal('hello', data);
        }
        emitSseEvent(name, data);
      };

      ['hello', 'theme_changed', 'counts', 'runtime_changed', 'progress'].forEach((evName) => {
        es.addEventListener(evName, handleEvent(evName));
      });

      es.onerror = () => {
        if (eventSource === es) {
          try { es.close(); } catch {}
          eventSource = null;
        }
        if (!sseStopped && !sseReconnectTimer) {
          sseReconnectTimer = setTimeout(() => {
            sseReconnectTimer = null;
            if (!sseStopped) connectEvents();
          }, 4000);
        }
      };
    } catch {}
  }

  function disconnectEvents(permanent = true) {
    if (permanent) sseStopped = true;
    if (sseReconnectTimer) {
      clearTimeout(sseReconnectTimer);
      sseReconnectTimer = null;
    }
    if (eventSource) {
      try { eventSource.close(); } catch {}
      eventSource = null;
    }
  }

  /* ───────── 模块注册表与热启停 ───────── */
  function registerModule(id, adapter) {
    const modId = String(id || adapter?.id || '').trim();
    if (!modId || !adapter) return false;
    modulesRegistry.set(modId, Object.assign({ id: modId }, adapter));
    emitLocal('module_registered', { id: modId });
    return true;
  }

  function getModule(id) {
    return modulesRegistry.get(String(id || '')) || null;
  }

  function listRegisteredModules() {
    return Array.from(modulesRegistry.keys());
  }

  function buildModuleContext(modId) {
    return {
      moduleId: modId,
      studio,
      dshCtx,
      react: dshReact,
      config: studioState.config || {},
      themeState: root.HarnessThemeBus?.getState ? root.HarnessThemeBus.getState() : studioState.theme,
      rpc: (action, payload, opts) => moduleRpc(modId, action, payload, opts),
      getAnchorRect: () => (studio.sidebar ? studio.sidebar.getAnchorRect(modId) : null),
      setActive: (isOpen) => {
        if (studio.sidebar) studio.sidebar.setActive(modId, Boolean(isOpen));
      },
      setBadge: (count) => {
        if (studio.sidebar) studio.sidebar.setBadge(modId, count);
      },
      getCounts: () => moduleCounts.get(modId) || null,
    };
  }

  async function startModule(modId) {
    const mod = modulesRegistry.get(modId);
    if (!mod || runningModules.has(modId)) return false;
    runningModules.add(modId);
    try {
      if (typeof mod.start === 'function') {
        await mod.start(buildModuleContext(modId));
      }
      return true;
    } catch (err) {
      runningModules.delete(modId);
      console.error(`[dsh-harness-studio] 模块 ${modId} 启动失败:`, err);
      return false;
    }
  }

  function stopModule(modId) {
    const mod = modulesRegistry.get(modId);
    if (!runningModules.has(modId)) return;
    runningModules.delete(modId);
    try {
      if (mod && typeof mod.stop === 'function') mod.stop();
    } catch (err) {
      console.warn(`[dsh-harness-studio] 模块 ${modId} 停止异常:`, err);
    }
    if (studio.sidebar) studio.sidebar.setActive(modId, false);
  }

  const MODULE_BOOT_ORDER = [
    'harness-theme',
    'mind-pack',
    'praise-me',
    'role-manager',
    'daily-session-hub',
    'system-control',
    'tiny-inbox',
  ];

  async function reconcileModules(enabledModules) {
    const enabled = enabledModules || studioState.config?.enabledModules || {};
    const ordered = [
      ...MODULE_BOOT_ORDER.filter((id) => modulesRegistry.has(id)),
      ...Array.from(modulesRegistry.keys()).filter((id) => !MODULE_BOOT_ORDER.includes(id)),
    ];

    for (const id of Array.from(runningModules)) {
      if (!enabled[id]) stopModule(id);
    }

    if (studio.sidebar && typeof studio.sidebar.syncEnabled === 'function') {
      studio.sidebar.syncEnabled(enabled);
    }

    for (const id of ordered) {
      if (enabled[id]) {
        if (!runningModules.has(id)) {
          await startModule(id);
        } else {
          const mod = modulesRegistry.get(id);
          if (mod && typeof mod.onConfigChange === 'function') {
            try { mod.onConfigChange(studioState.config || {}); } catch {}
          }
        }
      }
    }
  }

  function stopAllModules() {
    for (const id of Array.from(runningModules).reverse()) {
      stopModule(id);
    }
  }

  async function refreshState(opts = {}) {
    const res = await studioRpc('getState');
    if (res && res.ok) {
      studioState.catalog = res.catalog || studioState.catalog;
      studioState.config = res.config || studioState.config;
      studioState.doctor = res.doctor || studioState.doctor;
      studioState.runtime = res.runtime || {};
      studioState.localVersion = res.localVersion || studioState.localVersion;
      if (res.theme) {
        studioState.theme = res.theme;
        if (root.HarnessThemeBus) {
          root.HarnessThemeBus.ingestState(res.theme, { reason: 'state-refresh' });
        }
      }
      if (opts.reconcile !== false) {
        await reconcileModules(studioState.config?.enabledModules);
      }
      emitLocal('state_updated', studioState);
    }
    return res;
  }

  function openStudioSettings(tab) {
    if (studio.settings && typeof studio.settings.openModal === 'function') {
      studio.settings.openModal(tab);
      return true;
    }
    return false;
  }

  function closeStudioSettings() {
    if (studio.settings && typeof studio.settings.closeAll === 'function') {
      studio.settings.closeAll();
    }
  }

  function attachDshContext(ctx, reactLib) {
    dshCtx = ctx || null;
    dshReact = reactLib || null;
    sseStopped = false;
    if (root.HarnessThemeBus && typeof root.HarnessThemeBus.registerGlobalPersister === 'function') {
      root.HarnessThemeBus.registerGlobalPersister((payload) => {
        studioRpc('themeUpdate', payload).then((res) => {
          if (res && res.ok && res.theme && root.HarnessThemeBus) {
            root.HarnessThemeBus.ingestState(res.theme, { reason: 'studio-rpc' });
          }
        });
      });
    }
    startHostThemeWatch();
    connectEvents();
  }

  function disposeBridge() {
    disconnectEvents(true);
    stopHostThemeWatch();
    stopAllModules();
    removeTopbarWidgetSlot();
    if (studio.popovers && typeof studio.popovers.destroyAll === 'function') {
      studio.popovers.destroyAll();
    }
    if (studio.sidebar && typeof studio.sidebar.stop === 'function') {
      studio.sidebar.stop();
    }
    if (studio.settings && typeof studio.settings.stop === 'function') {
      studio.settings.stop();
    }
    dshCtx = null;
    dshReact = null;
  }

  const studio = {
    version: '0.1.0',
    PLUGIN_ID,
    BASE_PATH,
    RPC_URL,
    ASSETS_BASE,
    EVENTS_URL,

    studioRpc,
    moduleRpc,
    assetUrl,
    normalizeAssetPath,
    fetchText,
    fetchAssetText: fetchText,
    getSharedCss,
    loadSharedCss,
    loadSharedJs,
    buildShadowCss,
    getBundledThemeCss,
    loadModuleAssets,
    evalGlobalScript,

    openSession,
    startSession,
    handleConversationActionResult,
    openExternal,
    isHostDark,
    isDark,
    subscribeHostTheme,
    getTopbarWidgetSlot,
    removeTopbarWidgetSlot,

    registerModule,
    getModule,
    listRegisteredModules,
    isModuleRunning: (id) => runningModules.has(id),
    getState: () => studioState,
    refreshState,
    reconcileModules,
    startModule,
    stopModule,
    stopAllModules,
    openStudioSettings,
    closeStudioSettings,

    on,
    emit: emitLocal,
    subscribeEvents,

    _attachDshContext: attachDshContext,
    _dispose: disposeBridge,
    _getDshCtx: () => dshCtx,
    _getReact: () => dshReact,

    popovers: null,
    sidebar: null,
    settings: null,
  };

  root.__DSH_HARNESS_STUDIO__ = studio;
})(typeof window !== 'undefined' ? window : globalThis);
