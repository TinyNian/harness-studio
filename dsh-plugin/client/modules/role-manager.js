/* Harness Studio DSH Client Module — role-manager（角色管理 1:1 适配器） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'role-manager';
  const HOST_ID = 'role-manager-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-role-manager';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function isProtectedExternalPath(path, hostEl) {
    for (const node of path) {
      if (!node || node === window || node === document) continue;
      if (hostEl && node === hostEl) return true;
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

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let counts = {};
    let hostHandle = null;
    let ui = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;
    let unsubEvents = null;
    let boundListeners = false;

    function hostSkin() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function timeoutForAction(action) {
      if (action === 'role_avatar_gen' || action === 'avatar_generate_draft') return 150000;
      if (action === 'discovery_synthesize' || action === 'repo_create') return 120000;
      if (action === 'insights_get' || action === 'discovery_scan' || action === 'role_team_publish') return 60000;
      return 40000;
    }

    function navigateConversation(convId) {
      if (!convId || convId === '__dsh_draft__') return;
      if (ui) ui.close(true);
      studio.openSession?.(String(convId));
    }

    async function launchDshDraft(promptText, title = '') {
      if (ui) ui.close(true);
      const ret = await Promise.resolve(
        studio.startSession?.(String(promptText || ''), {
          title: String(title || ''),
          whenDraftExists: 'append',
        }),
      ).catch(() => null);
      return extractSessionId(ret);
    }

    function sendToCurrentSession(promptText) {
      if (!promptText) return false;
      const hostEl = hostHandle?.host || null;
      const candidates = Array.from(
        document.querySelectorAll('textarea, [contenteditable="true"]'),
      ).filter((el) => {
        if (hostEl && hostEl.contains(el)) return false;
        if (el.closest?.('[data-dsh-hs-root], #harness-studio-settings-host, #mind-pack-host, #praise-me-host')) {
          return false;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width < 120 || rect.height < 20) return false;
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return true;
      });

      if (!candidates.length) {
        // 当前页面不在聊天框视图时，直接走 DSH 新会话草稿无缝承接
        launchDshDraft(promptText, '角色对话');
        return true;
      }

      candidates.sort((a, b) => b.getBoundingClientRect().bottom - a.getBoundingClientRect().bottom);
      const input = candidates[0];
      if (ui) ui.close(true);
      setTimeout(() => {
        try {
          input.focus();
          if (input.tagName === 'TEXTAREA' || input.tagName === 'INPUT') {
            const proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
            const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
            const nextVal = (input.value ? `${input.value}\n` : '') + promptText;
            if (setter) setter.call(input, nextVal);
            else input.value = nextVal;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.selectionStart = input.selectionEnd = input.value.length;
          } else {
            const sel = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(input);
            range.collapse(false);
            if (sel) {
              sel.removeAllRanges();
              sel.addRange(range);
            }
            const prefix = input.textContent && input.textContent.trim() ? '\n' : '';
            document.execCommand('insertText', false, prefix + promptText);
          }
        } catch {}
      }, 30);
      return true;
    }

    async function rpc(action, payload = {}) {
      if (!ctx) return { ok: false, offline: true, error: '模块尚未启动' };
      const res = await ctx.rpc(action, payload, { timeoutMs: timeoutForAction(action) });
      if (action === 'start_conversation' && res && res.ok && (res.mode === 'dsh_draft' || res.mode === 'client_start')) {
        const prompt = res.prompt || payload.prompt || '';
        const title = res.title || payload.title || '';
        const sid = await launchDshDraft(prompt, title);
        return {
          ...res,
          ok: true,
          conversation_id: sid || res.conversation_id || '',
          mode: res.mode,
        };
      }
      return res || { ok: false, error: '空响应' };
    }

    function onOutsidePointerDown(e) {
      if (!ui || !ui.isOpen()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
      if (isProtectedExternalPath(path, hostHandle?.host)) return;
      ui.close();
    }

    function bindGlobalListeners() {
      if (boundListeners) return;
      boundListeners = true;
      window.addEventListener('pointerdown', onOutsidePointerDown, true);
    }

    function unbindGlobalListeners() {
      if (!boundListeners) return;
      boundListeners = false;
      window.removeEventListener('pointerdown', onOutsidePointerDown, true);
    }

    async function ensureUI() {
      if (disposed) return null;
      if (ui && hostHandle && hostHandle.host && document.body.contains(hostHandle.host)) {
        return ui;
      }
      if (initPromise) return initPromise;

      initPromise = (async () => {
        // host 带 pointer-events:none，必须显式恢复 .rm-shell 与右键菜单的点击响应
        const assets = await studio.loadModuleAssets(MODULE_ID, {
          extraCss: '.rm-shell, .rm-ctx-menu { pointer-events: auto; }',
        });
        if (disposed) return null;
        if (typeof window.createRoleManagerUI !== 'function') {
          throw new Error('role-manager core.js 未导出 createRoleManagerUI');
        }
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        const old = document.getElementById(HOST_ID);
        if (old) old.remove();

        hostHandle = studio.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          css: assets?.css || '',
          zBase: 2147483000,
          onEscape: () => {
            if (!ui || !ui.isOpen()) return false;
            if (typeof ui.handleEscape === 'function') return ui.handleEscape() !== false;
            ui.close();
            return true;
          },
        });

        ui = window.createRoleManagerUI({
          mount: hostHandle.mount,
          rpc,
          standalone: false,
          getAnchorRect: () => (ctx?.getAnchorRect ? ctx.getAnchorRect() : null),
          onNavigate: navigateConversation,
          onSendToSession: sendToCurrentSession,
          onOpenChange: (isOpen) => {
            if (isOpen) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(isOpen));
          },
          onCountsChange: (c) => {
            counts = c || counts;
          },
        });
        ui.syncHostTheme(hostSkin());
        if (typeof ui.syncTheme === 'function') ui.syncTheme();
        return ui;
      })().finally(() => {
        initPromise = null;
      });

      return initPromise;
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
          unsubEvents = studio.on('counts', (data) => {
            if (!data || data.moduleId !== MODULE_ID) return;
            if (data.counts) counts = data.counts;
          });
        }

        bindGlobalListeners();

        // 后台预热静态资源，避免阻塞插件首屏启动
        ensureUI().catch(() => {});

        window.__roleManager = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
          onCounts: (c) => { counts = c || counts; },
          stop: () => adapter.stop(),
        };
      },
      async open() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        hostHandle?.bringToFront?.();
        inst.syncHostTheme(hostSkin());
        if (!inst.isOpen()) inst.open();
      },
      close(force = false) {
        if (ui && ui.isOpen()) ui.close(force);
      },
      async toggle() {
        const inst = await ensureUI().catch(() => null);
        if (!inst || disposed) return;
        inst.syncHostTheme(hostSkin());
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
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
        if (unsubEvents) { try { unsubEvents(); } catch {} unsubEvents = null; }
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
        if (window.__roleManager && window.__roleManager.codeHash === 'dsh-1') {
          delete window.__roleManager;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
