/* Harness Studio for DeepSeek Harness — 统一 Shadow DOM 悬浮弹窗与窗口管理器
   提供两种模式：
   1) createHost(moduleId, opts)：轻托管模式，专门承接原版自带拖拽/缩放逻辑的 6 个模块 core.js，
      提供统一 Shadow DOM 宿主、z-index 多弹窗点击置顶栈、全局 ESC 按栈关闭、主题同步与卸载清理。
   2) createWindow(moduleId, opts)：标准浮窗模式，自带可拖拽标题栏、八方向/右下角缩放、
      HarnessLayout 几何适配与 localStorage 位置尺寸记忆、视口边界防溢出。 */
(function (root) {
  'use strict';

  const studio = root.__DSH_HARNESS_STUDIO__;
  if (!studio) return;

  const GEOM_STORAGE_PREFIX = 'dsh_hs_popover_geom_v1:';
  const Z_BASE_PANEL = 2147483000;
  const Z_BASE_WIDGET = 2147483030;
  const Z_MAX = 2147483540;

  let topZ = Z_BASE_PANEL;
  const hosts = new Map();     // moduleId -> entry
  const openStack = [];        // moduleId[]，栈顶为最近聚焦弹窗
  let globalListenersBound = false;

  function loadGeom(moduleId) {
    try {
      const raw = root.localStorage?.getItem(GEOM_STORAGE_PREFIX + moduleId);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return obj && typeof obj === 'object' ? obj : null;
    } catch {
      return null;
    }
  }

  function saveGeom(moduleId, geom) {
    try {
      if (!geom) {
        root.localStorage?.removeItem(GEOM_STORAGE_PREFIX + moduleId);
        return;
      }
      root.localStorage?.setItem(GEOM_STORAGE_PREFIX + moduleId, JSON.stringify(geom));
    } catch {}
  }

  function pushToStack(moduleId) {
    const idx = openStack.indexOf(moduleId);
    if (idx >= 0) openStack.splice(idx, 1);
    openStack.push(moduleId);
  }

  function removeFromStack(moduleId) {
    const idx = openStack.indexOf(moduleId);
    if (idx >= 0) openStack.splice(idx, 1);
  }

  function bringToFront(moduleId) {
    const entry = hosts.get(moduleId);
    if (!entry || !entry.host) return topZ;
    const minBase = entry.layer === 'widget' ? Z_BASE_WIDGET : Z_BASE_PANEL;
    topZ = Math.min(Z_MAX, Math.max(topZ + 1, minBase));
    entry.host.style.zIndex = String(topZ);
    // 兼容原版 core.css 内写死固定 z-index 的 .pop / .panel / .mp-pop 等内部壳层
    try {
      entry.shadow?.host?.style?.setProperty('--z-panel', String(topZ));
      entry.shadow?.host?.style?.setProperty('--z-pack', String(topZ));
      entry.shadow?.host?.style?.setProperty('--z-bear', String(topZ));
    } catch {}
    pushToStack(moduleId);
    return topZ;
  }

  function onGlobalKeyDown(e) {
    if (e.key !== 'Escape') return;
    // 若总控中心模态弹窗正打开，让它先处理 ESC
    if (studio.settings && typeof studio.settings.isModalOpen === 'function' && studio.settings.isModalOpen()) {
      studio.settings.closeModal();
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    // 从 z-index 栈顶向下找第一个打开的弹窗响应 ESC
    for (let i = openStack.length - 1; i >= 0; i--) {
      const id = openStack[i];
      const entry = hosts.get(id);
      if (!entry) continue;
      if (typeof entry.onEscape === 'function') {
        const handled = entry.onEscape(e);
        if (handled === 'passthrough') {
          return;
        }
        if (handled !== false) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
      }
      const mod = studio.getModule(id);
      if (mod && typeof mod.isOpen === 'function' && mod.isOpen() && typeof mod.close === 'function') {
        mod.close();
        removeFromStack(id);
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    }
  }

  function ensureGlobalListeners() {
    if (globalListenersBound) return;
    globalListenersBound = true;
    root.addEventListener('keydown', onGlobalKeyDown, true);
  }

  function removeGlobalListeners() {
    if (!globalListenersBound) return;
    globalListenersBound = false;
    root.removeEventListener('keydown', onGlobalKeyDown, true);
  }

  /**
   * 轻托管 Shadow DOM 宿主容器（专供原版 core.js 1:1 挂载）
   */
  function createHost(moduleId, opts = {}) {
    const id = String(moduleId || '').trim();
    if (!id) throw new Error('createHost 需要 moduleId');
    ensureGlobalListeners();

    const existing = hosts.get(id);
    if (existing) existing.destroy();

    const domId = opts.id || `dsh-hs-host-${id}`;
    const stale = document.getElementById(domId);
    if (stale) stale.remove();

    const layer = opts.layer || 'panel';
    const host = document.createElement('div');
    host.id = domId;
    host.setAttribute('data-hs-popover-host', '1');
    host.setAttribute('data-hs-module', id);
    const baseZ = Number(opts.zBase) || (layer === 'widget' ? Z_BASE_WIDGET : Z_BASE_PANEL);
    // 遵循 macOS Electron 顶栏拖动区铁律：宿主容器使用 0x0 零尺寸锚点，绝不用 inset:0 铺满视口，
    // 避免 pointer-events:none 的全屏层吞掉标题栏 -webkit-app-region:drag 的拖拽与双击放大缩小。
    host.style.cssText = opts.hostCssText || `position:fixed;top:0;left:0;width:0;height:0;overflow:visible;z-index:${baseZ};pointer-events:none;`;
    document.body.appendChild(host);

    const shadow = host.attachShadow({ mode: 'open' });
    const styleEl = document.createElement('style');
    styleEl.textContent = String(opts.css || '');
    shadow.appendChild(styleEl);

    const mount = document.createElement('div');
    mount.setAttribute('data-hs-mount', id);
    shadow.appendChild(mount);

    const onPointerDown = () => bringToFront(id);
    shadow.addEventListener('pointerdown', onPointerDown, true);

    const entry = {
      id,
      layer,
      host,
      shadow,
      mount,
      styleEl,
      onEscape: typeof opts.onEscape === 'function' ? opts.onEscape : null,
      setCss(nextCss) {
        styleEl.textContent = String(nextCss || '');
      },
      bringToFront: () => bringToFront(id),
      markOpen: () => bringToFront(id),
      markClosed: () => removeFromStack(id),
      destroy() {
        removeFromStack(id);
        try { shadow.removeEventListener('pointerdown', onPointerDown, true); } catch {}
        try { host.remove(); } catch {}
        if (hosts.get(id) === entry) hosts.delete(id);
      },
    };

    hosts.set(id, entry);
    return entry;
  }

  /**
   * 标准可拖拽/缩放 Shadow DOM 弹窗窗口（当模块不自带窗口壳时使用）
   */
  function createWindow(moduleId, opts = {}) {
    const id = String(moduleId || '').trim();
    const layout = root.HarnessLayout;
    const extraCss = [
      '.dsh-win{position:fixed;pointer-events:auto;display:flex;flex-direction:column;overflow:hidden;border-radius:var(--r-shell,22px);box-shadow:var(--sh-shell);}',
      '.dsh-win[hidden]{display:none !important;}',
      '.dsh-win__bar{cursor:grab;user-select:none;}',
      '.dsh-win__bar:active{cursor:grabbing;}',
      '.dsh-win__resize{position:absolute;z-index:12;}',
      '.dsh-win__resize--e{top:10px;right:0;bottom:14px;width:6px;cursor:ew-resize;}',
      '.dsh-win__resize--s{left:10px;right:14px;bottom:0;height:6px;cursor:ns-resize;}',
      '.dsh-win__resize--w{top:10px;left:0;bottom:14px;width:6px;cursor:ew-resize;}',
      '.dsh-win__resize--se{right:0;bottom:0;width:14px;height:14px;cursor:nwse-resize;}',
    ].join('\n');

    const hostEntry = createHost(id, {
      id: opts.id,
      layer: opts.layer || 'panel',
      css: studio.buildShadowCss(opts.css || '', extraCss),
      onEscape: () => {
        if (!isOpen) return false;
        close();
        return true;
      },
    });

    const win = document.createElement('section');
    win.className = 'h-root h-glass h-glass--shell h-panel dsh-win';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', opts.title || id);
    win.hidden = true;

    const bodyMount = document.createElement('div');
    bodyMount.style.cssText = 'display:contents;';
    win.appendChild(bodyMount);

    ['e', 's', 'w', 'se'].forEach((dir) => {
      const handle = document.createElement('div');
      handle.className = `dsh-win__resize dsh-win__resize--${dir}`;
      handle.setAttribute('data-resize-dir', dir);
      win.appendChild(handle);
    });

    const grip = document.createElement('div');
    grip.className = 'h-panel__grip';
    grip.setAttribute('data-resize-dir', 'se');
    win.appendChild(grip);

    hostEntry.mount.appendChild(win);

    let isOpen = false;
    let savedGeom = loadGeom(id) || {};
    let dragState = null;

    function applyGeometry() {
      const geom = layout && typeof layout.resolvePanelGeom === 'function'
        ? layout.resolvePanelGeom(id, {
            saved: savedGeom,
            defaultW: opts.defaultW || 680,
            defaultH: opts.defaultH || 620,
            minW: opts.minW || 420,
            minH: opts.minH || 340,
            autoHeight: Boolean(opts.autoHeight),
            getAnchorRect: opts.getAnchorRect,
          })
        : {
            left: Math.max(12, Math.min(savedGeom.x ?? 260, root.innerWidth - (savedGeom.w || 680) - 12)),
            top: Math.max(12, Math.min(savedGeom.y ?? 24, root.innerHeight - 360)),
            w: savedGeom.w || opts.defaultW || 680,
            h: savedGeom.h || opts.defaultH || 620,
            autoHeight: false,
            maxH: root.innerHeight - 36,
          };
      if (layout && typeof layout.applyAdaptiveGeom === 'function') {
        layout.applyAdaptiveGeom(win, geom);
      } else {
        win.style.left = `${geom.left}px`;
        win.style.top = `${geom.top}px`;
        win.style.width = `${geom.w}px`;
        win.style.height = `${geom.h}px`;
      }
    }

    function syncTheme() {
      if (root.HarnessThemeBus && typeof root.HarnessThemeBus.applyToElements === 'function') {
        root.HarnessThemeBus.applyToElements(win, id);
      }
    }

    function onWinPointerDown(e) {
      bringToFront(id);
      const target = e.target;
      if (!target || typeof target.closest !== 'function') return;

      const resizeEl = target.closest('[data-resize-dir]');
      if (resizeEl) {
        const dir = resizeEl.getAttribute('data-resize-dir') || 'se';
        const r = win.getBoundingClientRect();
        dragState = {
          mode: 'resize',
          dir,
          startX: e.clientX,
          startY: e.clientY,
          left: r.left,
          top: r.top,
          w: r.width,
          h: r.height,
        };
        e.preventDefault();
        return;
      }

      const bar = target.closest('.dsh-win__bar, .h-panel__bar');
      if (bar && !target.closest('button, a, input, textarea, [role="button"]')) {
        const r = win.getBoundingClientRect();
        dragState = {
          mode: 'move',
          startX: e.clientX,
          startY: e.clientY,
          left: r.left,
          top: r.top,
          w: r.width,
          h: r.height,
        };
        e.preventDefault();
      }
    }

    function onWindowPointerMove(e) {
      if (!dragState) return;
      const vw = root.innerWidth || 1280;
      const vh = root.innerHeight || 800;
      const pad = 12;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (dragState.mode === 'move') {
        const nx = Math.max(pad, Math.min(vw - dragState.w - pad, Math.round(dragState.left + dx)));
        const ny = Math.max(pad, Math.min(vh - 60, Math.round(dragState.top + dy)));
        win.style.left = `${nx}px`;
        win.style.top = `${ny}px`;
        savedGeom = { ...savedGeom, x: nx, y: ny, userDragged: true };
      } else {
        const minW = opts.minW || 420;
        const minH = opts.minH || 340;
        let nl = dragState.left;
        let nw = dragState.w;
        let nh = dragState.h;
        if (dragState.dir.includes('e')) {
          nw = Math.max(minW, Math.min(vw - nl - pad, Math.round(dragState.w + dx)));
        }
        if (dragState.dir.includes('w')) {
          const maxShift = dragState.w - minW;
          const shift = Math.max(pad - dragState.left, Math.min(maxShift, Math.round(dx)));
          nl = dragState.left + shift;
          nw = dragState.w - shift;
        }
        if (dragState.dir.includes('s')) {
          nh = Math.max(minH, Math.min(vh - dragState.top - pad, Math.round(dragState.h + dy)));
        }
        win.removeAttribute('data-auto-height');
        win.style.left = `${nl}px`;
        win.style.width = `${nw}px`;
        win.style.height = `${nh}px`;
        savedGeom = { ...savedGeom, x: nl, y: dragState.top, w: nw, h: nh, manualH: true };
      }
    }

    function onWindowPointerUp() {
      if (!dragState) return;
      dragState = null;
      saveGeom(id, savedGeom);
    }

    function onWindowResize() {
      if (isOpen) applyGeometry();
    }

    win.addEventListener('pointerdown', onWinPointerDown);
    root.addEventListener('pointermove', onWindowPointerMove);
    root.addEventListener('pointerup', onWindowPointerUp);
    root.addEventListener('resize', onWindowResize);

    const unsubTheme = studio.subscribeHostTheme(() => syncTheme());

    function open() {
      if (isOpen) {
        bringToFront(id);
        return;
      }
      isOpen = true;
      win.hidden = false;
      syncTheme();
      applyGeometry();
      bringToFront(id);
      if (typeof opts.onOpenChange === 'function') opts.onOpenChange(true);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      win.hidden = true;
      removeFromStack(id);
      if (typeof opts.onOpenChange === 'function') opts.onOpenChange(false);
    }

    function toggle() {
      if (isOpen) close();
      else open();
    }

    function destroy() {
      unsubTheme();
      win.removeEventListener('pointerdown', onWinPointerDown);
      root.removeEventListener('pointermove', onWindowPointerMove);
      root.removeEventListener('pointerup', onWindowPointerUp);
      root.removeEventListener('resize', onWindowResize);
      hostEntry.destroy();
    }

    return {
      host: hostEntry.host,
      shadow: hostEntry.shadow,
      windowEl: win,
      mount: bodyMount,
      open,
      close,
      toggle,
      isOpen: () => isOpen,
      bringToFront: () => bringToFront(id),
      syncTheme,
      applyGeometry,
      destroy,
    };
  }

  function closeAll(exceptId) {
    for (const id of Array.from(openStack)) {
      if (exceptId && id === exceptId) continue;
      const mod = studio.getModule(id);
      if (mod && typeof mod.isOpen === 'function' && mod.isOpen() && typeof mod.close === 'function') {
        try { mod.close(); } catch {}
      }
      removeFromStack(id);
    }
  }

  function destroyAll() {
    for (const entry of Array.from(hosts.values())) {
      try { entry.destroy(); } catch {}
    }
    hosts.clear();
    openStack.length = 0;
    removeGlobalListeners();
  }

  studio.popovers = {
    createHost,
    createWindow,
    bringToFront,
    closeAll,
    destroyAll,
    loadGeom,
    saveGeom,
    getHost: (id) => hosts.get(id) || null,
    getOpenIds: () => Array.from(openStack),
  };
})(typeof window !== 'undefined' ? window : globalThis);
