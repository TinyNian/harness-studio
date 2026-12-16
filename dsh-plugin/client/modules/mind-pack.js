/* Harness Studio · DSH 思维行囊顶栏挂件与悬浮弹窗模块（mind-pack）
 * 1:1 复刻原版 Mind Pack：
 *   - DSH 顶栏圆形背包入口 + 未归档数量徽标（并向 4 大弹窗头部暴露 window.__mindPack）
 *   - Shadow DOM 悬浮弹窗（直接加载原版 core.css + core.js + shared/design/*）
 *   - 可拖拽悬浮 Pin 球（贴边吸附、点击展开迷你输入卡、跨页面常驻）
 *   - 快捷记灵感、编辑/置顶/归档、Codex 跨端同步、一键转为 DSH 新会话草稿
 */
(function () {
  'use strict';

  const MODULE_ID = 'mind-pack';
  const HOST_ID = 'mind-pack-host';
  const TOPBAR_BTN_ID = 'hs-topbar-mind-pack-btn';
  const TOPBAR_STYLE_ID = 'hs-topbar-mind-pack-css';
  const BADGE_MUTE_KEY = 'mind-pack-badge-muted-count';
  const PIN_KEY = 'mp-pin-widget-v1';

  const BACKPACK_ICON_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:16px;height:16px;display:block;"><path d="M9.4 6.2V4.9a2.6 2.6 0 0 1 5.2 0v1.3"/><rect x="5" y="6.3" width="14" height="14" rx="4.2" fill="currentColor" fill-opacity=".11"/><path d="M5 10.7H3.7a1.2 1.2 0 0 0-1.2 1.2v3.6a1.2 1.2 0 0 0 1.2 1.2H5"/><path d="M19 10.7h1.3a1.2 1.2 0 0 1 1.2 1.2v3.6a1.2 1.2 0 0 1-1.2 1.2H19"/><path d="M5.4 10.4c2 1.45 4.2 2.15 6.6 2.15s4.6-.7 6.6-2.15"/><rect x="10.7" y="11.1" width="2.6" height="2.7" rx="1" fill="currentColor" fill-opacity=".22"/><path d="M8.6 16.7h6.8"/></svg>';

  const TOPBAR_BTN_CSS = [
    '#' + TOPBAR_BTN_ID + '{position:relative;appearance:none;width:30px;height:30px;padding:0;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,rgba(125,125,135,.22));background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.82));color:var(--dsw-alias-label-primary,#1b1d22);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(0,0,0,.06);transition:transform .24s cubic-bezier(.3,1.36,.5,1),background-color .16s ease,border-color .16s ease,color .16s ease}',
    '#' + TOPBAR_BTN_ID + ':hover{transform:translateY(-1px);background:var(--dsw-alias-bg-layer-2,#f3f4f7);border-color:var(--dsw-alias-border-l3,rgba(125,125,135,.36))}',
    '#' + TOPBAR_BTN_ID + '[aria-expanded="true"]{background:var(--dsw-alias-button-primary-fill,#1b1d22);color:var(--dsw-alias-label-primary-inverted,#ffffff);border-color:transparent}',
    '#' + TOPBAR_BTN_ID + ' [data-mp-badge]{position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3.5px;border-radius:999px;background:var(--dsw-alias-brand-primary,#1b1d22);color:var(--dsw-alias-label-primary-inverted,#ffffff);font-size:9.5px;font-weight:700;line-height:15px;text-align:center;pointer-events:none;box-sizing:border-box}',
    '#' + TOPBAR_BTN_ID + ' [data-mp-badge][hidden]{display:none !important}',
    'body[data-hs-theme="1"][data-theme-family="archive"] #' + TOPBAR_BTN_ID + '{border-radius:0 !important;backdrop-filter:none}',
  ].join('\n');

  const EXTRA_SHADOW_CSS = [
    '.mp-shell,.mp-pin-orb,.mp-pin-card{pointer-events:auto;}',
    '.mp-pin-orb.mp-snapping{transition:left .24s cubic-bezier(.22,1,.36,1),top .24s cubic-bezier(.22,1,.36,1),transform var(--tsp) var(--spring) !important;}',
  ].join('\n');

  let running = false;
  let studioRef = null;
  let ctxRef = null;
  let counts = { active_notes: 0, pinned_notes: 0, today_notes: 0, archived_notes: 0 };
  let popoverHandle = null;
  let ui = null;
  let uiPromise = null;
  let topbarBtn = null;
  let unsubTheme = null;
  let unsubHostTheme = null;
  let unsubCounts = null;
  let pollTimer = null;
  let onKeyDownRef = null;
  let onPointerDownRef = null;
  let onOrbPointerUpRef = null;
  let onResizeRef = null;
  let shellPosObs = null;
  let openedFromTopbar = false;
  let topbarSafeTop = 56;

  function readMutedCount() {
    try {
      const raw = localStorage.getItem(BADGE_MUTE_KEY);
      if (raw === null || raw === '') return null;
      const n = Number(raw);
      return Number.isFinite(n) && n >= 0 ? n : null;
    } catch {
      return null;
    }
  }

  function writeMutedCount(n) {
    try {
      if (n === null || n === undefined) localStorage.removeItem(BADGE_MUTE_KEY);
      else localStorage.setItem(BADGE_MUTE_KEY, String(Math.max(0, Number(n) || 0)));
    } catch {}
  }

  function effectiveBadgeCount() {
    const raw = Number(counts && counts.active_notes || 0);
    if (raw <= 0) {
      if (readMutedCount() !== null) writeMutedCount(null);
      return 0;
    }
    const muted = readMutedCount();
    if (muted !== null) {
      if (raw <= muted) return 0;
      writeMutedCount(null);
    }
    return raw;
  }

  function syncMountedBadges() {
    try {
      const cnt = effectiveBadgeCount();
      document.querySelectorAll('[data-mp-badge]').forEach((el) => {
        el.textContent = cnt > 0 ? String(cnt) : '';
        el.hidden = cnt <= 0;
      });
    } catch {}
  }

  function syncTopbarState() {
    if (!topbarBtn) return;
    topbarBtn.setAttribute('aria-expanded', String(Boolean(ui && ui.isOpen())));
  }

  function emitCounts(c) {
    if (c && typeof c === 'object') {
      counts = Object.assign({}, counts, c);
    }
    syncMountedBadges();
    try {
      window.dispatchEvent(new CustomEvent('mind-pack:counts', { detail: counts }));
    } catch {}
  }

  function isHostDark() {
    if (studioRef && typeof studioRef.isHostDark === 'function') return Boolean(studioRef.isHostDark());
    const b = document.body;
    return Boolean(b && b.hasAttribute('data-ds-dark-theme') && b.getAttribute('data-ds-dark-theme') !== 'false');
  }

  function syncSkin() {
    if (window.HarnessThemeBus) {
      window.HarnessThemeBus.setHostDarkHint(isHostDark());
    }
    if (ui && typeof ui.syncTheme === 'function') {
      ui.syncTheme();
    } else if (ui && typeof ui.setPalette === 'function') {
      ui.setPalette();
    }
  }

  async function moduleRpc(action, payload = {}) {
    if (action === 'start_conversation') {
      let backendRes = null;
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        backendRes = await ctxRef.rpc('start_conversation', payload).catch(() => null);
      }
      const prompt = (backendRes && backendRes.prompt) || payload.prompt || '';
      const title = (backendRes && backendRes.title) || payload.title || '来自思维行囊的新会话';
      if (backendRes && backendRes.ok && backendRes.conversation_id && backendRes.mode !== 'dsh_draft' && backendRes.mode !== 'client_start') {
        return backendRes;
      }
      if (studioRef && typeof studioRef.startSession === 'function' && prompt) {
        try {
          studioRef.startSession(prompt, { title, whenDraftExists: 'append' });
          return {
            ok: true,
            mode: 'dsh_draft',
            conversation_id: (backendRes && backendRes.conversation_id) || ('dsh-draft:' + Date.now().toString(36)),
            title,
            prompt,
          };
        } catch (err) {
          return { ok: false, error: '填入 DSH 草稿失败：' + String(err && err.message || err) };
        }
      }
      return backendRes || { ok: false, error: '无法开启 DSH 新会话草稿' };
    }

    if (action === 'note_add') {
      const nextPayload = Object.assign({ client: 'dsh' }, payload);
      if (nextPayload.client === 'antigravity') nextPayload.client = 'dsh';
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        return ctxRef.rpc('note_add', nextPayload);
      }
    }

    if (action === 'note_update' && payload && String(payload.linked_conversation_id || '').startsWith('dsh-draft:')) {
      const cleanPayload = Object.assign({}, payload);
      delete cleanPayload.linked_conversation_id;
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        return ctxRef.rpc('note_update', cleanPayload);
      }
    }

    if (ctxRef && typeof ctxRef.rpc === 'function') {
      return ctxRef.rpc(action, payload);
    }
    if (studioRef && typeof studioRef.moduleRpc === 'function') {
      return studioRef.moduleRpc(MODULE_ID, action, payload);
    }
    return { ok: false, offline: true, error: '思维行囊后台未就绪，请稍后再试' };
  }

  function navigateConversation(convId) {
    if (!convId) return;
    if (ui) ui.close();
    syncTopbarState();
    if (String(convId).startsWith('dsh-draft:')) return;
    if (studioRef && typeof studioRef.openSession === 'function') {
      studioRef.openSession(String(convId));
    }
  }

  /* ── 悬浮 Pin 球贴边吸附增强 ── */
  function snapPinOrbToEdge(shadow) {
    if (!shadow) return;
    const orb = shadow.querySelector('.mp-pin-orb[data-pin-widget]');
    if (!orb) return;
    const rect = orb.getBoundingClientRect();
    if (!rect.width) return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const margin = 14;
    const centerX = rect.left + rect.width / 2;
    const targetX = centerX < vw / 2 ? margin : Math.max(margin, vw - rect.width - margin);
    const targetY = Math.max(margin, Math.min(vh - rect.height - margin, Math.round(rect.top)));

    orb.classList.add('mp-snapping');
    orb.style.left = targetX + 'px';
    orb.style.top = targetY + 'px';
    setTimeout(() => { orb.classList.remove('mp-snapping'); }, 260);

    try {
      const raw = localStorage.getItem(PIN_KEY);
      const saved = raw ? JSON.parse(raw) : {};
      saved.x = Math.round(targetX);
      saved.y = Math.round(targetY);
      localStorage.setItem(PIN_KEY, JSON.stringify(saved));
    } catch {}
  }

  function computeTopbarSafeTop(anchorRect) {
    const slot = document.getElementById('dsh-hs-topbar-widgets');
    const slotRect = slot && typeof slot.getBoundingClientRect === 'function' ? slot.getBoundingClientRect() : null;
    const bottom = Math.max(
      slotRect && slotRect.bottom > 0 ? slotRect.bottom : 0,
      anchorRect && anchorRect.bottom > 0 ? anchorRect.bottom : 0,
      44,
    );
    return Math.max(54, Math.round(bottom + 10));
  }

  function applyTopbarSafePosition() {
    if (!openedFromTopbar || !popoverHandle || !popoverHandle.shadow) return;
    const shell = popoverHandle.shadow.querySelector('[data-shell]');
    if (!shell || shell.hidden || shell.classList.contains('dragging') || shell.classList.contains('resizing')) return;
    const curTop = parseFloat(shell.style.top);
    if (!Number.isFinite(curTop) || curTop < topbarSafeTop) {
      const vh = window.innerHeight || 800;
      const maxH = Math.max(240, vh - topbarSafeTop - 16);
      shell.style.top = topbarSafeTop + 'px';
      shell.style.maxHeight = maxH + 'px';
    }
  }

  async function ensureUI() {
    if (ui && popoverHandle && popoverHandle.host && document.body.contains(popoverHandle.host)) {
      return ui;
    }
    if (uiPromise) return uiPromise;

    uiPromise = (async () => {
      if (!studioRef || typeof studioRef.loadModuleAssets !== 'function') {
        throw new Error('缺少 studio.loadModuleAssets');
      }
      const loaded = await studioRef.loadModuleAssets(MODULE_ID, { extraCss: EXTRA_SHADOW_CSS });
      if (typeof window.createMindPackUI !== 'function') {
        throw new Error('思维行囊核心脚本未加载');
      }

      const old = document.getElementById(HOST_ID);
      if (old) old.remove();

      if (studioRef.popovers && typeof studioRef.popovers.createHost === 'function') {
        popoverHandle = studioRef.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          layer: 'widget',
          css: loaded.css || '',
          onEscape: () => {
            if (!ui || !ui.isOpen()) return false;
            const handled = ui.handleEscape();
            syncTopbarState();
            if (!ui.isOpen() && popoverHandle && typeof popoverHandle.markClosed === 'function') {
              popoverHandle.markClosed();
            }
            return handled;
          },
        });
      } else {
        const host = document.createElement('div');
        host.id = HOST_ID;
        document.body.appendChild(host);
        const shadow = host.attachShadow({ mode: 'open' });
        const styleEl = document.createElement('style');
        styleEl.textContent = loaded.css || '';
        shadow.appendChild(styleEl);
        const mount = document.createElement('div');
        shadow.appendChild(mount);
        popoverHandle = {
          host,
          shadow,
          mount,
          styleEl,
          bringToFront: () => {},
          destroy: () => host.remove(),
        };
      }

      ui = window.createMindPackUI({
        mount: popoverHandle.mount,
        rpc: moduleRpc,
        onNavigate: navigateConversation,
        onCountsChange: emitCounts,
      });

      // 悬浮 Pin 球拖动松手后平滑贴边吸附
      onOrbPointerUpRef = () => {
        if (!running || !popoverHandle) return;
        const orb = popoverHandle.shadow && popoverHandle.shadow.querySelector('.mp-pin-orb[data-pin-widget]');
        if (!orb) return;
        setTimeout(() => {
          if (running && popoverHandle) snapPinOrbToEdge(popoverHandle.shadow);
        }, 20);
      };
      window.addEventListener('pointerup', onOrbPointerUpRef, true);

      onResizeRef = () => {
        if (running && popoverHandle) snapPinOrbToEdge(popoverHandle.shadow);
      };
      window.addEventListener('resize', onResizeRef);

      // 监听 core.js 内部重绘，确保顶栏打开态不会把 top 重置回 18px 遮住顶栏按钮；一旦用户拖动即交还自由定位
      popoverHandle.shadow.addEventListener('pointerdown', (ev) => {
        const target = ev.target;
        if (target && typeof target.closest === 'function' && target.closest('[data-drag]') && !target.closest('button')) {
          openedFromTopbar = false;
        }
      }, true);
      shellPosObs = new MutationObserver(() => {
        if (running && openedFromTopbar) applyTopbarSafePosition();
      });
      shellPosObs.observe(popoverHandle.mount, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style'],
      });

      syncSkin();
      return ui;
    })().finally(() => {
      uiPromise = null;
    });

    return uiPromise;
  }

  function ensureTopbarStyle() {
    let el = document.getElementById(TOPBAR_STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = TOPBAR_STYLE_ID;
      (document.head || document.documentElement).appendChild(el);
    }
    el.textContent = TOPBAR_BTN_CSS;
  }

  function mountTopbarButton() {
    if (!studioRef || typeof studioRef.getTopbarWidgetSlot !== 'function') return;
    const slot = studioRef.getTopbarWidgetSlot();
    if (!slot) return;
    ensureTopbarStyle();

    const old = document.getElementById(TOPBAR_BTN_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    const btn = document.createElement('button');
    btn.id = TOPBAR_BTN_ID;
    btn.type = 'button';
    btn.setAttribute('data-mp-btn', 'topbar');
    btn.setAttribute('data-hs-widget-btn', MODULE_ID);
    btn.setAttribute('data-action', 'open-mind-pack');
    btn.title = '思维行囊（随手记灵感 / 悬浮球）';
    btn.setAttribute('aria-label', '思维行囊');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = BACKPACK_ICON_SVG + '<span data-mp-badge hidden></span>';
    btn.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (window.__praiseMe && typeof window.__praiseMe.close === 'function') {
        try { window.__praiseMe.close(); } catch {}
      }
      await toggle(btn.getBoundingClientRect(), null);
    });

    // 思维行囊放顶栏挂件位第一位（左侧）
    if (slot.firstChild) slot.insertBefore(btn, slot.firstChild);
    else slot.appendChild(btn);
    topbarBtn = btn;
    syncMountedBadges();
  }

  function renderButtonHtml(opts = {}) {
    const cls = String(opts.className || '').replace(/"/g, '&quot;');
    const actionAttr = opts.extraAttr ? String(opts.extraAttr) : 'data-action="open-mind-pack"';
    const extraStyle = String(
      opts.style || 'position:relative;display:inline-flex;align-items:center;justify-content:center;',
    );
    const cnt = effectiveBadgeCount();
    const badgeHtml = `<span data-mp-badge${cnt > 0 ? '' : ' hidden'} style="position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3px;border-radius:999px;background:var(--acc,var(--ink,#1b1d22));color:var(--on-ink,#fff);font-size:9.5px;font-weight:700;line-height:15px;text-align:center;pointer-events:none;">${cnt > 0 ? cnt : ''}</span>`;
    return `<button type="button" class="${cls}" data-mp-btn="panel" ${actionAttr} title="打开独立思维行囊" aria-label="思维行囊" style="${extraStyle}">${BACKPACK_ICON_SVG}${badgeHtml}</button>`;
  }

  async function open(anchorRect = null, hostRect = null) {
    const inst = await ensureUI();
    syncSkin();
    if (popoverHandle && typeof popoverHandle.markOpen === 'function') popoverHandle.markOpen();
    else if (popoverHandle && typeof popoverHandle.bringToFront === 'function') popoverHandle.bringToFront();
    const isTopbarAnchor = !hostRect && Boolean(!anchorRect || anchorRect.top < 84);
    openedFromTopbar = isTopbarAnchor;
    let openAnchor = anchorRect;
    if (isTopbarAnchor) {
      topbarSafeTop = computeTopbarSafeTop(anchorRect);
      openAnchor = anchorRect
        ? { left: anchorRect.left, right: anchorRect.right, top: topbarSafeTop + 10, bottom: topbarSafeTop + 10 }
        : { left: window.innerWidth - 60, right: window.innerWidth - 16, top: topbarSafeTop + 10, bottom: topbarSafeTop + 10 };
    }
    inst.open(openAnchor, hostRect);
    if (isTopbarAnchor) {
      applyTopbarSafePosition();
      requestAnimationFrame(() => applyTopbarSafePosition());
    }
    syncTopbarState();
  }

  function close() {
    openedFromTopbar = false;
    if (ui) ui.close();
    if (popoverHandle && typeof popoverHandle.markClosed === 'function') popoverHandle.markClosed();
    syncTopbarState();
  }

  async function toggle(anchorRect = null, hostRect = null) {
    if (ui && ui.isOpen()) {
      close();
      return;
    }
    await open(anchorRect, hostRect);
  }

  async function pin() {
    const inst = await ensureUI();
    syncSkin();
    inst.setPinned(true);
  }

  async function addNote(payload = {}) {
    await ensureUI().catch(() => {});
    const res = await moduleRpc('note_add', Object.assign({ source: 'plugin', client: 'dsh' }, payload));
    if (res && res.ok) {
      if (res.counts) emitCounts(res.counts);
      if (ui) ui.refreshNotes();
    }
    return res;
  }

  async function refreshCounts() {
    if (!running) return;
    const res = await moduleRpc('health', {}).catch(() => null);
    if (res && res.ok && res.counts) {
      emitCounts(res.counts);
    }
  }

  function exportGlobalApi() {
    window.__mindPack = {
      codeHash: 'dsh-v1',
      hostId: HOST_ID,
      iconSvg: BACKPACK_ICON_SVG,
      renderButtonHtml,
      _onCounts: (c, eventType = '') => {
        emitCounts(c);
        if (eventType && eventType !== 'hello' && ui && (ui.isOpen() || ui.isPinned())) {
          ui.refreshNotes();
        }
      },
      getCounts: () => Object.assign({}, counts),
      getVisibleBadgeCount: () => effectiveBadgeCount(),
      clearBadge: () => {
        writeMutedCount(Number(counts && counts.active_notes || 0));
        syncMountedBadges();
        try {
          window.dispatchEvent(new CustomEvent('mind-pack:counts', { detail: counts }));
        } catch {}
        return { ok: true, visible: 0, active_notes: Number(counts && counts.active_notes || 0) };
      },
      open: (anchorRect = null, hostRect = null) => { open(anchorRect, hostRect).catch(() => {}); },
      close,
      toggle: (anchorRect = null, hostRect = null) => { toggle(anchorRect, hostRect).catch(() => {}); },
      pin: () => { pin().catch(() => {}); },
      add: addNote,
      isOpen: () => Boolean(ui && ui.isOpen()),
      stop,
    };
  }

  async function start(ctx) {
    if (running) return;
    running = true;
    ctxRef = ctx || null;
    studioRef = (ctx && ctx.studio) || window.__DSH_HARNESS_STUDIO__ || null;

    if (window.HarnessThemeBus) {
      if (ctx && ctx.themeState) {
        window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
      }
      window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
        moduleRpc('theme_update', payload).then((res) => {
          if (res && res.ok && res.theme && window.HarnessThemeBus) {
            window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
          }
        }).catch(() => {});
      });
      unsubTheme = window.HarnessThemeBus.subscribe(() => {
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
      });
    }

    if (studioRef && typeof studioRef.subscribeHostTheme === 'function') {
      unsubHostTheme = studioRef.subscribeHostTheme(() => syncSkin());
    }
    if (studioRef && typeof studioRef.on === 'function') {
      unsubCounts = studioRef.on('counts', (ev) => {
        if (ev && ev.moduleId === MODULE_ID && ev.counts) {
          emitCounts(ev.counts);
          if (ui && (ui.isOpen() || ui.isPinned())) ui.refreshNotes();
        }
      });
    }

    onKeyDownRef = (e) => {
      if (e.key === 'Escape' && ui && ui.isOpen()) {
        if (ui.handleEscape()) {
          e.preventDefault();
          e.stopPropagation();
          syncTopbarState();
        }
      }
    };
    onPointerDownRef = (e) => {
      if (!ui || !ui.isOpen() || ui.isPinned()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      if (path.some((el) => el && el.id === HOST_ID)) return;
      if (path.some((el) => el && el.getAttribute && (
        el.hasAttribute('data-mp-btn') ||
        el.getAttribute('data-action') === 'open-mind-pack' ||
        el.getAttribute('data-act') === 'open-mind-pack' ||
        el.getAttribute('data-action') === 'open_mind_pack'
      ))) return;
      close();
    };
    window.addEventListener('keydown', onKeyDownRef, true);
    window.addEventListener('pointerdown', onPointerDownRef, true);

    exportGlobalApi();
    mountTopbarButton();

    // 若用户之前钉住了悬浮 Pin 球，启动后立即挂载出来跨页面常驻
    let wasPinned = false;
    try {
      const savedPin = JSON.parse(localStorage.getItem(PIN_KEY) || '{}');
      wasPinned = Boolean(savedPin && savedPin.pinned);
    } catch {}
    if (wasPinned) {
      ensureUI().catch(() => {});
    }

    refreshCounts();
    pollTimer = setInterval(() => {
      if (running && !document.hidden) refreshCounts();
    }, 20000);

    try {
      window.dispatchEvent(new CustomEvent('mind-pack:ready', { detail: counts }));
    } catch {}
  }

  function stop() {
    if (!running) return;
    running = false;
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (unsubTheme) { try { unsubTheme(); } catch {} unsubTheme = null; }
    if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
    if (unsubCounts) { try { unsubCounts(); } catch {} unsubCounts = null; }
    if (window.HarnessThemeBus) window.HarnessThemeBus.registerModulePersister(MODULE_ID, null);
    if (onKeyDownRef) { window.removeEventListener('keydown', onKeyDownRef, true); onKeyDownRef = null; }
    if (onPointerDownRef) { window.removeEventListener('pointerdown', onPointerDownRef, true); onPointerDownRef = null; }
    if (onOrbPointerUpRef) { window.removeEventListener('pointerup', onOrbPointerUpRef, true); onOrbPointerUpRef = null; }
    if (onResizeRef) { window.removeEventListener('resize', onResizeRef); onResizeRef = null; }
    if (shellPosObs) { shellPosObs.disconnect(); shellPosObs = null; }
    openedFromTopbar = false;
    if (topbarBtn && topbarBtn.parentNode) topbarBtn.parentNode.removeChild(topbarBtn);
    topbarBtn = null;
    const styleEl = document.getElementById(TOPBAR_STYLE_ID);
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    if (popoverHandle && typeof popoverHandle.destroy === 'function') {
      try { popoverHandle.destroy(); } catch {}
    }
    popoverHandle = null;
    ui = null;
    if (window.__mindPack && window.__mindPack.hostId === HOST_ID) {
      delete window.__mindPack;
    }
  }

  const adapter = {
    id: MODULE_ID,
    mountType: 'widget',
    start,
    stop,
    open: (opts) => open(opts && opts.anchorRect, opts && opts.hostRect),
    close,
    toggle: (opts) => toggle(opts && opts.anchorRect, opts && opts.hostRect),
    isOpen: () => Boolean(ui && ui.isOpen()),
    onThemeChange: () => syncSkin(),
  };

  if (window.__DSH_HARNESS_STUDIO__ && typeof window.__DSH_HARNESS_STUDIO__.registerModule === 'function') {
    window.__DSH_HARNESS_STUDIO__.registerModule(MODULE_ID, adapter);
  }
})();
