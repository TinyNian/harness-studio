/* Harness Studio · DSH 超级小熊顶栏挂件与悬浮弹窗模块（praise-me）
 * 1:1 复刻原版 Praise Me（超级小熊 · 我厉害吧）：
 *   - DSH 顶栏芝麻汤圆小团子入口 + 新战绩未读徽标（并向 4 大弹窗头部暴露 window.__praiseMe）
 *   - Shadow DOM 悬浮弹窗（直接加载原版 core.css + core.js + shared/design/*）
 *   - 每日夸夸时间线、摸摸头互动、周期复盘、一键收割 DSH 会话战绩
 *   - 手动记一笔快捷表单 + @@超级小熊 / @@Harness产品经理 联动 DSH 新会话草稿
 */
(function () {
  'use strict';

  const MODULE_ID = 'praise-me';
  const HOST_ID = 'praise-me-host';
  const TOPBAR_BTN_ID = 'hs-topbar-praise-me-btn';
  const TOPBAR_STYLE_ID = 'hs-topbar-praise-me-css';

  const SESAME_ICON_SVG = '<svg viewBox="0 0 110 100" aria-hidden="true" style="width:18px;height:18px;display:block;"><defs><radialGradient id="pm-btn-ses" cx="0.42" cy="0.30" r="0.70"><stop offset="0" stop-color="#ffffff"/><stop offset="0.72" stop-color="#f3f3f6"/><stop offset="1" stop-color="#d7d8de"/></radialGradient></defs><circle cx="32" cy="31" r="12" fill="#222226" stroke="#ffffff" stroke-width="2"/><circle cx="78" cy="31" r="12" fill="#222226" stroke="#ffffff" stroke-width="2"/><path d="M19 63 C19 36 35 23 55 23 C75 23 91 36 91 63 C91 79 77 85 55 85 C33 85 19 79 19 63 Z" fill="url(#pm-btn-ses)" stroke="#222226" stroke-opacity="0.22" stroke-width="2.2"/><ellipse cx="49" cy="38" rx="1.8" ry="2.6" transform="rotate(-16 49 38)" fill="#3f3f46" opacity="0.82"/><ellipse cx="55" cy="35" rx="1.7" ry="2.5" fill="#27272a" opacity="0.88"/><ellipse cx="61" cy="38" rx="1.8" ry="2.6" transform="rotate(16 61 38)" fill="#3f3f46" opacity="0.82"/><circle cx="43" cy="56" r="3.8" fill="#18181b"/><circle cx="67" cy="56" r="3.8" fill="#18181b"/><circle cx="41.6" cy="54.5" r="1.3" fill="#ffffff"/><circle cx="65.6" cy="54.5" r="1.3" fill="#ffffff"/><path d="M50 61 Q55 66 60 61" stroke="#18181b" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';

  const TOPBAR_BTN_CSS = [
    '#' + TOPBAR_BTN_ID + '{position:relative;appearance:none;width:30px;height:30px;padding:0;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,rgba(125,125,135,.22));background:var(--dsw-alias-bg-layer-1,rgba(255,255,255,.82));color:var(--dsw-alias-label-primary,#1b1d22);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 8px rgba(0,0,0,.06);transition:transform .24s cubic-bezier(.3,1.36,.5,1),background-color .16s ease,border-color .16s ease}',
    '#' + TOPBAR_BTN_ID + ':hover{transform:translateY(-1px) scale(1.04);background:var(--dsw-alias-bg-layer-2,#f3f4f7);border-color:var(--dsw-alias-border-l3,rgba(125,125,135,.36))}',
    '#' + TOPBAR_BTN_ID + '[aria-expanded="true"]{background:var(--dsw-alias-button-primary-fill,#1b1d22);border-color:transparent}',
    '#' + TOPBAR_BTN_ID + ' [data-pm-badge]{position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3.5px;border-radius:999px;background:#e2373a;color:#ffffff;font-size:9.5px;font-weight:700;line-height:15px;text-align:center;pointer-events:none;box-sizing:border-box}',
    '#' + TOPBAR_BTN_ID + ' [data-pm-badge][hidden]{display:none !important}',
    'body[data-hs-theme="1"][data-theme-family="archive"] #' + TOPBAR_BTN_ID + '{border-radius:0 !important;backdrop-filter:none}',
  ].join('\n');

  const EXTRA_SHADOW_CSS = [
    '.pm-shell{pointer-events:auto;}',
    '.pm-manual-box{margin:var(--s-3) var(--s-5) 0;padding:var(--s-3) var(--s-4);border-radius:var(--r-block);background:var(--surface);box-shadow:var(--sh-card);display:flex;flex-direction:column;gap:var(--s-2);flex:none}',
    '.pm-manual-box[hidden]{display:none !important}',
    '.pm-manual-row{display:flex;align-items:center;gap:var(--s-2);flex-wrap:wrap}',
    '.pm-manual-pills{display:flex;align-items:center;gap:var(--s-1);flex-wrap:wrap}',
    '.pm-manual-pill{appearance:none;border:0;height:22px;padding:0 9px;border-radius:var(--r-pill);background:var(--fill-2);color:var(--ink-2);font:500 var(--fs-xs)/1 var(--sans);cursor:pointer;transition:background var(--t1),color var(--t1)}',
    '.pm-manual-pill.is-on{background:var(--ink-bg);color:var(--on-ink)}',
    '.pm-manual-ta{width:100%;min-height:48px;max-height:100px;resize:vertical;padding:var(--s-2) var(--s-3);border-radius:var(--r-sm);border:0;background:var(--field);box-shadow:inset 0 0 0 1px var(--line-2);color:var(--ink);font:400 var(--fs-sm)/var(--lh-body) var(--sans);outline:0;box-sizing:border-box}',
    '.pm-manual-ta:focus{box-shadow:inset 0 0 0 1.5px var(--acc),0 0 0 3px var(--acc-soft)}',
    '.pm-manual-inp{flex:1;min-width:120px;height:var(--h-sm);padding:0 var(--s-3);border-radius:var(--r-sm);border:0;background:var(--field);box-shadow:inset 0 0 0 1px var(--line-2);color:var(--ink);font:400 var(--fs-xs)/1 var(--sans);outline:0;box-sizing:border-box}',
    '.pm-manual-inp:focus{box-shadow:inset 0 0 0 1.5px var(--acc),0 0 0 3px var(--acc-soft)}',
    '.pm-manual-foot{display:flex;align-items:center;justify-content:space-between;gap:var(--s-2);flex-wrap:wrap}',
    '.pm-manual-acts{display:flex;align-items:center;gap:var(--s-2)}',
  ].join('\n');

  const MANUAL_MODULES = [
    { id: 'system-control', label: '系统中控' },
    { id: 'daily-session-hub', label: '任务管理' },
    { id: 'role-manager', label: '角色管理' },
    { id: 'tiny-inbox', label: '团队通讯' },
    { id: 'mind-pack', label: '思维行囊' },
  ];

  let running = false;
  let studioRef = null;
  let ctxRef = null;
  let counts = { total: { all: 0, today: 0, week: 0, unread: 0, tracking: 0 }, by_plugin: {} };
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
  let shellPosObs = null;
  let openedFromTopbar = false;
  let topbarSafeTop = 56;
  let manualOpen = false;
  let manualPluginId = 'system-control';
  let manualBusy = false;

  function syncTopbarState() {
    if (!topbarBtn) return;
    topbarBtn.setAttribute('aria-expanded', String(Boolean(ui && ui.isOpen())));
  }

  function syncMountedBadges() {
    try {
      document.querySelectorAll('[data-pm-badge]').forEach((el) => {
        const pid = el.getAttribute('data-pm-badge');
        if (!pid) return;
        const n = pid === 'all'
          ? Number(counts && counts.total && counts.total.unread || 0)
          : Number(counts && counts.by_plugin && counts.by_plugin[pid] && counts.by_plugin[pid].unread || 0);
        el.textContent = n > 0 ? String(n) : '';
        el.hidden = n <= 0;
      });
    } catch {}
  }

  function emitCounts(c) {
    if (c && typeof c === 'object') {
      counts = Object.assign({}, counts, c);
    }
    if (ui && typeof ui.setCounts === 'function') ui.setCounts(counts);
    syncMountedBadges();
    try {
      window.dispatchEvent(new CustomEvent('praise-me:counts', { detail: counts }));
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
    if (action === 'dispatch_harness_pm') {
      let backendRes = null;
      if (ctxRef && typeof ctxRef.rpc === 'function') {
        backendRes = await ctxRef.rpc('dispatch_harness_pm', payload, { timeoutMs: 30000 }).catch(() => null);
      }
      if (backendRes && backendRes.ok && backendRes.conversation_id && backendRes.mode !== 'dsh_draft' && backendRes.mode !== 'client_start') {
        return backendRes;
      }
      const prompt = (backendRes && backendRes.prompt) || payload.prompt || '';
      const title = (backendRes && backendRes.title) || payload.title || '超级小熊复盘 · Harness 迭代';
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
      return backendRes || { ok: false, error: '无法开启 Harness 产品经理草稿' };
    }

    const opts = action === 'harvest' || action === 'super_generate_report' ? { timeoutMs: 70000 } : {};
    if (ctxRef && typeof ctxRef.rpc === 'function') {
      return ctxRef.rpc(action, payload, opts);
    }
    if (studioRef && typeof studioRef.moduleRpc === 'function') {
      return studioRef.moduleRpc(MODULE_ID, action, payload, opts);
    }
    return { ok: false, offline: true, error: '「超级小熊」后台未就绪，请稍后再试' };
  }

  function navigateConversation(convId) {
    if (!convId) return;
    close();
    if (String(convId).startsWith('dsh-draft:')) return;
    if (studioRef && typeof studioRef.openSession === 'function') {
      studioRef.openSession(String(convId));
    }
  }

  /* ── 非破坏性增强：在超级小熊弹窗注入「手动记一笔」+「@@超级小熊 联动」 ── */
  function attachManualEntryEnhancement(shadow) {
    if (!shadow) return;
    const headActs = shadow.querySelector('.pm-head-acts');
    const harvestBtn = shadow.querySelector('[data-el="harvest-btn"]');
    const workspace = shadow.querySelector('.pm-workspace');
    if (!headActs || !workspace) return;

    // 1. 顶栏增加「记一笔」按钮（与原版按钮样式 100% 统一）
    if (!shadow.querySelector('[data-hs-pm-manual-toggle]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'h-btn h-btn--soft h-btn--sm';
      btn.setAttribute('data-hs-pm-manual-toggle', '1');
      btn.title = '手动记一条今日战绩或调用 @@超级小熊';
      btn.textContent = '记一笔';
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        manualOpen = !manualOpen;
        syncManualBox(shadow);
        if (manualOpen) {
          const ta = shadow.querySelector('[data-hs-pm-summary]');
          if (ta) setTimeout(() => ta.focus(), 20);
        }
      });
      if (harvestBtn && harvestBtn.parentNode === headActs) {
        headActs.insertBefore(btn, harvestBtn);
      } else {
        headActs.insertBefore(btn, headActs.firstChild);
      }
    }

    // 2. 插入紧凑的手动记一笔表单（默认折叠，不干扰原版视觉）
    if (!shadow.querySelector('[data-hs-pm-manual-box]')) {
      const box = document.createElement('div');
      box.className = 'pm-manual-box';
      box.setAttribute('data-hs-pm-manual-box', '1');
      box.hidden = true;

      const pillsRow = document.createElement('div');
      pillsRow.className = 'pm-manual-pills';
      for (const m of MANUAL_MODULES) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'pm-manual-pill' + (m.id === manualPluginId ? ' is-on' : '');
        pill.setAttribute('data-hs-pm-mod', m.id);
        pill.textContent = m.label;
        pill.addEventListener('click', () => {
          manualPluginId = m.id;
          pillsRow.querySelectorAll('.pm-manual-pill').forEach((p) => {
            p.classList.toggle('is-on', p.getAttribute('data-hs-pm-mod') === manualPluginId);
          });
        });
        pillsRow.appendChild(pill);
      }

      const ta = document.createElement('textarea');
      ta.className = 'pm-manual-ta';
      ta.setAttribute('data-hs-pm-summary', '1');
      ta.placeholder = '记一条刚做成的事…（⌘+Enter 保存）';

      const impactRow = document.createElement('div');
      impactRow.className = 'pm-manual-row';
      const impactInp = document.createElement('input');
      impactInp.type = 'text';
      impactInp.className = 'pm-manual-inp';
      impactInp.setAttribute('data-hs-pm-impact', '1');
      impactInp.placeholder = '结果或亮点（可选，如：耗时降了一半）';
      impactRow.appendChild(impactInp);

      const foot = document.createElement('div');
      foot.className = 'pm-manual-foot';

      const wakeBtn = document.createElement('button');
      wakeBtn.type = 'button';
      wakeBtn.className = 'h-btn h-btn--ghost h-btn--sm';
      wakeBtn.textContent = '@@超级小熊 帮我复盘 ↗';
      wakeBtn.addEventListener('click', () => {
        const draft = (ta.value || '').trim();
        const prompt = draft
          ? `@@超级小熊 帮我把这件事整理成战绩并记录下来：\n\n${draft}`
          : '@@超级小熊 帮我复盘今天在 DeepSeek Harness 里完成的工作，把值得记住的战绩记下来。';
        close();
        if (studioRef && typeof studioRef.startSession === 'function') {
          studioRef.startSession(prompt, { title: '超级小熊复盘', whenDraftExists: 'append' });
        }
      });

      const acts = document.createElement('div');
      acts.className = 'pm-manual-acts';
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'h-btn h-btn--ghost h-btn--sm';
      cancelBtn.textContent = '取消';
      cancelBtn.addEventListener('click', () => {
        manualOpen = false;
        syncManualBox(shadow);
      });

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'h-btn h-btn--ink h-btn--sm';
      saveBtn.textContent = '记下来';

      const doSave = async () => {
        if (manualBusy) return;
        const summary = (ta.value || '').trim();
        const impact = (impactInp.value || '').trim();
        if (!summary) {
          ta.focus();
          return;
        }
        manualBusy = true;
        saveBtn.disabled = true;
        saveBtn.textContent = '记录中…';
        try {
          let res = await moduleRpc('action_add', {
            plugin_id: manualPluginId,
            feature_name: '手动记一笔',
            opening_line: '又顺手拿下一件漂亮事！',
            summary,
            fact_summary: summary,
            impact_note: impact,
          });
          if (!res || !res.ok) {
            res = await moduleRpc('entry_add', {
              plugin_id: manualPluginId,
              feature_name: '手动记一笔',
              opening_line: '又顺手拿下一件漂亮事！',
              fact_summary: summary,
              impact_note: impact,
            });
          }
          if (res && res.ok) {
            ta.value = '';
            impactInp.value = '';
            manualOpen = false;
            syncManualBox(shadow);
            if (res.counts) emitCounts(res.counts);
            if (ui && typeof ui.refreshEntries === 'function') {
              await ui.refreshEntries(false);
            }
          }
        } finally {
          manualBusy = false;
          saveBtn.disabled = false;
          saveBtn.textContent = '记下来';
        }
      };

      saveBtn.addEventListener('click', doSave);
      ta.addEventListener('keydown', (ev) => {
        if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') {
          ev.preventDefault();
          doSave();
        }
      });

      acts.appendChild(cancelBtn);
      acts.appendChild(saveBtn);
      foot.appendChild(wakeBtn);
      foot.appendChild(acts);

      box.appendChild(pillsRow);
      box.appendChild(ta);
      box.appendChild(impactRow);
      box.appendChild(foot);
      workspace.parentNode.insertBefore(box, workspace);
    }
  }

  function syncManualBox(shadow) {
    if (!shadow) return;
    const box = shadow.querySelector('[data-hs-pm-manual-box]');
    if (box) box.hidden = !manualOpen;
    const btn = shadow.querySelector('[data-hs-pm-manual-toggle]');
    if (btn) btn.setAttribute('aria-expanded', String(manualOpen));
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
    const shell = popoverHandle.shadow.querySelector('.pm-shell');
    if (!shell || shell.hidden || shell.classList.contains('dragging') || shell.classList.contains('resizing')) return;
    const curTop = parseFloat(shell.style.top);
    if (!Number.isFinite(curTop) || curTop < topbarSafeTop) {
      const vh = window.innerHeight || 800;
      const maxH = Math.max(260, vh - topbarSafeTop - 16);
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
      if (typeof window.createPraiseMeUI !== 'function') {
        throw new Error('超级小熊核心脚本未加载');
      }

      const old = document.getElementById(HOST_ID);
      if (old) old.remove();

      if (studioRef.popovers && typeof studioRef.popovers.createHost === 'function') {
        popoverHandle = studioRef.popovers.createHost(MODULE_ID, {
          id: HOST_ID,
          layer: 'widget',
          css: loaded.css || '',
          onEscape: () => {
            if (manualOpen) {
              manualOpen = false;
              syncManualBox(popoverHandle && popoverHandle.shadow);
              return true;
            }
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

      ui = window.createPraiseMeUI({
        mount: popoverHandle.mount,
        rpc: moduleRpc,
        onNavigate: navigateConversation,
        onCountsChange: emitCounts,
      });

      attachManualEntryEnhancement(popoverHandle.shadow);

      // 监听 .pm-shell 定位，确保顶栏打开时完整露出顶栏挂件按钮，用户开始拖动时立刻放权
      popoverHandle.shadow.addEventListener('pointerdown', (ev) => {
        const target = ev.target;
        if (target && typeof target.closest === 'function' && target.closest('[data-drag]') && !target.closest('button')) {
          openedFromTopbar = false;
        }
      }, true);
      const pmShell = popoverHandle.shadow.querySelector('.pm-shell');
      if (pmShell) {
        shellPosObs = new MutationObserver(() => {
          if (running && openedFromTopbar) applyTopbarSafePosition();
        });
        shellPosObs.observe(pmShell, { attributes: true, attributeFilter: ['style', 'hidden'] });
      }

      syncSkin();
      if (counts) ui.setCounts(counts);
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
    btn.setAttribute('data-praise-btn', 'all');
    btn.setAttribute('data-hs-widget-btn', MODULE_ID);
    btn.setAttribute('data-action', 'open-praise-me');
    btn.title = '超级小熊（每日战绩时间线 / 周期复盘）';
    btn.setAttribute('aria-label', '超级小熊');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = SESAME_ICON_SVG + '<span data-pm-badge="all" hidden></span>';
    btn.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      if (window.__mindPack && typeof window.__mindPack.close === 'function') {
        try { window.__mindPack.close(); } catch {}
      }
      await toggle('system-control', btn.getBoundingClientRect(), null);
    });

    slot.appendChild(btn);
    topbarBtn = btn;
    syncMountedBadges();
  }

  function renderButtonHtml(pluginId, opts = {}) {
    const pid = String(pluginId || 'system-control').replace(/"/g, '&quot;');
    const cls = String(opts.className || '').replace(/"/g, '&quot;');
    const actionAttr = opts.extraAttr ? String(opts.extraAttr) : 'data-action="open-praise-me"';
    const extraStyle = String(opts.style || 'position:relative;display:inline-flex;align-items:center;justify-content:center;');
    const unread = Number(counts && counts.by_plugin && counts.by_plugin[pluginId] && counts.by_plugin[pluginId].unread || 0);
    const badgeHtml = opts.inlineBadge
      ? (unread > 0 ? `<span data-pm-badge="${pid}" style="font-size:10.5px;font-weight:700;">${unread}</span>` : `<span data-pm-badge="${pid}" hidden style="font-size:10.5px;font-weight:700;"></span>`)
      : `<span data-pm-badge="${pid}"${unread > 0 ? '' : ' hidden'} style="position:absolute;top:-4px;right:-4px;min-width:15px;height:15px;padding:0 3px;border-radius:999px;background:var(--acc,var(--ink,#1b1d22));color:var(--on-ink,#fff);font-size:9.5px;font-weight:700;line-height:15px;text-align:center;">${unread > 0 ? unread : ''}</span>`;
    return `<button type="button" class="${cls}" data-praise-btn="${pid}" ${actionAttr} title="超级小熊" aria-label="超级小熊" style="${extraStyle}">${SESAME_ICON_SVG}${badgeHtml}</button>`;
  }

  async function open(pluginId = 'system-control', anchorRect = null, hostRect = null) {
    const inst = await ensureUI();
    syncSkin();
    if (pluginId && MANUAL_MODULES.some((m) => m.id === pluginId)) {
      manualPluginId = pluginId;
    }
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
    inst.open(pluginId || 'system-control', openAnchor, hostRect);
    if (isTopbarAnchor) {
      applyTopbarSafePosition();
      requestAnimationFrame(() => applyTopbarSafePosition());
    }
    syncTopbarState();
  }

  function close() {
    openedFromTopbar = false;
    manualOpen = false;
    if (popoverHandle) syncManualBox(popoverHandle.shadow);
    if (ui) ui.close();
    if (popoverHandle && typeof popoverHandle.markClosed === 'function') popoverHandle.markClosed();
    syncTopbarState();
  }

  async function toggle(pluginId = 'system-control', anchorRect = null, hostRect = null) {
    if (ui && ui.isOpen()) {
      ui.toggle(pluginId || 'system-control', anchorRect, hostRect);
      syncTopbarState();
      return;
    }
    await open(pluginId, anchorRect, hostRect);
  }

  async function refreshCounts() {
    if (!running) return;
    const res = await moduleRpc('health', {}).catch(() => null);
    if (res && res.ok && res.counts) {
      emitCounts(res.counts);
    }
  }

  function exportGlobalApi() {
    window.__praiseMe = {
      codeHash: 'dsh-v1',
      hostId: HOST_ID,
      iconSvg: SESAME_ICON_SVG,
      renderButtonHtml,
      _onCounts: (c, eventType = '') => {
        emitCounts(c);
        if (eventType && eventType !== 'hello' && ui && ui.isOpen()) {
          ui.refreshEntries(false);
        }
      },
      getCounts: (pluginId = '') => {
        if (pluginId) {
          return Object.assign(
            { all: 0, today: 0, week: 0, unread: 0, tracking: 0 },
            (counts && counts.by_plugin && counts.by_plugin[pluginId]) || {},
          );
        }
        return Object.assign({}, counts);
      },
      open: (pluginId = 'system-control', anchorRect = null, hostRect = null) => {
        open(pluginId, anchorRect, hostRect).catch(() => {});
      },
      close,
      toggle: (pluginId = 'system-control', anchorRect = null, hostRect = null) => {
        toggle(pluginId, anchorRect, hostRect).catch(() => {});
      },
      markAllRead: async (pluginId = '') => {
        const res = await moduleRpc('mark_read', { plugin_id: String(pluginId || '') });
        if (res && res.ok && res.counts) {
          emitCounts(res.counts);
          if (ui && ui.isOpen()) ui.refreshEntries(false);
        }
        return res;
      },
      trackSession: async ({ pluginId, conversationId, featureName = '', intent = '', isExisting = false } = {}) => {
        if (!pluginId || !conversationId) return { ok: false, error: '缺少 pluginId 或 conversationId' };
        if (String(conversationId).startsWith('dsh-draft:')) return { ok: true, skipped: true };
        const res = await moduleRpc('track_session', {
          plugin_id: pluginId,
          conversation_id: conversationId,
          feature_name: featureName,
          intent,
          is_existing: Boolean(isExisting),
        });
        if (res && res.ok && res.counts) emitCounts(res.counts);
        return res;
      },
      logAction: async ({ pluginId, featureName = '', openingLine = '', factSummary = '', summary = '', impactNote = '', conversationId = '' } = {}) => {
        const fact = summary || factSummary;
        if (!pluginId || !fact) return { ok: false, error: '缺少 pluginId 或 summary' };
        const res = await moduleRpc('action_add', {
          plugin_id: pluginId,
          feature_name: featureName,
          opening_line: openingLine,
          summary: fact,
          impact_note: impactNote,
          conversation_id: conversationId,
        });
        if (res && res.ok && res.counts) emitCounts(res.counts);
        return res;
      },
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
          if (ui && ui.isOpen()) ui.refreshEntries(false);
        }
      });
    }

    onKeyDownRef = (e) => {
      if (e.key === 'Escape' && ui && ui.isOpen()) {
        if (manualOpen) {
          manualOpen = false;
          syncManualBox(popoverHandle && popoverHandle.shadow);
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (ui.handleEscape()) {
          e.preventDefault();
          e.stopPropagation();
          syncTopbarState();
        }
      }
    };
    onPointerDownRef = (e) => {
      if (!ui || !ui.isOpen()) return;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      if (path.some((el) => el && el.id === HOST_ID)) return;
      if (path.some((el) => el && el.getAttribute && (
        el.hasAttribute('data-praise-btn') ||
        el.getAttribute('data-action') === 'open-praise-me' ||
        el.getAttribute('data-act') === 'open-praise-me' ||
        el.getAttribute('data-action') === 'open_praise_me'
      ))) return;
      close();
    };
    window.addEventListener('keydown', onKeyDownRef, true);
    window.addEventListener('pointerdown', onPointerDownRef, true);

    exportGlobalApi();
    mountTopbarButton();

    refreshCounts();
    pollTimer = setInterval(() => {
      if (running && !document.hidden) refreshCounts();
    }, 25000);

    try {
      window.dispatchEvent(new CustomEvent('praise-me:ready', { detail: counts }));
    } catch {}
  }

  function stop() {
    if (!running) return;
    running = false;
    manualOpen = false;
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (unsubTheme) { try { unsubTheme(); } catch {} unsubTheme = null; }
    if (unsubHostTheme) { try { unsubHostTheme(); } catch {} unsubHostTheme = null; }
    if (unsubCounts) { try { unsubCounts(); } catch {} unsubCounts = null; }
    if (window.HarnessThemeBus) window.HarnessThemeBus.registerModulePersister(MODULE_ID, null);
    if (onKeyDownRef) { window.removeEventListener('keydown', onKeyDownRef, true); onKeyDownRef = null; }
    if (onPointerDownRef) { window.removeEventListener('pointerdown', onPointerDownRef, true); onPointerDownRef = null; }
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
    if (window.__praiseMe && window.__praiseMe.hostId === HOST_ID) {
      delete window.__praiseMe;
    }
  }

  const adapter = {
    id: MODULE_ID,
    mountType: 'widget',
    start,
    stop,
    open: (opts) => open((opts && opts.pluginId) || 'system-control', opts && opts.anchorRect, opts && opts.hostRect),
    close,
    toggle: (opts) => toggle((opts && opts.pluginId) || 'system-control', opts && opts.anchorRect, opts && opts.hostRect),
    isOpen: () => Boolean(ui && ui.isOpen()),
    onThemeChange: () => syncSkin(),
  };

  if (window.__DSH_HARNESS_STUDIO__ && typeof window.__DSH_HARNESS_STUDIO__.registerModule === 'function') {
    window.__DSH_HARNESS_STUDIO__.registerModule(MODULE_ID, adapter);
  }
})();
