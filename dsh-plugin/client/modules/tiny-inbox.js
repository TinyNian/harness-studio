/* Harness Studio DSH Client Module — tiny-inbox（团队通讯 1:1 适配器，含 Recordings 录音记录） */
(function () {
  'use strict';

  const studio = window.__DSH_HARNESS_STUDIO__;
  if (!studio || typeof studio.registerModule !== 'function') return;

  const MODULE_ID = 'tiny-inbox';
  const HOST_ID = 'tiny-inbox-popover-host';
  const NAV_TEST_ID = 'sidebar-nav-item-tiny-inbox';

  function extractSessionId(ret) {
    if (!ret) return '';
    if (typeof ret === 'string') return ret.trim();
    if (typeof ret === 'object') {
      return String(ret.sessionId || ret.session_id || ret.conversation_id || ret.conversationId || ret.id || '').trim();
    }
    return '';
  }

  function isNavAnchorPath(path) {
    for (const node of path) {
      if (!node || node === window || node === document) continue;
      if (node.nodeType === 1) {
        const tid = node.getAttribute?.('data-testid') || '';
        if (tid === NAV_TEST_ID) return true;
        const modAttr = node.getAttribute?.('data-module-id') || node.getAttribute?.('data-dsh-hs-module') || '';
        if (modAttr === MODULE_ID) return true;
      }
    }
    return false;
  }

  function createAdapter() {
    let ctx = null;
    let disposed = false;
    let counts = {};
    let hostHandle = null;
    let inbox = null;
    let initPromise = null;
    let unsubHostTheme = null;
    let unsubThemeBus = null;
    let unsubEvents = null;

    function hostPalette() {
      const dark = Boolean(studio.isHostDark ? studio.isHostDark() : studio.isDark?.());
      if (window.HarnessThemeBus) window.HarnessThemeBus.setHostDarkHint(dark);
      return dark ? 'night' : 'her';
    }

    function updateBadge(nextCounts) {
      if (!nextCounts) return;
      counts = { ...counts, ...nextCounts };
      const unread = Number(counts?.unread || 0);
      ctx?.setBadge?.(unread > 0 ? unread : 0);
    }

    function syncSkin() {
      const pal = hostPalette();
      if (inbox && typeof inbox.syncHostTheme === 'function') inbox.syncHostTheme(pal);
    }

    function openSession(convId) {
      if (!convId || convId === '__dsh_draft__') return;
      if (inbox) inbox.close();
      studio.openSession?.(String(convId));
    }

    async function rpc(action, payload = {}) {
      if (!ctx) return { ok: false, offline: true, error: '插件后台还没准备好，稍等几秒再试' };
      const timeoutMs = (action === 'sync' || action === 'recordings_sync' || action === 'recordings_ingest' || action === 'media_ensure') ? 60000 : 35000;
      const res = await ctx.rpc(action, payload, { timeoutMs });
      if (res && res.ok && res.counts) {
        updateBadge(res.counts);
      }
      return res || { ok: false, error: '空响应' };
    }

    async function startSession({ title, prompt, uids }) {
      const uidList = Array.isArray(uids) ? uids.filter(Boolean) : [];
      const res = await rpc('start_conversation', { title, prompt, uids: uidList });
      if (!res || !res.ok) return res || { ok: false, error: '新建会话失败' };

      if (res.conversation_id) {
        openSession(res.conversation_id);
        return { ok: true, conversation_id: res.conversation_id };
      }

      if (res.mode === 'dsh_draft' || res.mode === 'client_start' || res.prompt || prompt) {
        if (inbox) inbox.close();
        const ret = await Promise.resolve(
          studio.startSession?.(String(res.prompt || prompt || ''), {
            title: String(res.title || title || ''),
            whenDraftExists: 'append',
          }),
        ).catch(() => null);
        const sid = extractSessionId(ret);
        if (sid) {
          if (uidList.length) {
            ctx?.rpc('link_session', { uids: uidList, conversation_id: sid }).catch(() => {});
          }
          openSession(sid);
          return { ok: true, conversation_id: sid };
        }
        return { ok: true, message: res.message || '已在 DeepSeek Harness 打开新会话草稿' };
      }

      return { ok: true, message: res.message || '已创建新会话' };
    }

    async function ensureInbox() {
      if (disposed) return null;
      if (inbox && hostHandle && hostHandle.host && document.body.contains(hostHandle.host)) {
        return inbox;
      }
      if (initPromise) return initPromise;

      initPromise = (async () => {
        const assets = await studio.loadModuleAssets(MODULE_ID, {
          extraCss: '.pop, .lightbox { pointer-events: auto; }',
        });
        if (disposed) return null;
        const core = window.TinyInboxCore;
        if (!core || typeof core.mount !== 'function') {
          throw new Error('tiny-inbox core.js 未导出 TinyInboxCore.mount');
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
          onEscape: () => (inbox && inbox.isOpen() ? 'passthrough' : false),
        });

        // 1:1 复刻原版：host 全屏固定但 pointer-events:none，由 .pop/.lightbox 接管点击
        hostHandle.host.style.position = 'fixed';
        hostHandle.host.style.inset = '0';
        hostHandle.host.style.pointerEvents = 'none';
        // TinyInboxCore 直接挂载到 shadowRoot（与原版 client.js 一致）
        if (hostHandle.mount && hostHandle.mount.parentNode === hostHandle.shadow) {
          hostHandle.mount.remove();
        }

        inbox = core.mount(hostHandle.shadow, {
          api: rpc,
          mode: 'popover',
          title: '团队通讯',
          hostPalette: hostPalette(),
          startSession,
          openSession,
          anchor: () => {
            const r = ctx?.getAnchorRect ? ctx.getAnchorRect() : null;
            return r && r.right > 0 ? { x: Math.round(r.right + 10), y: 18 } : { x: 244, y: 18 };
          },
          isAnchor: (path) => isNavAnchorPath(path),
          onOpenChange: (open) => {
            if (open) hostHandle?.markOpen?.();
            else hostHandle?.markClosed?.();
            ctx?.setActive?.(Boolean(open));
          },
          onCounts: (c) => updateBadge(c),
        });

        if (counts && Object.keys(counts).length && typeof inbox.onCounts === 'function') {
          inbox.onCounts(counts);
        }
        syncSkin();
        if (typeof inbox.syncTheme === 'function') inbox.syncTheme();
        return inbox;
      })().finally(() => {
        initPromise = null;
      });

      return initPromise;
    }

    function onCountsUpdate(next) {
      if (!next) return;
      updateBadge(next);
      if (inbox && typeof inbox.onCounts === 'function') {
        inbox.onCounts(next);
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
            if (inbox && typeof inbox.syncTheme === 'function') inbox.syncTheme();
          });
        }

        if (typeof studio.subscribeHostTheme === 'function') {
          unsubHostTheme = studio.subscribeHostTheme(() => syncSkin());
        }

        if (typeof studio.on === 'function') {
          unsubEvents = studio.on('counts', (data) => {
            if (!data || (data.moduleId && data.moduleId !== MODULE_ID)) return;
            if (data.counts) onCountsUpdate(data.counts);
          });
        }

        // 首次启动拉取未读计数点亮侧栏红点，并在后台预热 UI 资产
        rpc('health').then((r) => {
          if (!disposed && r && r.ok && r.counts) onCountsUpdate(r.counts);
        }).catch(() => {});
        ensureInbox().catch(() => {});

        window.__tinyInbox = {
          codeHash: 'dsh-1',
          open: () => adapter.open(),
          close: () => adapter.close(),
          toggle: () => adapter.toggle(),
          isOpen: () => adapter.isOpen(),
          onCounts: onCountsUpdate,
          stop: () => adapter.stop(),
        };
      },
      async open() {
        const inst = await ensureInbox().catch(() => null);
        if (!inst || disposed) return;
        hostHandle?.bringToFront?.();
        syncSkin();
        if (!inst.isOpen()) inst.open();
      },
      close() {
        if (inbox && inbox.isOpen()) inbox.close();
      },
      async toggle() {
        const inst = await ensureInbox().catch(() => null);
        if (!inst || disposed) return;
        syncSkin();
        if (inst.isOpen()) inst.close();
        else {
          hostHandle?.bringToFront?.();
          inst.open();
        }
      },
      isOpen() {
        return Boolean(inbox && typeof inbox.isOpen === 'function' && inbox.isOpen());
      },
      onThemeChange() {
        syncSkin();
        if (inbox && typeof inbox.syncTheme === 'function') inbox.syncTheme();
      },
      stop() {
        disposed = true;
        if (unsubThemeBus) { try { unsubThemeBus(); } catch {} unsubThemeBus = null; }
        if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
        if (unsubEvents) { try { unsubEvents(); } catch {} unsubEvents = null; }
        if (window.HarnessThemeBus) {
          try { window.HarnessThemeBus.registerModulePersister(MODULE_ID, null); } catch {}
        }
        if (inbox && typeof inbox.destroy === 'function') {
          try { inbox.destroy(); } catch {}
        }
        inbox = null;
        if (hostHandle) {
          try { hostHandle.destroy(); } catch {}
          hostHandle = null;
        }
        ctx?.setActive?.(false);
        ctx?.setBadge?.(0);
        ctx = null;
        if (window.__tinyInbox && window.__tinyInbox.codeHash === 'dsh-1') {
          delete window.__tinyInbox;
        }
      },
    };

    return adapter;
  }

  studio.registerModule(MODULE_ID, createAdapter());
})();
