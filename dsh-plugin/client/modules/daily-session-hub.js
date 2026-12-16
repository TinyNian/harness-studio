/* Harness Studio DSH Client Module — daily-session-hub（任务管理 1:1 适配器） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'daily-session-hub';
  const HOST_ID = 'daily-session-hub-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-daily-session-hub';
  const DRAFT_SENTINEL = '__dsh_draft__';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function isProtectedNavOrWidget(path) {
    for (const node of path) {
      if (!node || node === window || node === document) continue;
      if (node.nodeType === 1) {
        const tid = node.getAttribute?.('data-testid') || '';
        if (tid === NAV_TEST_ID) return true;
        const modAttr = node.getAttribute?.('data-module-id') || node.getAttribute?.('data-dsh-hs-module') || '';
        if (modAttr === MODULE_ID) return true;
        const id = String(node.id || '').toLowerCase();
        if (id === 'mind-pack-host' || id === 'praise-me-host' || id.includes('mind-pack') || id.includes('praise-me')) {
          return true;
        }
        const pluginAttr = String(node.getAttribute?.('data-plugin') || '').toLowerCase();
        if (pluginAttr === 'mind-pack' || pluginAttr === 'praise-me') return true;
      }
    }
    return false;
  }

  /* ───────── 1:1 复刻 file:// 链接路径复制与 Finder 打开增强器 ───────── */
  function createFileLinkCopyEnhancer(getRpc, isDarkFn) {
    const STYLE_ID = 'dsh-file-link-copy-style';
    const COPY_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 5.5V3.9A1.4 1.4 0 0 0 9.1 2.5H3.9A1.4 1.4 0 0 0 2.5 3.9v5.2a1.4 1.4 0 0 0 1.4 1.4h1.6"/></svg>';
    const FOLDER_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 4.4A1.4 1.4 0 0 1 3.6 3h2.7l1.3 1.5h4.8a1.4 1.4 0 0 1 1.4 1.4v5.7A1.4 1.4 0 0 1 12.4 13H3.6a1.4 1.4 0 0 1-1.4-1.4V4.4Z"/></svg>';
    const CHECK_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.8"/></svg>';
    const WARN_ICON = '<svg class="dsh-flc-ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M8 5.2v3.3"/><circle cx="8" cy="10.9" r="0.5" fill="currentColor" stroke="none"/></svg>';
    const EXCLUDE_SELECTOR = '[data-testid="sidebar-navigation-items"], nav, aside, #daily-session-hub-popover-host, #mind-pack-host, #praise-me-host, [data-dsh-file-copy]';

    let active = false;
    let styleEl = null;
    let hoverBtn = null;
    let ctxMenu = null;
    let ctxCopyItem = null;
    let ctxRevealItem = null;
    let toastEl = null;
    let currentLink = null;
    let currentPath = '';
    let ctxPath = '';
    let hideTimer = null;
    let toastTimer = null;

    function isDarkSurface() {
      if (typeof isDarkFn === 'function') return Boolean(isDarkFn());
      try {
        const bg = getComputedStyle(document.body).backgroundColor || '';
        const m = bg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
        if (m) {
          const lum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
          return lum < 128;
        }
      } catch {}
      return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    function applyTheme(el) {
      if (!el) return;
      el.setAttribute('data-theme', isDarkSurface() ? 'dark' : 'light');
    }

    function extractLocalPath(el) {
      if (!el || el.nodeType !== 1) return '';
      const raw = (el.getAttribute('data-uri') || (el.tagName === 'A' ? el.getAttribute('href') : '') || '').trim();
      if (!/^file:\/\//i.test(raw)) return '';
      let pathStr = raw.replace(/^file:\/\/(?:localhost)?/i, '');
      pathStr = pathStr.split('#')[0].split('?')[0];
      try { pathStr = decodeURIComponent(pathStr); } catch {}
      if (/^\/[a-zA-Z]:\//.test(pathStr)) pathStr = pathStr.slice(1);
      if (!pathStr || (!pathStr.startsWith('/') && !/^[a-zA-Z]:\//.test(pathStr))) return '';
      return pathStr;
    }

    function resolveFileLink(target) {
      if (!target || target.nodeType !== 1) return null;
      if (typeof target.getRootNode === 'function' && target.getRootNode() !== document) return null;
      const el = target.closest('[data-uri], a[href]');
      if (!el || el.getRootNode() !== document) return null;
      if (el.closest(EXCLUDE_SELECTOR)) return null;
      const localPath = extractLocalPath(el);
      if (!localPath) return null;
      return { el, localPath };
    }

    async function copyText(text) {
      if (!text) return false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {}
      const prevActive = document.activeElement;
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
      document.body.appendChild(ta);
      let ok = false;
      try {
        ta.focus({ preventScroll: true });
        ta.select();
        ta.setSelectionRange(0, text.length);
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      } finally {
        ta.remove();
        if (prevActive && typeof prevActive.focus === 'function') {
          try { prevActive.focus({ preventScroll: true }); } catch {}
        }
      }
      return ok;
    }

    function clearHideTimer() {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    }
    function hideHoverBtn() {
      clearHideTimer();
      currentLink = null;
      currentPath = '';
      if (hoverBtn) hoverBtn.style.display = 'none';
    }
    function scheduleHideHoverBtn(delay = 180) {
      clearHideTimer();
      hideTimer = setTimeout(() => { hideTimer = null; hideHoverBtn(); }, delay);
    }
    function hideCtxMenu() {
      ctxPath = '';
      if (ctxMenu) ctxMenu.style.display = 'none';
    }

    function showToast(x, y, text = '已复制路径', opts = {}) {
      if (!toastEl) return;
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
      const isError = Boolean(opts.error);
      const duration = Number(opts.duration || (isError ? 2000 : 1200));
      applyTheme(toastEl);
      toastEl.setAttribute('data-tone', isError ? 'error' : 'ok');
      toastEl.innerHTML = isError ? WARN_ICON : CHECK_ICON;
      const span = document.createElement('span');
      span.textContent = String(text || '');
      toastEl.appendChild(span);
      toastEl.style.display = 'inline-flex';
      toastEl.style.opacity = '0';
      const rect = toastEl.getBoundingClientRect();
      const pad = 10;
      const left = Math.max(pad, Math.min(x - rect.width / 2, window.innerWidth - rect.width - pad));
      const top = Math.max(pad, Math.min(y - rect.height - 12, window.innerHeight - rect.height - pad));
      toastEl.style.left = `${Math.round(left)}px`;
      toastEl.style.top = `${Math.round(top)}px`;
      toastEl.style.opacity = '1';
      toastTimer = setTimeout(() => {
        toastTimer = null;
        if (toastEl) { toastEl.style.opacity = '0'; toastEl.style.display = 'none'; }
      }, duration);
    }

    function positionHoverBtn(linkEl) {
      if (!hoverBtn || !linkEl) return;
      const rect = linkEl.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) { hideHoverBtn(); return; }
      applyTheme(hoverBtn);
      hoverBtn.style.display = 'inline-flex';
      const btnRect = hoverBtn.getBoundingClientRect();
      const pad = 8;
      let left = rect.right + 4;
      let top = rect.top + (rect.height - btnRect.height) / 2;
      if (left + btnRect.width > window.innerWidth - pad) {
        left = Math.min(rect.right - btnRect.width, window.innerWidth - btnRect.width - pad);
        top = rect.top - btnRect.height - 3;
        if (top < pad) top = rect.bottom + 3;
      }
      left = Math.max(pad, Math.min(left, window.innerWidth - btnRect.width - pad));
      top = Math.max(pad, Math.min(top, window.innerHeight - btnRect.height - pad));
      hoverBtn.style.left = `${Math.round(left)}px`;
      hoverBtn.style.top = `${Math.round(top)}px`;
    }

    function showCtxMenu(x, y, localPath) {
      if (!ctxMenu || !ctxCopyItem || !ctxRevealItem) return;
      hideHoverBtn();
      ctxPath = localPath;
      applyTheme(ctxMenu);
      ctxCopyItem.title = localPath;
      ctxRevealItem.title = localPath;
      ctxMenu.style.display = 'flex';
      const rect = ctxMenu.getBoundingClientRect();
      const pad = 8;
      const left = Math.max(pad, Math.min(x + 2, window.innerWidth - rect.width - pad));
      const top = Math.max(pad, Math.min(y + 2, window.innerHeight - rect.height - pad));
      ctxMenu.style.left = `${Math.round(left)}px`;
      ctxMenu.style.top = `${Math.round(top)}px`;
    }

    function onMouseOver(e) {
      if (!active) return;
      if (hoverBtn && (e.target === hoverBtn || hoverBtn.contains(e.target))) { clearHideTimer(); return; }
      if (ctxMenu && ctxMenu.style.display !== 'none') return;
      const hit = resolveFileLink(e.target);
      if (!hit) return;
      clearHideTimer();
      currentLink = hit.el;
      currentPath = hit.localPath;
      hoverBtn.title = `复制路径：${hit.localPath}`;
      positionHoverBtn(hit.el);
    }
    function onMouseOut(e) {
      if (!active) return;
      const rel = e.relatedTarget;
      if (hoverBtn && rel && (rel === hoverBtn || hoverBtn.contains(rel))) return;
      if (currentLink && rel && (rel === currentLink || currentLink.contains(rel))) return;
      if (currentLink) scheduleHideHoverBtn(180);
    }
    function onContextMenu(e) {
      if (!active) return;
      const sel = window.getSelection ? String(window.getSelection().toString() || '').trim() : '';
      if (sel) return;
      const hit = resolveFileLink(e.target);
      if (!hit) { hideCtxMenu(); return; }
      e.preventDefault();
      e.stopPropagation();
      showCtxMenu(e.clientX, e.clientY, hit.localPath);
    }
    function onPointerDown(e) {
      if (!active) return;
      if (ctxMenu && ctxMenu.style.display !== 'none') {
        if (e.target === ctxMenu || ctxMenu.contains(e.target)) return;
        hideCtxMenu();
      }
    }
    function onKeyDownLocal(e) {
      if (!active) return;
      if (e.key === 'Escape') {
        if (ctxMenu && ctxMenu.style.display !== 'none') {
          hideCtxMenu();
          e.preventDefault();
          e.stopPropagation();
        } else if (hoverBtn && hoverBtn.style.display !== 'none') {
          hideHoverBtn();
        }
      }
    }
    function onViewportChange() {
      if (!active) return;
      hideHoverBtn();
      hideCtxMenu();
    }

    function ensureElements() {
      document.getElementById(STYLE_ID)?.remove();
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ID;
      styleEl.textContent = [
        '.dsh-flc-btn,.dsh-flc-menu,.dsh-flc-toast{position:fixed;z-index:2147483000;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;}',
        '.dsh-flc-btn{display:none;align-items:center;justify-content:center;gap:3px;height:22px;padding:0 6px;border-radius:6px;border:1px solid rgba(15,23,42,.12);background:rgba(255,255,255,.88);color:#334155;font-size:11px;font-weight:500;line-height:1;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(15,23,42,.10);transition:background-color .12s ease,color .12s ease,transform .12s ease;}',
        '.dsh-flc-btn:hover{background:rgba(255,255,255,.98);color:#0f172a;transform:translateY(-0.5px);}',
        '.dsh-flc-btn[data-theme="dark"]{border-color:rgba(255,255,255,.14);background:rgba(30,32,38,.86);color:#e2e8f0;box-shadow:0 2px 10px rgba(0,0,0,.35);}',
        '.dsh-flc-btn[data-theme="dark"]:hover{background:rgba(44,47,56,.96);color:#fff;}',
        '.dsh-flc-menu{display:none;flex-direction:column;gap:2px;min-width:148px;padding:4px;border-radius:9px;border:1px solid rgba(15,23,42,.12);background:rgba(255,255,255,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 8px 24px rgba(15,23,42,.14);}',
        '.dsh-flc-menu[data-theme="dark"]{border-color:rgba(255,255,255,.14);background:rgba(28,30,36,.92);box-shadow:0 10px 28px rgba(0,0,0,.45);}',
        '.dsh-flc-item{display:flex;align-items:center;gap:6px;width:100%;padding:6px 9px;border:0;border-radius:6px;background:transparent;color:#1e293b;font-size:12.5px;font-weight:500;line-height:1.2;text-align:left;cursor:pointer;white-space:nowrap;transition:background-color .1s ease;}',
        '.dsh-flc-item:hover{background:rgba(15,23,42,.07);}',
        '.dsh-flc-menu[data-theme="dark"] .dsh-flc-item{color:#f1f5f9;}',
        '.dsh-flc-menu[data-theme="dark"] .dsh-flc-item:hover{background:rgba(255,255,255,.10);}',
        '.dsh-flc-toast{display:none;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;border:1px solid rgba(15,23,42,.10);background:rgba(255,255,255,.90);color:#0f172a;font-size:12px;font-weight:500;line-height:1.2;pointer-events:none;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 4px 16px rgba(15,23,42,.12);transition:opacity .15s ease;}',
        '.dsh-flc-toast[data-theme="dark"]{border-color:rgba(255,255,255,.14);background:rgba(28,30,36,.90);color:#f8fafc;box-shadow:0 6px 18px rgba(0,0,0,.42);}',
        '.dsh-flc-toast[data-tone="error"]{color:#b91c1c;border-color:rgba(185,28,28,.22);}',
        '.dsh-flc-toast[data-theme="dark"][data-tone="error"]{color:#fca5a5;border-color:rgba(252,165,165,.26);}',
        '.dsh-flc-ico{width:12px;height:12px;flex:none;}',
      ].join('');
      document.head.appendChild(styleEl);

      for (const node of document.querySelectorAll('[data-dsh-file-copy]')) node.remove();

      hoverBtn = document.createElement('button');
      hoverBtn.type = 'button';
      hoverBtn.className = 'dsh-flc-btn';
      hoverBtn.setAttribute('data-dsh-file-copy', 'btn');
      hoverBtn.setAttribute('aria-label', '复制本地路径');
      hoverBtn.innerHTML = `${COPY_ICON}<span>复制路径</span>`;
      hoverBtn.addEventListener('mouseenter', clearHideTimer);
      hoverBtn.addEventListener('mouseleave', () => scheduleHideHoverBtn(160));
      hoverBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      hoverBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const targetPath = currentPath;
        const x = e.clientX || (hoverBtn.getBoundingClientRect().left + 20);
        const y = e.clientY || hoverBtn.getBoundingClientRect().top;
        hideHoverBtn();
        if (!targetPath) return;
        const ok = await copyText(targetPath);
        if (ok) showToast(x, y, '已复制路径');
      });
      document.body.appendChild(hoverBtn);

      ctxMenu = document.createElement('div');
      ctxMenu.className = 'dsh-flc-menu';
      ctxMenu.setAttribute('data-dsh-file-copy', 'menu');
      ctxMenu.setAttribute('role', 'menu');

      ctxCopyItem = document.createElement('button');
      ctxCopyItem.type = 'button';
      ctxCopyItem.className = 'dsh-flc-item';
      ctxCopyItem.setAttribute('role', 'menuitem');
      ctxCopyItem.setAttribute('data-action', 'copy');
      ctxCopyItem.innerHTML = `${COPY_ICON}<span>复制本地路径</span>`;
      ctxCopyItem.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      ctxCopyItem.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const targetPath = ctxPath;
        const x = e.clientX;
        const y = e.clientY;
        hideCtxMenu();
        if (!targetPath) return;
        const ok = await copyText(targetPath);
        if (ok) showToast(x, y, '已复制路径');
      });

      ctxRevealItem = document.createElement('button');
      ctxRevealItem.type = 'button';
      ctxRevealItem.className = 'dsh-flc-item';
      ctxRevealItem.setAttribute('role', 'menuitem');
      ctxRevealItem.setAttribute('data-action', 'reveal');
      ctxRevealItem.innerHTML = `${FOLDER_ICON}<span>在 Finder 中打开</span>`;
      ctxRevealItem.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); });
      ctxRevealItem.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const targetPath = ctxPath;
        const x = e.clientX;
        const y = e.clientY;
        hideCtxMenu();
        if (!targetPath) return;
        const rpcFn = getRpc();
        const res = rpcFn ? await rpcFn('reveal_file', { path: targetPath }) : { ok: false, error: '后台未就绪' };
        if (res && res.ok) showToast(x, y, '已在 Finder 中打开');
        else showToast(x, y, String(res?.error || '打开 Finder 失败'), { error: true });
      });

      ctxMenu.appendChild(ctxCopyItem);
      ctxMenu.appendChild(ctxRevealItem);
      document.body.appendChild(ctxMenu);

      toastEl = document.createElement('div');
      toastEl.className = 'dsh-flc-toast';
      toastEl.setAttribute('data-dsh-file-copy', 'toast');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }

    function start() {
      if (active) stop();
      active = true;
      ensureElements();
      document.addEventListener('mouseover', onMouseOver, true);
      document.addEventListener('mouseout', onMouseOut, true);
      document.addEventListener('contextmenu', onContextMenu, true);
      window.addEventListener('pointerdown', onPointerDown, true);
      window.addEventListener('keydown', onKeyDownLocal, true);
      window.addEventListener('scroll', onViewportChange, true);
      window.addEventListener('resize', onViewportChange);
      window.addEventListener('blur', onViewportChange);
    }

    function stop() {
      active = false;
      clearHideTimer();
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = null; }
      document.removeEventListener('mouseover', onMouseOver, true);
      document.removeEventListener('mouseout', onMouseOut, true);
      document.removeEventListener('contextmenu', onContextMenu, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDownLocal, true);
      window.removeEventListener('scroll', onViewportChange, true);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('blur', onViewportChange);
      if (styleEl) styleEl.remove();
      if (hoverBtn) hoverBtn.remove();
      if (ctxMenu) ctxMenu.remove();
      if (toastEl) toastEl.remove();
      styleEl = hoverBtn = ctxMenu = ctxCopyItem = ctxRevealItem = toastEl = null;
      currentLink = null;
      currentPath = '';
      ctxPath = '';
    }

    return { start, stop };
  }

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let counts = {};
    let hostHandle = null;
    let ui = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;
    let unsubCountsEvent = null;
    let unsubProgressEvent = null;
    let boundListeners = false;

    const outsideEvents = ['pointerdown', 'mousedown', 'click'];
    const fileLinkCopy = createFileLinkCopyEnhancer(
      () => rpc,
      () => Boolean(studio.isDark ? studio.isDark() : studio.isHostDark?.()),
    );

    function hostSkin() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function timeoutForAction(action) {
      if (action === 'sessions_batch_auto_rename') return 120000;
      if (action === 'session_auto_rename' || action === 'sessions_handoff_create' || action === 'insights_get') return 65000;
      return 45000;
    }

    function navigateConversation(convId) {
      if (!convId || convId === DRAFT_SENTINEL) return;
      if (ui) ui.close();
      studio.openSession?.(String(convId));
    }

    async function launchDshDraft(promptText, title = '') {
      if (ui) ui.close();
      const ret = await Promise.resolve(
        studio.startSession?.(String(promptText || ''), {
          title: String(title || ''),
          whenDraftExists: 'append',
        }),
      ).catch(() => null);
      return extractSessionId(ret);
    }

    async function rpc(action, payload = {}) {
      if (!ctx) return { ok: false, offline: true, error: '模块尚未启动' };

      // 避免将未落库草稿的占位 ID 回写进 notes/carryovers
      if ((action === 'note_update' || action === 'carryover_update') && payload && payload.linked_conversation_id === DRAFT_SENTINEL) {
        return { ok: true, skipped: true };
      }

      const res = await ctx.rpc(action, payload, { timeoutMs: timeoutForAction(action) });

      if ((action === 'start_conversation' || action === 'sessions_handoff_create') && res && res.ok) {
        if (res.mode === 'dsh_draft' || res.mode === 'client_start' || (!res.conversation_id && (res.prompt || payload.prompt))) {
          const prompt = res.prompt || payload.prompt || '';
          const title = res.title || payload.title || '';
          const sid = await launchDshDraft(prompt, title);
          return {
            ...res,
            ok: true,
            conversation_id: sid || DRAFT_SENTINEL,
            mode: res.mode || 'dsh_draft',
          };
        }
      }

      return res || { ok: false, error: '空响应' };
    }

    function onOutsidePress(e) {
      if (!ui || !ui.isOpen()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
      if (isProtectedNavOrWidget(path)) return;
      const hostEl = hostHandle?.host || null;
      if (hostEl && path.includes(hostEl) && typeof ui.containsTarget === 'function' && ui.containsTarget(path[0])) {
        return;
      }
      ui.close();
    }

    function bindGlobalListeners() {
      if (boundListeners) return;
      boundListeners = true;
      for (const type of outsideEvents) window.addEventListener(type, onOutsidePress, true);
    }

    function unbindGlobalListeners() {
      if (!boundListeners) return;
      boundListeners = false;
      for (const type of outsideEvents) window.removeEventListener(type, onOutsidePress, true);
    }

    async function ensureUI() {
      if (disposed) return null;
      if (ui && hostHandle && hostHandle.host && document.body.contains(hostHandle.host)) {
        return ui;
      }
      if (initPromise) return initPromise;

      initPromise = (async () => {
        const assets = await studio.loadModuleAssets(MODULE_ID);
        if (disposed) return null;
        if (typeof window.createSessionHubUI !== 'function') {
          throw new Error('daily-session-hub core.js 未导出 createSessionHubUI');
        }
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        document.getElementById(HOST_ID)?.remove();

        hostHandle = studio.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          css: assets?.css || '',
          zBase: 2147483000,
          onEscape: () => {
            if (!ui || !ui.isOpen()) return false;
            if (typeof ui.handleEscape === 'function') return Boolean(ui.handleEscape());
            ui.close();
            return true;
          },
        });

        ui = window.createSessionHubUI({
          mount: hostHandle.mount,
          rpc,
          standalone: false,
          getAnchorRect: () => (ctx?.getAnchorRect ? ctx.getAnchorRect() : null),
          onNavigate: navigateConversation,
          onOpenChange: (isOpen) => {
            if (isOpen) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(isOpen));
          },
          onCountsChange: (c) => {
            counts = c || counts;
          },
        });
        if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
        return ui;
      })().finally(() => {
        initPromise = null;
      });

      return initPromise;
    }

    function handleCountsEvent(nextCounts, eventType = '') {
      counts = nextCounts || counts;
      if (eventType && eventType !== 'hello' && ui && (ui.isOpen() || (typeof ui.isPinned === 'function' && ui.isPinned()))) {
        if (typeof ui.onExternalEvent === 'function') {
          ui.onExternalEvent(eventType, counts);
        }
      }
    }

    const adapter = {
      id: MODULE_ID,
      mountType: 'sidebar',
      async start(nextCtx) {
        if (ctx) adapter.stop();
        ctx = nextCtx;
        disposed = false;

        if (window.HarnessThemeBus) {
          if (ctx.themeState) {
            window.HarnessThemeBus.ingestState(ctx.themeState, { reason: 'boot' });
          }
          window.HarnessThemeBus.registerModulePersister(MODULE_ID, (payload) => {
            ctx?.rpc('theme_update', payload).then((res) => {
              if (res && res.ok && res.theme && window.HarnessThemeBus) {
                window.HarnessThemeBus.ingestState(res.theme, { reason: 'module-rpc' });
              }
            }).catch(() => {});
          });
          unsubThemeBus = window.HarnessThemeBus.subscribe(() => {
            if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
          });
        }

        if (typeof studio.subscribeHostTheme === 'function') {
          unsubHostTheme = studio.subscribeHostTheme(() => {
            if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
          });
        }

        if (typeof studio.on === 'function') {
          unsubCountsEvent = studio.on('counts', (data) => {
            if (!data || (data.moduleId && data.moduleId !== MODULE_ID)) return;
            if (data.counts) handleCountsEvent(data.counts, data.eventType || data.subType || 'counts');
          });
          unsubProgressEvent = studio.on('progress', (data) => {
            if (!data || (data.moduleId && data.moduleId !== MODULE_ID)) return;
            const info = data.progress || data.info || data;
            if (info && ui && typeof ui.onProgress === 'function') {
              ui.onProgress(info);
            }
          });
        }

        bindGlobalListeners();
        fileLinkCopy.start();
        ensureUI().catch(() => {});

        window.__dailySessionHub = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
          onCounts: handleCountsEvent,
          onProgress: (info) => {
            if (ui && typeof ui.onProgress === 'function') ui.onProgress(info);
          },
          stop: () => adapter.stop(),
        };
      },
      async open() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        hostHandle?.bringToFront?.();
        if (typeof inst.syncHostTheme === 'function') inst.syncHostTheme(hostSkin());
        if (!inst.isOpen()) inst.open();
      },
      close() {
        if (ui && ui.isOpen()) ui.close();
      },
      async toggle() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        if (typeof inst.syncHostTheme === 'function') inst.syncHostTheme(hostSkin());
        if (inst.isOpen()) inst.close();
        else {
          hostHandle?.bringToFront?.();
          inst.open();
        }
      },
      isOpen() {
        return Boolean(ui && typeof ui.isOpen === 'function' && ui.isOpen());
      },
      onThemeChange() {
        if (ui && typeof ui.syncHostTheme === 'function') ui.syncHostTheme(hostSkin());
        if (ui && typeof ui.syncTheme === 'function') ui.syncTheme();
      },
      stop() {
        disposed = true;
        unbindGlobalListeners();
        fileLinkCopy.stop();
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
        if (unsubCountsEvent) { try { unsubCountsEvent(); } catch {} unsubCountsEvent = null; }
        if (unsubProgressEvent) { try { unsubProgressEvent(); } catch {} unsubProgressEvent = null; }
        if (window.HarnessThemeBus) {
          try { window.HarnessThemeBus.registerModulePersister(MODULE_ID, null); } catch {}
        }
        if (ui && typeof ui.destroy === 'function') {
          try { ui.destroy(); } catch {}
        }
        ui = null;
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        ctx?.setActive?.(false);
        ctx = null;
        if (window.__dailySessionHub && window.__dailySessionHub.codeHash === 'dsh-1') {
          delete window.__dailySessionHub;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
