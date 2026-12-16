/* Harness Studio DSH Client Module — system-control（系统中控 1:1 适配器） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'system-control';
  const HOST_ID = 'system-control-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-system-control';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let hostHandle = null;
    let ui = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;

    function hostSkin() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function navigateConversation(convId) {
      if (!convId || convId === '__dsh_draft__') return;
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
      if (!ctx) return { ok: false, offline: true, error: '系统中控后台未就绪' };
      const timeoutMs = (action === 'health_run' || action === 'script_run' || action === 'skills_inventory') ? 60000 : 45000;
      const res = await ctx.rpc(action, payload, { timeoutMs });

      if ((action === 'start_conversation' || action === 'xray_start_test') && res && res.ok) {
        if (res.mode === 'dsh_draft' || res.mode === 'client_start' || (!res.conversation_id && (res.prompt || payload.prompt))) {
          const prompt = res.prompt || payload.prompt || '';
          const title = res.title || payload.title || '';
          const sid = await launchDshDraft(prompt, title);
          return {
            ...res,
            ok: true,
            conversation_id: sid || res.conversation_id || '',
            mode: res.mode || 'dsh_draft',
          };
        }
      }

      if (action === 'xray_open_board' && res && res.ok && res.url && !res.openedByHost) {
        try {
          if (typeof studio.openExternal === 'function') studio.openExternal(res.url);
          else window.open(res.url, '_blank', 'noopener,noreferrer');
        } catch {}
      }

      return res || { ok: false, error: '空响应' };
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
        if (typeof window.createHarnessControlUI !== 'function') {
          throw new Error('system-control core.js 未导出 createHarnessControlUI');
        }
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        document.getElementById(HOST_ID)?.remove();

        // 原版 system-control core.js 自行管理 4 层 ESC 与点击外部关闭，ESC 透传给 core.js
        hostHandle = studio.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          css: assets?.css || '',
          zBase: 2147483000,
          onEscape: () => (ui && ui.isOpen() ? 'passthrough' : false),
        });

        ui = window.createHarnessControlUI({
          mount: hostHandle.mount,
          shadowRoot: hostHandle.shadow,
          hostEl: hostHandle.host,
          navTestId: NAV_TEST_ID,
          rpc,
          standalone: false,
          getAnchorRect: () => (ctx?.getAnchorRect ? ctx.getAnchorRect() : null),
          onNavigate: navigateConversation,
          onOpenChange: (isOpen) => {
            if (isOpen) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(isOpen));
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

        ensureUI().catch(() => {});

        window.__harnessControl = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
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
      close() {
        if (ui && ui.isOpen()) ui.close();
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
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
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
        if (window.__harnessControl && window.__harnessControl.codeHash === 'dsh-1') {
          delete window.__harnessControl;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
