/* Harness Studio for DeepSeek Harness — 左侧栏分组入口注入器
   在 DSH 左侧栏精准挂载 Harness Studio 分组：
   - 4 个核心模块独立入口（角色管理 / 任务管理 / 系统中控 / 团队通讯）+ 徽标计数 + 激活态 + 右键快捷跳总控
   - 总控中心「Harness Studio」入口
   - 跟随 enabledModules 热启停实时增删，兼容 DSH 侧栏展开/折叠态，绝不引起 DOM 死循环 */
(function (root) {
  'use strict';

  const studio = root.__DSH_HARNESS_STUDIO__;
  if (!studio) return;

  const STYLE_ID = 'dsh-hs-sidebar-style';
  const GROUP_ID = 'dsh-hs-sidebar-group';

  const SIDEBAR_MODULES = [
    {
      id: 'role-manager',
      label: '角色管理',
      testId: 'sidebar-nav-item-role-manager',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9.5" cy="8" r="3.5"/><path d="M3.5 19.5c0-3.2 2.7-5.3 6-5.3s6 2.1 6 5.3"/><path d="M16 5.4a3.1 3.1 0 0 1 0 5.2"/><path d="M17.8 14.6c1.9.6 3.2 2.2 3.2 4.9"/></svg>',
    },
    {
      id: 'daily-session-hub',
      label: '任务管理',
      testId: 'sidebar-nav-item-daily-session-hub',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15"/><path d="M13 10h4"/><path d="M13 14h3.2"/></svg>',
    },
    {
      id: 'system-control',
      label: '系统中控',
      testId: 'sidebar-nav-item-system-control',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 3.9a2 2 0 0 1 2 0l6 3.4a2 2 0 0 1 1 1.7v6a2 2 0 0 1-1 1.7l-6 3.4a2 2 0 0 1-2 0l-6-3.4a2 2 0 0 1-1-1.7V9a2 2 0 0 1 1-1.7l6-3.4z"/><circle cx="12" cy="12" r="3"/></svg>',
    },
    {
      id: 'tiny-inbox',
      label: '团队通讯',
      testId: 'sidebar-nav-item-tiny-inbox',
      icon: '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 11.5a7.5 7.5 0 0 1-7.5 7.5c-1.35 0-2.63-.35-3.74-.96L4 19.5l1.36-4.1A7.46 7.46 0 0 1 4.5 11.5a7.5 7.5 0 1 1 16 0z"/><path d="M9.2 11.5h.01M12.5 11.5h.01M15.8 11.5h.01" stroke-width="2.2"/></svg>',
    },
  ];

  const STUDIO_ICON = '<svg class="hs-sb-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>';
  const GEAR_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  let started = false;
  let disposed = false;
  let groupEl = null;
  let observer = null;
  let ensureTimer = null;
  let scanTimer = null;

  let enabledMap = {
    'role-manager': true,
    'daily-session-hub': true,
    'system-control': true,
    'tiny-inbox': false,
  };
  const activeMap = new Map();
  const badgeMap = new Map();
  const btnMap = new Map(); // moduleId | 'studio' -> button element

  function C(name) {
    return `:is([class$="_${name}"],[class*="_${name} "],[class^="_${name}_"],[class*=" _${name}_"])`;
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      `#${GROUP_ID}{display:flex;flex-direction:column;gap:2px;margin:8px 0 4px;padding:8px 0 2px;border-top:1px solid var(--dsw-alias-border-l1,rgba(128,128,136,.14));box-sizing:border-box;width:100%;min-width:0;flex:none;grid-column:1 / -1;}`,
      `#${GROUP_ID} .hs-sb-head{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 6px 4px;font-size:11px;font-weight:500;letter-spacing:.03em;color:var(--dsw-alias-label-tertiary,rgba(110,115,128,.82));user-select:none;}`,
      `#${GROUP_ID} .hs-sb-gear{appearance:none;border:0;background:transparent;color:inherit;width:20px;height:20px;padding:0;border-radius:5px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;opacity:.72;transition:opacity .12s ease,background-color .12s ease,color .12s ease;}`,
      `#${GROUP_ID} .hs-sb-gear:hover{opacity:1;background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,136,.12));color:var(--dsw-alias-label-primary,inherit);}`,
      `#${GROUP_ID} .hs-sb-list{display:flex;flex-direction:column;gap:2px;width:100%;}`,
      `#${GROUP_ID} .hs-sb-btn{position:relative;display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);font:inherit;font-size:13.5px;font-weight:400;line-height:20px;text-align:left;cursor:pointer;outline:none;box-sizing:border-box;transition:background-color .12s ease,color .12s ease;}`,
      `#${GROUP_ID} .hs-sb-btn:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,136,.11));color:var(--dsw-alias-label-primary,inherit);}`,
      `#${GROUP_ID} .hs-sb-btn[data-active="true"]{background:var(--dsw-alias-interactive-bg-active,rgba(128,128,136,.16));color:var(--dsw-alias-label-primary,inherit);font-weight:500;}`,
      `#${GROUP_ID} .hs-sb-btn:focus-visible{outline:2px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4b6bfb));outline-offset:-1px;}`,
      `#${GROUP_ID} .hs-sb-btn[hidden]{display:none !important;}`,
      `#${GROUP_ID} .hs-sb-ico{width:16px;height:16px;flex:none;opacity:.86;}`,
      `#${GROUP_ID} .hs-sb-btn[data-active="true"] .hs-sb-ico{opacity:1;}`,
      `#${GROUP_ID} .hs-sb-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}`,
      `#${GROUP_ID} .hs-sb-badge{margin-left:auto;min-width:17px;height:17px;padding:0 5px;border-radius:999px;background:#D9463E;color:#fff;font-size:10.5px;font-weight:600;line-height:17px;text-align:center;font-variant-numeric:tabular-nums;flex:none;}`,
      `#${GROUP_ID} .hs-sb-badge[data-tone="muted"]{background:var(--dsw-alias-bg-layer-2,rgba(128,128,136,.18));color:var(--dsw-alias-label-secondary,inherit);}`,
      `#${GROUP_ID} .hs-sb-badge[hidden]{display:none !important;}`,
      `#${GROUP_ID} .hs-sb-btn--studio{margin-top:2px;color:var(--dsw-alias-label-tertiary,rgba(110,115,128,.86));font-size:12.5px;height:30px;}`,
      `#${GROUP_ID} .hs-sb-btn--studio:hover{color:var(--dsw-alias-label-primary,inherit);}`,
      // 侧栏折叠窄栏适配
      `#${GROUP_ID}[data-collapsed="1"]{padding:6px 4px 4px;align-items:center;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-head{display:none;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-list{align-items:center;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-btn{width:34px;height:34px;padding:0;justify-content:center;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-label{display:none;}`,
      `#${GROUP_ID}[data-collapsed="1"] .hs-sb-badge{position:absolute;top:1px;right:1px;min-width:14px;height:14px;padding:0 3px;font-size:9.5px;line-height:14px;}`,
      `[data-slot="sidebar"]:has([data-collapsed="true"]) #${GROUP_ID} .hs-sb-head{display:none;}`,
      `[data-slot="sidebar"]:has([data-collapsed="true"]) #${GROUP_ID} .hs-sb-label{display:none;}`,
      `[data-slot="sidebar"]:has([data-collapsed="true"]) #${GROUP_ID} .hs-sb-btn{width:34px;height:34px;padding:0;justify-content:center;}`,
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  function isSafeVerticalParent(el) {
    if (!el || el === document.body || el === document.documentElement) return false;
    try {
      const st = root.getComputedStyle ? root.getComputedStyle(el) : null;
      if (st && (st.display === 'grid' || st.display === 'inline-grid')) return false;
      if (st && (st.display === 'flex' || st.display === 'inline-flex') && st.flexDirection === 'row') return false;
    } catch {}
    return true;
  }

  function findSidebarMountTarget() {
    const sidebar = document.querySelector('[data-slot="sidebar"]');
    if (!sidebar) return null;

    // 1. 优先挂载到 nav._panelList 内部末尾（DSH 0.3.0-rc.2 为垂直 flex 容器，天然与「插件 / 自动化任务 / 更多」左对齐，避开外层 scrollArea 的 CSS Grid）
    const panelList = sidebar.querySelector(`nav${C('panelList')}`) || sidebar.querySelector(C('panelList'));
    if (panelList && isSafeVerticalParent(panelList)) {
      return { parent: panelList };
    }

    const panelSlot = sidebar.querySelector('[data-slot="sidebar.panellist"]');
    if (panelSlot) {
      const slotNav = panelSlot.closest('nav') || panelSlot.parentElement;
      if (slotNav && sidebar.contains(slotNav) && isSafeVerticalParent(slotNav)) {
        return { parent: slotNav };
      }
    }

    // 2. 次选：插在 newSessionRow 之后（须确认父容器不是 CSS Grid）
    const newSessionRow = sidebar.querySelector(C('newSessionRow')) || sidebar.querySelector(C('newSession'));
    if (newSessionRow && newSessionRow.parentElement && sidebar.contains(newSessionRow.parentElement) && isSafeVerticalParent(newSessionRow.parentElement)) {
      return { parent: newSessionRow.parentElement, afterEl: newSessionRow };
    }

    // 3. 兜底：插在 regionArea 顶部或 sidebar root 内（避开 grid）
    const regionArea = sidebar.querySelector(C('regionArea'));
    if (regionArea && isSafeVerticalParent(regionArea)) {
      return { parent: regionArea, beforeEl: regionArea.firstElementChild || null };
    }

    const rootInner = sidebar.querySelector(C('root')) || sidebar;
    const foot = rootInner.querySelector(C('footArea'));
    if (foot && foot.parentElement === rootInner) {
      return { parent: rootInner, beforeEl: foot };
    }
    return { parent: rootInner };
  }

  function buildButton(item) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hs-sb-btn';
    btn.setAttribute('data-testid', item.testId);
    btn.setAttribute('data-hs-nav-id', item.id);
    btn.setAttribute('aria-label', item.label);
    btn.title = `${item.label}（右键打开 Harness Studio 总控）`;
    btn.setAttribute('data-active', activeMap.get(item.id) ? 'true' : 'false');
    btn.hidden = !enabledMap[item.id];
    btn.innerHTML = `${item.icon}<span class="hs-sb-label">${item.label}</span><span class="hs-sb-badge" data-tone="${item.id === 'tiny-inbox' ? 'alert' : 'muted'}" hidden></span>`;

    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const mod = studio.getModule(item.id);
      if (!mod) {
        studio.openStudioSettings('modules');
        return;
      }
      if (!studio.isModuleRunning(item.id)) {
        await studio.startModule(item.id);
      }
      if (typeof mod.toggle === 'function') {
        mod.toggle();
      } else if (typeof mod.open === 'function') {
        mod.open();
      }
      if (studio.popovers) studio.popovers.bringToFront(item.id);
    });

    btn.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      studio.openStudioSettings('modules');
    });

    btnMap.set(item.id, btn);
    renderBadgeOnButton(item.id);
    return btn;
  }

  function buildGroupElement() {
    btnMap.clear();
    const wrap = document.createElement('div');
    wrap.id = GROUP_ID;
    wrap.setAttribute('data-hs-sidebar-group', '1');
    wrap.setAttribute('aria-label', 'Harness Studio 导航');

    const head = document.createElement('div');
    head.className = 'hs-sb-head';
    head.innerHTML = '<span>HARNESS STUDIO</span>';
    const gearBtn = document.createElement('button');
    gearBtn.type = 'button';
    gearBtn.className = 'hs-sb-gear';
    gearBtn.title = '打开 Harness Studio 总控中心';
    gearBtn.setAttribute('aria-label', '打开 Harness Studio 总控中心');
    gearBtn.innerHTML = GEAR_ICON;
    gearBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      studio.openStudioSettings('modules');
    });
    head.appendChild(gearBtn);
    wrap.appendChild(head);

    const list = document.createElement('div');
    list.className = 'hs-sb-list';
    for (const item of SIDEBAR_MODULES) {
      list.appendChild(buildButton(item));
    }

    const studioBtn = document.createElement('button');
    studioBtn.type = 'button';
    studioBtn.className = 'hs-sb-btn hs-sb-btn--studio';
    studioBtn.setAttribute('data-testid', 'sidebar-nav-item-harness-studio');
    studioBtn.setAttribute('data-hs-nav-id', 'harness-studio');
    studioBtn.setAttribute('aria-label', 'Harness Studio');
    studioBtn.title = '打开 Harness Studio 总控与设置中心';
    studioBtn.innerHTML = `${STUDIO_ICON}<span class="hs-sb-label">Harness Studio</span>`;
    studioBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      studio.openStudioSettings('modules');
    });
    btnMap.set('studio', studioBtn);
    list.appendChild(studioBtn);

    wrap.appendChild(list);
    return wrap;
  }

  function syncCollapsedAttr() {
    if (!groupEl || !groupEl.isConnected) return;
    const sidebar = document.querySelector('[data-slot="sidebar"]');
    const col = document.querySelector(`[data-slot="root"] ${C('sidebarCol')}`) || sidebar;
    const rect = col ? col.getBoundingClientRect() : null;
    const isNarrow = Boolean(
      (sidebar && sidebar.querySelector('[data-collapsed="true"]')) ||
      (rect && rect.width > 0 && rect.width < 110)
    );
    if (isNarrow) groupEl.setAttribute('data-collapsed', '1');
    else groupEl.removeAttribute('data-collapsed');
  }

  function renderBadgeOnButton(moduleId) {
    const btn = btnMap.get(moduleId);
    if (!btn) return;
    const badge = btn.querySelector('.hs-sb-badge');
    if (!badge) return;
    const n = Number(badgeMap.get(moduleId) || 0);
    if (n > 0) {
      badge.textContent = n > 99 ? '99+' : String(n);
      badge.hidden = false;
    } else {
      badge.textContent = '';
      badge.hidden = true;
    }
  }

  function ensureMounted() {
    if (disposed) return;
    ensureStyle();
    const target = findSidebarMountTarget();
    if (!target || !target.parent) return;

    // 已经稳定挂载在正确的父容器内，只更新折叠态即可，绝不反复搬运引发 DOM 死循环
    if (groupEl && groupEl.isConnected && groupEl.parentElement === target.parent) {
      syncCollapsedAttr();
      return;
    }

    const stale = document.getElementById(GROUP_ID);
    if (stale && stale !== groupEl) stale.remove();

    if (!groupEl) {
      groupEl = buildGroupElement();
    }

    if (target.afterEl && target.afterEl.parentElement === target.parent) {
      target.afterEl.insertAdjacentElement('afterend', groupEl);
    } else if (target.beforeEl && target.beforeEl.parentElement === target.parent) {
      target.parent.insertBefore(groupEl, target.beforeEl);
    } else {
      target.parent.appendChild(groupEl);
    }
    syncCollapsedAttr();
  }

  function scheduleEnsure() {
    if (disposed || ensureTimer) return;
    ensureTimer = setTimeout(() => {
      ensureTimer = null;
      ensureMounted();
    }, 150);
  }

  function syncEnabled(nextEnabled) {
    if (nextEnabled && typeof nextEnabled === 'object') {
      enabledMap = { ...enabledMap, ...nextEnabled };
    }
    for (const item of SIDEBAR_MODULES) {
      const btn = btnMap.get(item.id);
      if (btn) btn.hidden = !enabledMap[item.id];
    }
    ensureMounted();
  }

  function setActive(moduleId, isOpen) {
    activeMap.set(moduleId, Boolean(isOpen));
    const btn = btnMap.get(moduleId);
    if (btn) btn.setAttribute('data-active', isOpen ? 'true' : 'false');
  }

  function setBadge(moduleId, count) {
    const n = Number(count || 0);
    badgeMap.set(moduleId, Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
    renderBadgeOnButton(moduleId);
  }

  function onCounts(moduleId, counts) {
    if (!counts || typeof counts !== 'object') return;
    if (moduleId === 'tiny-inbox') {
      setBadge('tiny-inbox', Number(counts.unread || 0));
    }
  }

  function getAnchorRect(moduleId) {
    const btn = btnMap.get(moduleId) || btnMap.get('studio');
    if (btn && btn.isConnected) {
      const r = btn.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return r;
    }
    const sidebar = document.querySelector(`[data-slot="root"] ${C('sidebarCol')}`) || document.querySelector('[data-slot="sidebar"]');
    if (sidebar) {
      const r = sidebar.getBoundingClientRect();
      if (r.right > 0) return r;
    }
    return null;
  }

  function start() {
    if (started) return;
    started = true;
    disposed = false;
    ensureMounted();
    scanTimer = setInterval(() => {
      if (!disposed) ensureMounted();
    }, 1500);
    try {
      observer = new MutationObserver((records) => {
        if (disposed) return;
        // 忽略我们自己分组内部的微调，防止触发自激循环
        const onlySelf = records.every((r) => groupEl && (r.target === groupEl || groupEl.contains(r.target)));
        if (onlySelf) return;
        scheduleEnsure();
      });
      if (document.body) {
        observer.observe(document.body, { childList: true, subtree: true });
      }
    } catch {}
  }

  function stop() {
    disposed = true;
    started = false;
    if (ensureTimer) { clearTimeout(ensureTimer); ensureTimer = null; }
    if (scanTimer) { clearInterval(scanTimer); scanTimer = null; }
    if (observer) { try { observer.disconnect(); } catch {} observer = null; }
    try { groupEl?.remove(); } catch {}
    groupEl = null;
    btnMap.clear();
    try { document.getElementById(STYLE_ID)?.remove(); } catch {}
  }

  studio.sidebar = {
    start,
    stop,
    syncEnabled,
    setActive,
    setBadge,
    onCounts,
    getAnchorRect,
    ensureMounted,
  };
})(typeof window !== 'undefined' ? window : globalThis);
