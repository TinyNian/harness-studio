/* Harness Studio · 跨模块统一主题总线（宿主 + Shadow DOM 6 模块 + 独立网页端）
   核心语义：
   - 全局切换（setGlobal）：更新 global 并清空全部单模块 overrides，全端同步联动。
   - 单模块覆盖（setModuleOverride）：仅覆盖该模块；选回「跟随全局」则删除 overrides[moduleId]。
   - 纯 DOM 自绘下拉组件渲染（绝不使用原生 <select>）。 */
(function (root) {
  'use strict';

  const T = root.HarnessThemes;
  if (!T) return;

  // 若页面中已存在相同或更新版本的单例总线，直接复用，避免多模块重复注入破坏已注册监听器
  if (root.HarnessThemeBus && root.HarnessThemeBus.__version === '1.0') {
    return;
  }

  const STATE_STORAGE_KEY = 'harness_studio_theme_state_v1';
  const LEGACY_PALETTE_KEY = 'harness_ui_palette_v1';
  const THEME_EVENT = 'harness:theme-change';
  const LEGACY_PALETTE_EVENT = 'harness:palette-change';

  let currentState = loadInitialState();
  let hostDarkOverride = null;
  let syncing = false;
  let globalPersister = null; // 由 harness-theme 客户端注入，用于写入 ~/.harness-studio/theme.json
  const modulePersisters = new Map(); // moduleId -> fn(actionPayload)
  const subscribers = new Set();

  function loadInitialState() {
    // 1. 优先读宿主/Sidecar 注入的初始 themeState（直接来自 theme.json）
    const bootCandidates = [
      root.__HARNESS_THEME_BOOT__ && root.__HARNESS_THEME_BOOT__.themeState,
      root.__HARNESS_STUDIO_BOOT__ && root.__HARNESS_STUDIO_BOOT__.themeState,
      root.__DAILY_SESSION_HUB_BOOT__ && root.__DAILY_SESSION_HUB_BOOT__.themeState,
      root.__ROLE_MANAGER_BOOT__ && root.__ROLE_MANAGER_BOOT__.themeState,
      root.__HARNESS_CONTROL_BOOT__ && root.__HARNESS_CONTROL_BOOT__.themeState,
      root.__TINY_INBOX_BOOT__ && root.__TINY_INBOX_BOOT__.themeState,
      root.__MIND_PACK_BOOT__ && root.__MIND_PACK_BOOT__.themeState,
      root.__PRAISE_ME_BOOT__ && root.__PRAISE_ME_BOOT__.themeState,
    ];
    for (const cand of bootCandidates) {
      if (cand && typeof cand === 'object' && cand.global) {
        return T.normalizeState(cand);
      }
    }
    // 2. 其次读 localStorage 缓存
    try {
      const raw = root.localStorage && root.localStorage.getItem(STATE_STORAGE_KEY);
      if (raw) return T.normalizeState(JSON.parse(raw));
    } catch {}
    // 3. 兜底兼容旧版 harness_ui_palette_v1
    const base = T.createDefaultState();
    try {
      const legacyPal = root.localStorage && root.localStorage.getItem(LEGACY_PALETTE_KEY);
      if (legacyPal) {
        base.global = T.normalizeSelection({ enabled: false, palette: legacyPal }, base.global);
      }
    } catch {}
    return base;
  }

  function persistLocal(state) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
        const legacyMode = state.global.family === 'suite'
          ? state.global.variant
          : (state.global.appearance === 'dark' ? 'night' : state.global.appearance === 'light' ? 'her' : 'auto');
        root.localStorage.setItem(LEGACY_PALETTE_KEY, legacyMode);
      }
    } catch {}
  }

  function detectHostDark() {
    if (typeof hostDarkOverride === 'boolean') return hostDarkOverride;
    const doc = root.document;
    if (doc) {
      const html = doc.documentElement;
      const body = doc.body;
      if (html && (html.classList.contains('dark') || html.getAttribute('data-theme') === 'dark')) return true;
      if (html && (html.classList.contains('light') || html.getAttribute('data-theme') === 'light')) return false;
      if (body) {
        if (body.classList.contains('dark') || body.classList.contains('vscode-dark') || body.getAttribute('data-theme') === 'dark') return true;
        if (body.classList.contains('light') || body.getAttribute('data-theme') === 'light') return false;
      }
    }
    return Boolean(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function setHostDarkHint(isDark) {
    const next = Boolean(isDark);
    if (hostDarkOverride === next) return;
    hostDarkOverride = next;
    notifyAll('host-dark');
  }

  function getState() {
    return currentState;
  }

  function getEffective(moduleId) {
    return T.resolveEffective(currentState, moduleId || 'host', detectHostDark());
  }

  function isModuleOverridden(moduleId) {
    return Boolean(moduleId && currentState.overrides && currentState.overrides[moduleId]);
  }

  function notifyAll(reason, extraDetail) {
    const hostDark = detectHostDark();
    const detail = Object.assign({
      reason: reason || 'update',
      state: currentState,
      hostDark,
    }, extraDetail || {});

    for (const fn of Array.from(subscribers)) {
      try { fn(detail); } catch {}
    }

    if (!syncing && typeof root.dispatchEvent === 'function') {
      syncing = true;
      try {
        root.dispatchEvent(new root.CustomEvent(THEME_EVENT, { detail }));
        const hostEff = T.resolveEffective(currentState, 'host', hostDark);
        root.dispatchEvent(new root.CustomEvent(LEGACY_PALETTE_EVENT, {
          detail: {
            mode: currentState.global.family === 'suite' ? currentState.global.variant : hostEff.legacyPalette,
            palette: currentState.global.family === 'suite' ? currentState.global.variant : hostEff.legacyPalette,
            resolved: hostEff.legacyPalette,
            source: 'theme-bus',
          },
        }));
      } catch {} finally {
        syncing = false;
      }
    }
  }

  function ingestState(nextState, { reason = 'sync', force = false } = {}) {
    const clean = T.normalizeState(nextState);
    if (!force && clean.revision < currentState.revision && clean.updatedAt <= currentState.updatedAt) {
      return currentState;
    }
    const prevJson = JSON.stringify(currentState);
    const nextJson = JSON.stringify(clean);
    if (!force && prevJson === nextJson) return currentState;
    currentState = clean;
    persistLocal(currentState);
    notifyAll(reason);
    return currentState;
  }

  function sendPersist(actionPayload, moduleId) {
    if (typeof globalPersister === 'function') {
      try { globalPersister(actionPayload); return true; } catch {}
    }
    if (moduleId && modulePersisters.has(moduleId)) {
      try { modulePersisters.get(moduleId)(actionPayload); return true; } catch {}
    }
    for (const fn of modulePersisters.values()) {
      try { fn(actionPayload); return true; } catch {}
    }
    return false;
  }

  function registerGlobalPersister(fn) {
    globalPersister = typeof fn === 'function' ? fn : null;
  }

  function registerModulePersister(moduleId, fn) {
    if (!moduleId) return;
    if (typeof fn === 'function') modulePersisters.set(String(moduleId), fn);
    else modulePersisters.delete(String(moduleId));
  }

  function setGlobal(patch, opts = {}) {
    const src = patch && typeof patch === 'object' ? patch : {};
    const cur = currentState;
    const famChanged = src.family && String(src.family).toLowerCase() !== String(cur.global.family).toLowerCase();
    const varChanged = src.variant && String(src.variant).toLowerCase() !== String(cur.global.variant).toLowerCase();
    const merged = Object.assign({}, cur.global, src, {
      options: Object.assign({}, cur.global.options, src.options || {}),
    });
    if ((famChanged || varChanged) && !src.accent) merged.accent = '';
    if (typeof src.enabled !== 'boolean') merged.enabled = true;

    const nextGlobal = T.normalizeSelection(merged, cur.global);
    const clearOverrides = opts.clearOverrides !== undefined
      ? Boolean(opts.clearOverrides)
      : Boolean(src.family || src.variant || src.appearance || src.palette);

    currentState = {
      schemaVersion: T.SCHEMA_VERSION,
      revision: cur.revision + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: String(opts.updatedBy || 'host'),
      global: nextGlobal,
      overrides: (clearOverrides && nextGlobal.enabled !== false) ? {} : Object.assign({}, cur.overrides),
    };
    persistLocal(currentState);
    if (opts.persist !== false) {
      sendPersist({
        scope: 'global',
        global: src,
        clearOverrides,
        updatedBy: currentState.updatedBy,
      });
    }
    notifyAll('global-change');
    return currentState;
  }

  function disableHost(opts = {}) {
    const cur = currentState;
    currentState = {
      schemaVersion: T.SCHEMA_VERSION,
      revision: cur.revision + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: String(opts.updatedBy || 'host'),
      global: Object.assign({}, cur.global, { enabled: false }),
      overrides: Object.assign({}, cur.overrides),
    };
    persistLocal(currentState);
    if (opts.persist !== false) {
      sendPersist({ action: 'disable', updatedBy: currentState.updatedBy });
    }
    notifyAll('host-disable');
    return currentState;
  }

  function setModuleOverride(moduleId, selection, opts = {}) {
    const id = String(moduleId || '').trim();
    if (!id || id === 'host') return currentState;
    const cur = currentState;
    const nextOverrides = Object.assign({}, cur.overrides);
    const followGlobal = !selection || selection.followGlobal === true;

    if (followGlobal) {
      delete nextOverrides[id];
    } else {
      const prev = nextOverrides[id] || cur.global;
      const famChanged = selection.family && String(selection.family).toLowerCase() !== String(prev.family).toLowerCase();
      const varChanged = selection.variant && String(selection.variant).toLowerCase() !== String(prev.variant).toLowerCase();
      const merged = Object.assign({}, prev, selection, {
        options: Object.assign({}, prev.options || cur.global.options, selection.options || {}),
      });
      if ((famChanged || varChanged) && !selection.accent) merged.accent = '';
      const clean = T.normalizeSelection(merged, prev);
      delete clean.enabled;
      nextOverrides[id] = clean;
    }

    currentState = {
      schemaVersion: T.SCHEMA_VERSION,
      revision: cur.revision + 1,
      updatedAt: new Date().toISOString(),
      updatedBy: String(opts.updatedBy || id),
      global: cur.global,
      overrides: nextOverrides,
    };
    persistLocal(currentState);
    if (opts.persist !== false) {
      sendPersist({
        scope: 'module',
        moduleId: id,
        followGlobal,
        selection: followGlobal ? null : nextOverrides[id],
        updatedBy: id,
      }, id);
    }
    notifyAll('module-override', { moduleId: id });
    return currentState;
  }

  function subscribe(fn) {
    if (typeof fn !== 'function') return () => {};
    subscribers.add(fn);
    return () => { subscribers.delete(fn); };
  }

  /**
   * 将模块生效主题写入 DOM 节点（支持 Shadow DOM 壳体与独立网页端 html 节点）。
   */
  function applyToElements(elements, moduleId) {
    const eff = getEffective(moduleId);
    const list = (Array.isArray(elements) ? elements : [elements]).filter(Boolean);
    const derived = eff.accent ? T.deriveAccentPalette(eff.family, eff.accent) : null;
    const isDark = eff.mode === 'dark';

    for (const el of list) {
      el.setAttribute('data-palette', eff.legacyPalette);
      el.setAttribute('data-theme', eff.mode);
      el.setAttribute('data-theme-family', eff.family);
      el.setAttribute('data-theme-variant', eff.variant);
      el.setAttribute('data-theme-mode', eff.mode);
      if (eff.family === 'mochi') {
        el.setAttribute('data-theme-frost', (eff.options && eff.options.frost) || 'medium');
      } else {
        el.removeAttribute('data-theme-frost');
      }
      if (eff.options && eff.options.reduceMotion) {
        el.setAttribute('data-theme-motion', 'low');
      } else {
        el.removeAttribute('data-theme-motion');
      }

      if (el.style) {
        if (derived && eff.family === 'archive') {
          el.style.setProperty('--arch-acc', isDark ? derived.darkAccent : derived.lightAccent);
          el.style.setProperty('--arch-acc-ink', isDark ? derived.darkAccentInk : derived.lightAccentInk);
          el.style.setProperty('--arch-send-ink', isDark ? derived.darkSendInk : derived.lightSendInk);
          el.style.setProperty('--acc', isDark ? derived.darkAccent : derived.lightAccent);
        } else if (derived && eff.family === 'mochi') {
          el.style.setProperty('--m-acc', isDark ? derived.darkAccent : derived.lightAccent);
          el.style.setProperty('--m-acc2', isDark ? derived.darkAccent2 : derived.lightAccent2);
          el.style.setProperty('--m-deep', isDark ? derived.darkAccentInk : derived.lightAccentInk);
          el.style.setProperty('--m-on-ink', isDark ? derived.darkSendInk : derived.lightSendInk);
          el.style.setProperty('--m-acc-rgb', isDark ? derived.darkRgb : derived.rgb);
        } else {
          ['--arch-acc', '--arch-acc-ink', '--arch-send-ink', '--acc', '--m-acc', '--m-acc2', '--m-deep', '--m-on-ink', '--m-acc-rgb']
            .forEach((k) => el.style.removeProperty(k));
        }
      }
    }
    return eff;
  }

  /**
   * 渲染统一的单模块纯 DOM 外观下拉选择器 HTML（支持「跟随全局」+ 套件/档案/麻薯全系）。
   */
  function renderModuleSkinPicker(moduleId, openDropName, opts = {}) {
    const UI = root.HarnessUI;
    if (!UI) return '';
    const overridden = isModuleOverridden(moduleId);
    const eff = getEffective(moduleId);
    const globalSummary = currentState.global.enabled
      ? T.formatSelectionLabel(currentState.global)
      : '跟随宿主明暗';

    let mainVal = 'follow';
    let mainLabel = `跟随全局（${globalSummary}）`;
    if (overridden) {
      if (eff.family === 'suite') {
        mainVal = `suite:${eff.variant}`;
        const vObj = T.getPack('suite').variants.find((v) => v.id === eff.variant);
        mainLabel = `本模块：${vObj ? vObj.name : eff.variant}`;
      } else if (eff.family === 'archive') {
        mainVal = 'family:archive';
        mainLabel = '本模块：档案';
      } else if (eff.family === 'mochi') {
        mainVal = 'family:mochi';
        mainLabel = '本模块：麻薯';
      }
    }

    const groups = [
      {
        title: '联动模式',
        options: [
          { value: 'follow', label: '跟随全局', sub: globalSummary },
        ],
      },
      {
        title: '套件主题（仅本模块）',
        options: T.getPack('suite').variants.map((v) => ({
          value: `suite:${v.id}`,
          label: v.name,
          swatch: v.swatch,
        })),
      },
      {
        title: '主题系列（仅本模块）',
        options: [
          { value: 'family:archive', label: '档案（工业档案风）', swatch: '#ff6b00' },
          { value: 'family:mochi', label: '麻薯（毛玻璃）', swatch: '#ff7e6b' },
        ],
      },
    ];

    const flow = opts.flow !== false;
    const sm = Boolean(opts.sm);
    const mainDd = UI.renderDropdown({
      name: 'skin-main',
      value: mainVal,
      label: mainLabel,
      groups,
      open: openDropName === 'skin-main',
      flow,
      sm,
      ariaLabel: '选择模块外观主题',
    });

    let subHtml = '';
    if (overridden && (eff.family === 'mochi' || eff.family === 'archive')) {
      const parts = [];
      if (eff.family === 'mochi') {
        const variants = T.getPack('mochi').variants;
        parts.push(UI.renderDropdown({
          name: 'skin-variant',
          value: eff.variant,
          options: variants.map((v) => ({ value: v.id, label: v.name, swatch: v.swatch })),
          open: openDropName === 'skin-variant',
          flow,
          sm,
          ariaLabel: '麻薯配色',
        }));
      }
      parts.push(UI.renderDropdown({
        name: 'skin-appearance',
        value: eff.appearance,
        options: [
          { value: 'auto', label: '自动明暗' },
          { value: 'light', label: '浅色' },
          { value: 'dark', label: '深色' },
        ],
        open: openDropName === 'skin-appearance',
        flow,
        sm,
        ariaLabel: '浅色深色模式',
      }));
      subHtml = `<div class="h-skin-sub">${parts.join('')}</div>`;
    }

    const badge = overridden
      ? `<div class="h-skin-badge"><span>已单独覆盖本模块皮肤</span><button type="button" class="h-skin-reset" data-hskin-follow="1">恢复跟随全局</button></div>`
      : '';

    return `<div class="h-skin-stack" data-hskin-picker="${UI.esc(moduleId)}">${mainDd}${subHtml}${badge}</div>`;
  }

  /**
   * 统一处理单模块皮肤选择器的点击事件。
   * 返回值：{ handled: boolean, openDrop: string, changed: boolean }
   */
  function handleSkinPickerClick(event, moduleId, currentOpenDrop) {
    const target = event && event.target;
    if (!target || typeof target.closest !== 'function') {
      return { handled: false, openDrop: currentOpenDrop, changed: false };
    }
    const resetBtn = target.closest('[data-hskin-follow]');
    if (resetBtn) {
      event.preventDefault();
      event.stopPropagation();
      setModuleOverride(moduleId, null);
      return { handled: true, openDrop: '', changed: true };
    }
    const toggleBtn = target.closest('[data-hdd-toggle]');
    if (toggleBtn && toggleBtn.closest('[data-hskin-picker]')) {
      const name = toggleBtn.getAttribute('data-hdd-toggle') || '';
      if (name === 'skin-main' || name === 'skin-variant' || name === 'skin-appearance') {
        event.preventDefault();
        event.stopPropagation();
        const nextOpen = currentOpenDrop === name ? '' : name;
        return { handled: true, openDrop: nextOpen, changed: false };
      }
    }
    const optBtn = target.closest('[data-hdd-opt]');
    if (optBtn && optBtn.closest('[data-hskin-picker]')) {
      const kind = optBtn.getAttribute('data-hdd-opt') || '';
      const val = optBtn.getAttribute('data-hdd-val') || '';
      if (kind === 'skin-main' || kind === 'skin-variant' || kind === 'skin-appearance') {
        event.preventDefault();
        event.stopPropagation();
        if (kind === 'skin-main') {
          if (val === 'follow') {
            setModuleOverride(moduleId, null);
          } else if (val.startsWith('suite:')) {
            setModuleOverride(moduleId, { family: 'suite', variant: val.slice(6) });
          } else if (val === 'family:archive') {
            const prev = getEffective(moduleId);
            setModuleOverride(moduleId, {
              family: 'archive',
              variant: 'default',
              appearance: prev.family === 'archive' ? prev.appearance : 'auto',
            });
          } else if (val === 'family:mochi') {
            const prev = getEffective(moduleId);
            setModuleOverride(moduleId, {
              family: 'mochi',
              variant: prev.family === 'mochi' ? prev.variant : 'peach',
              appearance: prev.family === 'mochi' ? prev.appearance : 'auto',
            });
          }
        } else if (kind === 'skin-variant') {
          setModuleOverride(moduleId, { family: 'mochi', variant: val });
        } else if (kind === 'skin-appearance') {
          const prev = getEffective(moduleId);
          setModuleOverride(moduleId, { family: prev.family, variant: prev.variant, appearance: val });
        }
        return { handled: true, openDrop: '', changed: true };
      }
    }
    if (currentOpenDrop && !target.closest('[data-hskin-picker]')) {
      return { handled: false, openDrop: '', changed: false };
    }
    return { handled: false, openDrop: currentOpenDrop, changed: false };
  }

  /**
   * 独立网页端与本机 ~/.harness-studio/theme.json 双向实时同步。
   */
  function connectStandaloneSync(opts = {}) {
    const moduleId = String(opts.moduleId || '');
    const token = String(opts.token || '');
    const tokenHeader = String(opts.tokenHeader || '');
    const pollMs = Number(opts.pollMs) > 500 ? Number(opts.pollMs) : 2000;
    let timer = null;
    let closed = false;

    function buildUrl(pathStr) {
      const url = new URL(pathStr, root.location.origin);
      if (token) url.searchParams.set('token', token);
      return url.toString();
    }

    function buildHeaders(withJson) {
      const h = {};
      if (token && tokenHeader) h[tokenHeader] = token;
      if (withJson) h['Content-Type'] = 'application/json';
      return h;
    }

    async function pull() {
      if (closed) return;
      try {
        const res = await root.fetch(buildUrl('/api/theme'), { headers: buildHeaders(false), cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.ok && data.theme) {
          ingestState(data.theme, { reason: 'web-poll' });
        }
      } catch {}
    }

    async function push(payload) {
      try {
        const res = await root.fetch(buildUrl('/api/theme'), {
          method: 'POST',
          headers: buildHeaders(true),
          body: JSON.stringify(payload),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.ok && data.theme) {
          ingestState(data.theme, { reason: 'web-save', force: true });
        }
      } catch {}
    }

    registerModulePersister(moduleId || 'web', push);
    pull();
    timer = root.setInterval(() => {
      if (!root.document || !root.document.hidden) pull();
    }, pollMs);

    const onVis = () => { if (!root.document || !root.document.hidden) pull(); };
    if (root.document) root.document.addEventListener('visibilitychange', onVis);
    root.addEventListener('focus', pull);

    return {
      pull,
      destroy() {
        closed = true;
        if (timer) root.clearInterval(timer);
        if (root.document) root.document.removeEventListener('visibilitychange', onVis);
        root.removeEventListener('focus', pull);
        registerModulePersister(moduleId || 'web', null);
      },
    };
  }

  // 监听跨标签页 storage 同步与系统明暗变化
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('storage', (ev) => {
      if (!ev) return;
      if (ev.key === STATE_STORAGE_KEY && ev.newValue) {
        try { ingestState(JSON.parse(ev.newValue), { reason: 'storage' }); } catch {}
      } else if (ev.key === LEGACY_PALETTE_KEY && ev.newValue) {
        if (currentState.global.family === 'suite') {
          setGlobal({ family: 'suite', variant: ev.newValue }, { persist: false, clearOverrides: false });
        }
      }
    });
  }

  if (root.matchMedia) {
    try {
      const mq = root.matchMedia('(prefers-color-scheme: dark)');
      if (mq && typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', () => notifyAll('media-change'));
      }
    } catch {}
  }

  root.HarnessThemeBus = {
    __version: '1.0',
    STATE_STORAGE_KEY,
    LEGACY_PALETTE_KEY,
    THEME_EVENT,
    LEGACY_PALETTE_EVENT,
    getState,
    getEffective,
    isModuleOverridden,
    detectHostDark,
    setHostDarkHint,
    ingestState,
    setGlobal,
    disableHost,
    setModuleOverride,
    registerGlobalPersister,
    registerModulePersister,
    subscribe,
    applyToElements,
    renderModuleSkinPicker,
    handleSkinPickerClick,
    connectStandaloneSync,
  };
})(typeof window !== 'undefined' ? window : globalThis);
