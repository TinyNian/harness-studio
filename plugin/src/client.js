/* Harness Studio — Antigravity Host Client (Onboarding Wizard + Environment Doctor + 7-Module Card Selector) */
(function () {
  'use strict';

  const boot = window.__HARNESS_STUDIO_BOOT__ || {};
  const BINDING = boot.binding || '__harnessStudioRpc';
  const CODE_HASH = boot.codeHash || 'v1';

  if (window.__harnessStudio && window.__harnessStudio.codeHash === CODE_HASH) {
    return;
  }
  if (window.__harnessStudio && typeof window.__harnessStudio.stop === 'function') {
    try { window.__harnessStudio.stop(); } catch {}
  }

  const NAV_STYLE_ID = 'harness-studio-nav-style';
  const NAV_TEST_ID = 'sidebar-nav-item-harness-studio';
  const HOST_ID = 'harness-studio-popover-host';
  const NAV_ICON = '<svg class="hs-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>';

  let disposed = false;
  let reqSeq = 1;
  let navBtn = null;
  let host = null;
  let shadow = null;
  let scanTimer = null;
  let panelOpen = false;
  let activeTab = 'modules'; // 'modules' | 'doctor' | 'community'
  let state = {
    catalog: null,
    config: null,
    doctor: null,
    runtime: {},
    draftEnabled: {},
    dirty: false,
    busy: false,
    toast: '',
  };
  const pendingRpc = new Map();

  function rpc(action, payload = {}) {
    return new Promise((resolve) => {
      const fn = window[BINDING];
      if (typeof fn !== 'function') {
        resolve({ ok: false, error: 'Harness Studio 后台未就绪，请稍后再试' });
        return;
      }
      const id = `hs_${reqSeq++}_${Date.now().toString(36)}`;
      const timer = setTimeout(() => {
        pendingRpc.delete(id);
        resolve({ ok: false, error: '请求超时' });
      }, 30000);
      pendingRpc.set(id, { resolve, timer });
      try {
        fn(JSON.stringify({ id, action, payload }));
      } catch (err) {
        clearTimeout(timer);
        pendingRpc.delete(id);
        resolve({ ok: false, error: String(err?.message || err) });
      }
    });
  }

  function resolveRpc(id, result) {
    const entry = pendingRpc.get(id);
    if (!entry) return;
    pendingRpc.delete(id);
    clearTimeout(entry.timer);
    entry.resolve(result || { ok: false, error: '空响应' });
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    state.toast = msg;
    render();
    setTimeout(() => {
      if (state.toast === msg) {
        state.toast = '';
        render();
      }
    }, 3200);
  }

  function ensureNavStyle() {
    if (document.getElementById(NAV_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = NAV_STYLE_ID;
    style.textContent = [
      '.hs-nav-item{display:flex;align-items:center;gap:6px;width:100%;height:32px;padding:6px 8px;border:0;border-radius:7px;background:transparent;color:var(--secondary-foreground,inherit);font:inherit;font-size:14px;font-weight:500;line-height:20px;text-align:left;cursor:pointer;transition:background-color .12s ease,color .12s ease;}',
      '.hs-nav-item:hover{background:var(--sidebar-muted,rgba(128,128,128,.12));color:var(--foreground,inherit);}',
      '.hs-nav-item[data-active="true"]{background:var(--sidebar-muted,rgba(59,108,246,.14));color:var(--foreground,inherit);}',
      '.hs-nav-icon{width:16px;height:16px;flex:none;color:#3b6cf6;}',
      '.hs-nav-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;}',
      '.hs-nav-pill{font-size:10px;padding:1px 6px;border-radius:999px;background:rgba(59,108,246,.12);color:#3b6cf6;font-weight:600;}',
    ].join('');
    document.head.appendChild(style);
  }

  function findSidebarContainer() {
    const known = document.querySelector('[data-testid="sidebar-nav-item-role-manager"], [data-testid="sidebar-nav-item-daily-session-hub"], [data-testid="sidebar-nav-item-system-control"]');
    if (known && known.parentElement) return known.parentElement;
    const candidates = document.querySelectorAll('nav, [role="navigation"], aside');
    for (const el of candidates) {
      if (el.offsetWidth > 120 && el.offsetWidth < 360 && el.offsetHeight > 200) {
        return el;
      }
    }
    return null;
  }

  function ensureNavButton() {
    if (disposed) return;
    ensureNavStyle();
    const existing = document.querySelector(`[data-testid="${NAV_TEST_ID}"]`);
    if (existing) {
      navBtn = existing;
      return;
    }
    const container = findSidebarContainer();
    if (!container) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'hs-nav-item';
    btn.setAttribute('data-testid', NAV_TEST_ID);
    btn.innerHTML = `${NAV_ICON}<span class="hs-nav-label">Harness Studio</span><span class="hs-nav-pill">套件</span>`;
    btn.addEventListener('click', () => togglePanel());
    container.insertBefore(btn, container.firstChild);
    navBtn = btn;
  }

  function ensureHost() {
    if (host && document.body.contains(host)) return;
    host = document.createElement('div');
    host.id = HOST_ID;
    host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;';
    document.body.appendChild(host);
    shadow = host.attachShadow({ mode: 'open' });
  }

  function setPanelOpen(open) {
    panelOpen = Boolean(open);
    if (navBtn) navBtn.setAttribute('data-active', panelOpen ? 'true' : 'false');
    if (panelOpen) {
      ensureHost();
      refreshState();
    }
    render();
  }

  function togglePanel() {
    setPanelOpen(!panelOpen);
  }

  async function refreshState() {
    state.busy = true;
    render();
    const res = await rpc('getState');
    state.busy = false;
    if (res && res.ok) {
      state.catalog = res.catalog;
      state.config = res.config;
      state.doctor = res.doctor;
      state.runtime = res.runtime || {};
      if (!state.dirty) {
        state.draftEnabled = { ...(res.config?.enabledModules || {}) };
      }
    }
    render();
  }

  async function applyModules() {
    state.busy = true;
    render();
    const res = await rpc('applyConfig', {
      enabledModules: state.draftEnabled,
      onboardingCompleted: true,
    });
    state.busy = false;
    if (res && res.ok) {
      state.config = res.config;
      state.runtime = res.runtime || {};
      state.dirty = false;
      showToast('已应用模块配置并实时热生效');
    } else {
      showToast(`应用失败：${res?.error || '未知错误'}`);
    }
    render();
  }

  async function runDoctorNow() {
    state.busy = true;
    render();
    const res = await rpc('runDoctor');
    state.busy = false;
    if (res && res.ok) {
      state.doctor = res.doctor;
      showToast(`体检完成：当前环境适配度 ${res.doctor.score}/100`);
    }
    render();
  }

  async function saveWorkspaceAndInit(doInit) {
    const wsInput = shadow?.getElementById('hs-ws-input');
    const userInput = shadow?.getElementById('hs-user-input');
    const asstInput = shadow?.getElementById('hs-asst-input');
    const workspaceDir = wsInput ? wsInput.value.trim() : state.config?.workspaceDir;
    const userName = userInput ? userInput.value.trim() : state.config?.userName;
    const assistantName = asstInput ? asstInput.value.trim() : state.config?.assistantName;

    state.busy = true;
    render();
    const res = await rpc(doInit ? 'initWorkspace' : 'saveIdentity', {
      workspaceDir,
      userName,
      assistantName,
    });
    state.busy = false;
    if (res && res.ok) {
      state.config = res.config;
      if (res.doctor) state.doctor = res.doctor;
      showToast(doInit ? `角色基座已就绪（新建 ${res.createdCount || 0} 个模板文件）` : '身份与工作区配置已保存');
    } else {
      showToast(`操作失败：${res?.error || '未知错误'}`);
    }
    render();
  }

  async function copyDiagnostic() {
    const res = await rpc('exportDiagnostic');
    if (!res || !res.ok) {
      showToast('生成诊断报告失败');
      return;
    }
    try {
      await navigator.clipboard.writeText(res.markdown);
      showToast('脱敏诊断报告已复制，可直接粘贴到 GitHub Issue');
    } catch {
      showToast('剪贴板受限，可在终端运行 harness-studio diagnostic 获取');
    }
  }

  function renderModulesTab() {
    const mods = state.catalog?.modules || [];
    const conflicts = state.doctor?.conflicts || [];
    const enabledCount = Object.values(state.draftEnabled).filter(Boolean).length;

    const cards = mods.map((mod) => {
      const checked = Boolean(state.draftEnabled[mod.id]);
      const rt = state.runtime[mod.id] || {};
      const conflict = conflicts.find((c) => c.moduleId === mod.id);
      const statusText = conflict
        ? '已有独立旧版（默认跳过）'
        : rt.running
          ? '运行中'
          : checked
            ? '待应用启动'
            : '未启用';
      const statusCls = conflict ? 'warn' : rt.running ? 'ok' : 'muted';
      const triggers = (mod.triggers || []).slice(0, 2).map((t) => `<span class="tag">${esc(t)}</span>`).join('');
      const bullets = (mod.highlights || []).map((h) => `<li>${esc(h)}</li>`).join('');

      return `
        <div class="card ${checked ? 'card-on' : ''}" data-mod="${esc(mod.id)}">
          <div class="card-head">
            <div>
              <div class="card-title-row">
                <span class="card-title">${esc(mod.name)}</span>
                <span class="badge">${esc(mod.badge)}</span>
              </div>
              <div class="card-sub">${esc(mod.enName)}</div>
            </div>
            <label class="switch">
              <input type="checkbox" data-toggle="${esc(mod.id)}" ${checked ? 'checked' : ''} />
              <span class="slider"></span>
            </label>
          </div>
          <p class="card-desc">${esc(mod.tagline)}</p>
          <ul class="card-list">${bullets}</ul>
          <div class="card-foot">
            <div class="tags">${triggers || '<span class="tag">实时皮肤联动</span>'}</div>
            <span class="dot-status ${statusCls}">${esc(statusText)}</span>
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="toolbar">
        <div class="toolbar-info">
          <strong>已选 ${enabledCount} / ${mods.length} 个模块</strong>
          <span class="muted-text">所有模块共用同一套 @@角色名 显性自然语言协议与本地 Context 基座</span>
        </div>
        <div class="toolbar-actions">
          <button class="btn btn-ghost" data-preset="recommended">新手推荐 (6)</button>
          <button class="btn btn-ghost" data-preset="all">全部开启 (7)</button>
          <button class="btn btn-primary" id="hs-apply-btn" ${state.busy ? 'disabled' : ''}>
            ${state.dirty ? '应用勾选并热生效 *' : '应用并同步状态'}
          </button>
        </div>
      </div>
      <div class="cards-grid">${cards}</div>
    `;
  }

  function renderDoctorTab() {
    const doc = state.doctor;
    const cfg = state.config || {};
    if (!doc) return '<div class="empty">正在执行本地环境体检…</div>';

    const scoreCls = doc.grade === 'ready' ? 'ok' : doc.grade === 'partial' ? 'warn' : 'fail';
    const rows = (doc.checks || []).map((c) => {
      const icon = c.status === 'pass' ? '✓' : c.status === 'warn' ? '!' : '✕';
      return `
        <div class="check-row">
          <span class="check-icon ${c.status}">${icon}</span>
          <div class="check-body">
            <div class="check-title">${esc(c.title)}</div>
            <div class="check-detail">${esc(c.detail)}</div>
            ${c.fix ? `<div class="check-fix">建议：${esc(c.fix)}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="doctor-hero">
        <div class="score-ring ${scoreCls}">
          <div class="score-num">${doc.score}</div>
          <div class="score-cap">适配度</div>
        </div>
        <div class="doctor-meta">
          <h3>${esc(doc.gradeLabel)}</h3>
          <p>平台：${esc(doc.environment.platform)} (${esc(doc.environment.arch)}) · Node v${esc(doc.environment.nodeVersion)} · Python ${esc(doc.environment.pythonVersion || '未检测')}</p>
          <div class="btn-row">
            <button class="btn btn-ghost" id="hs-recheck-btn" ${state.busy ? 'disabled' : ''}>重新体检</button>
            <button class="btn btn-ghost" id="hs-copy-diag-btn">复制脱敏诊断包</button>
          </div>
        </div>
      </div>

      <div class="panel-box">
        <h4>工作区与角色称呼适配</h4>
        <div class="form-grid">
          <label>
            <span>本地工作区目录（存放 06_Agents 角色）</span>
            <input id="hs-ws-input" type="text" value="${esc(cfg.workspaceDir || '')}" placeholder="~/Documents/HarnessWorkspace" />
          </label>
          <label>
            <span>你的称呼</span>
            <input id="hs-user-input" type="text" value="${esc(cfg.userName || '你')}" />
          </label>
          <label>
            <span>默认助手称呼</span>
            <input id="hs-asst-input" type="text" value="${esc(cfg.assistantName || '助手')}" />
          </label>
        </div>
        <div class="btn-row" style="margin-top:10px;">
          <button class="btn btn-primary" id="hs-init-ws-btn" ${state.busy ? 'disabled' : ''}>一键初始化角色基座</button>
          <button class="btn btn-ghost" id="hs-save-id-btn" ${state.busy ? 'disabled' : ''}>仅保存配置</button>
        </div>
      </div>

      <div class="checks-list">${rows}</div>
    `;
  }

  function renderCommunityTab() {
    return `
      <div class="panel-box">
        <h4>开源共创：用一手环境资料一起打磨 Harness Studio</h4>
        <p class="muted-text" style="margin:6px 0 12px;line-height:1.6;">
          不同系统（macOS / Windows / Linux）和不同版本的 Antigravity 宿主可能存在 CDP 端口、DOM 选择器或路径差异。
          遇到任何卡点，请先点击下方按钮复制<strong>已自动脱敏</strong>的环境诊断报告，前往 GitHub 仓库提交 Issue 或直接发起 PR。
        </p>
        <div class="btn-row">
          <button class="btn btn-primary" id="hs-copy-diag-btn-2">一键复制脱敏诊断包（Markdown）</button>
          <a class="btn btn-ghost" href="https://github.com/yiliqi78/harness-studio/issues/new/choose" target="_blank" rel="noreferrer">提交环境适配 / Bug Issue ↗</a>
          <a class="btn btn-ghost" href="https://github.com/yiliqi78/harness-studio" target="_blank" rel="noreferrer">打开 GitHub 仓库 ↗</a>
        </div>
      </div>

      <div class="panel-box">
        <h4>@@角色化速查（在任意对话中直接输入）</h4>
        <div class="cheat-grid">
          <div><code>@@角色管理</code> — 管理角色花名册、四步新建角色、检查记忆限容</div>
          <div><code>@@任务管理</code> — 聚拢今日会话、推进遗留待办与周期洞察</div>
          <div><code>@@系统中控</code> — 12 项系统健康体检、上下文透视、脚本管理</div>
          <div><code>@@团队通讯</code> — 汇总多来源消息、助手值守草稿与转待办</div>
          <div><code>@@思维行囊</code> — 随时存灵感便签、Pin 悬浮球、处理后归档</div>
          <div><code>@@超级小熊</code> — 汇总今日战绩与成果夸夸时间线</div>
        </div>
      </div>
    `;
  }

  function render() {
    if (!shadow) return;
    if (!panelOpen) {
      shadow.innerHTML = '';
      host.style.pointerEvents = 'none';
      return;
    }
    host.style.pointerEvents = 'auto';

    const bodyHtml = activeTab === 'modules'
      ? renderModulesTab()
      : activeTab === 'doctor'
        ? renderDoctorTab()
        : renderCommunityTab();

    const docScore = state.doctor ? `${state.doctor.score}分` : '体检中';

    shadow.innerHTML = `
      <style>
        *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Helvetica Neue",sans-serif;}
        .backdrop{position:fixed;inset:0;background:rgba(15,23,42,.26);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:24px;}
        .modal{width:min(960px,92vw);max-height:86vh;background:rgba(252,253,255,.96);color:#182032;border:1px solid rgba(148,163,184,.32);border-radius:18px;box-shadow:0 24px 64px rgba(15,23,42,.18);display:flex;flex-direction:column;overflow:hidden;}
        .header{padding:18px 22px 14px;border-bottom:1px solid rgba(148,163,184,.2);display:flex;align-items:center;justify-content:space-between;gap:12px;background:linear-gradient(180deg,#ffffff 0%,#f7f9fc 100%);}
        .brand h2{margin:0;font-size:18px;font-weight:700;letter-spacing:-.01em;}
        .brand p{margin:3px 0 0;font-size:12px;color:#5b677c;}
        .tabs{display:flex;gap:6px;padding:10px 22px 0;background:#f7f9fc;border-bottom:1px solid rgba(148,163,184,.18);}
        .tab{border:0;background:transparent;padding:9px 14px;font-size:13px;font-weight:600;color:#5b677c;cursor:pointer;border-bottom:2px solid transparent;border-radius:8px 8px 0 0;}
        .tab.active{color:#2557e8;border-bottom-color:#2557e8;background:#ffffff;}
        .content{padding:18px 22px 22px;overflow:auto;flex:1;}
        .toolbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;padding:12px 14px;background:#f4f7fc;border:1px solid rgba(59,108,246,.14);border-radius:12px;}
        .toolbar-info{display:flex;flex-direction:column;gap:2px;font-size:13px;}
        .muted-text{font-size:12px;color:#64748b;}
        .toolbar-actions,.btn-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
        .btn{border:1px solid rgba(148,163,184,.36);background:#fff;color:#1e293b;padding:7px 13px;border-radius:9px;font-size:12.5px;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:5px;}
        .btn:hover{background:#f8fafc;}
        .btn-primary{background:#2557e8;border-color:#2557e8;color:#fff;}
        .btn-primary:hover{background:#1d47c4;}
        .btn:disabled{opacity:.55;cursor:not-allowed;}
        .close-btn{border:0;background:rgba(148,163,184,.16);color:#334155;width:30px;height:30px;border-radius:8px;font-size:16px;cursor:pointer;}
        .cards-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;}
        .card{border:1px solid rgba(148,163,184,.28);border-radius:14px;padding:14px;background:#fff;display:flex;flex-direction:column;gap:8px;transition:border-color .15s,box-shadow .15s;}
        .card-on{border-color:rgba(37,87,232,.48);box-shadow:0 6px 20px rgba(37,87,232,.07);}
        .card-head{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;}
        .card-title-row{display:flex;align-items:center;gap:6px;}
        .card-title{font-size:15px;font-weight:700;}
        .card-sub{font-size:11.5px;color:#64748b;margin-top:2px;}
        .badge{font-size:10.5px;padding:2px 7px;border-radius:999px;background:#eef3ff;color:#2557e8;font-weight:600;}
        .card-desc{margin:0;font-size:12.5px;line-height:1.5;color:#334155;}
        .card-list{margin:0;padding-left:16px;font-size:12px;color:#475569;line-height:1.55;}
        .card-foot{margin-top:auto;padding-top:8px;border-top:1px dashed rgba(148,163,184,.25);display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;}
        .tags{display:flex;gap:4px;flex-wrap:wrap;}
        .tag{font-size:11px;padding:2px 6px;border-radius:6px;background:#f1f5f9;color:#334155;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;}
        .dot-status{font-size:11px;font-weight:600;}
        .dot-status.ok{color:#15803d;}
        .dot-status.warn{color:#b45309;}
        .dot-status.muted{color:#64748b;}
        .switch{position:relative;display:inline-block;width:38px;height:22px;flex:none;}
        .switch input{opacity:0;width:0;height:0;}
        .slider{position:absolute;cursor:pointer;inset:0;background:#cbd5e1;border-radius:999px;transition:.18s;}
        .slider:before{content:"";position:absolute;height:16px;width:16px;left:3px;bottom:3px;background:#fff;border-radius:50%;transition:.18s;box-shadow:0 1px 3px rgba(0,0,0,.2);}
        .switch input:checked + .slider{background:#2557e8;}
        .switch input:checked + .slider:before{transform:translateX(16px);}
        .doctor-hero{display:flex;align-items:center;gap:18px;padding:16px;background:#f8fafd;border:1px solid rgba(148,163,184,.24);border-radius:14px;margin-bottom:14px;}
        .score-ring{width:76px;height:76px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;border:4px solid #2557e8;flex:none;}
        .score-ring.ok{border-color:#16a34a;color:#15803d;}
        .score-ring.warn{border-color:#d97706;color:#b45309;}
        .score-ring.fail{border-color:#dc2626;color:#b91c1c;}
        .score-num{font-size:24px;font-weight:800;line-height:1;}
        .score-cap{font-size:10.5px;margin-top:2px;}
        .doctor-meta h3{margin:0 0 4px;font-size:16px;}
        .doctor-meta p{margin:0 0 10px;font-size:12.5px;color:#475569;}
        .panel-box{border:1px solid rgba(148,163,184,.24);border-radius:14px;padding:14px 16px;background:#fff;margin-bottom:14px;}
        .panel-box h4{margin:0 0 8px;font-size:14px;}
        .form-grid{display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px;}
        .form-grid label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#475569;}
        .form-grid input{padding:7px 10px;border:1px solid rgba(148,163,184,.4);border-radius:8px;font-size:12.5px;}
        .checks-list{display:flex;flex-direction:column;gap:8px;}
        .check-row{display:flex;gap:10px;padding:10px 12px;border:1px solid rgba(148,163,184,.2);border-radius:10px;background:#fff;}
        .check-icon{width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;flex:none;}
        .check-icon.pass{background:#dcfce7;color:#15803d;}
        .check-icon.warn{background:#fef3c7;color:#b45309;}
        .check-icon.fail{background:#fee2e2;color:#b91c1c;}
        .check-title{font-size:13px;font-weight:600;}
        .check-detail{font-size:12px;color:#475569;margin-top:2px;}
        .check-fix{font-size:11.5px;color:#b45309;margin-top:3px;}
        .cheat-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12.5px;color:#334155;}
        .cheat-grid code{background:#eef3ff;color:#2557e8;padding:2px 6px;border-radius:6px;font-weight:600;}
        .toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:9px 16px;border-radius:999px;font-size:12.5px;box-shadow:0 8px 24px rgba(15,23,42,.25);}
      </style>
      <div class="backdrop" id="hs-backdrop">
        <div class="modal" role="dialog" aria-label="Harness Studio 引导中心">
          <div class="header">
            <div class="brand">
              <h2>Harness Studio · 角色工程化工作台</h2>
              <p>一套插件 · 卡片按需选装 · @@角色名 显性自然语言与图形面板全打通</p>
            </div>
            <button class="close-btn" id="hs-close-btn" title="关闭">✕</button>
          </div>
          <div class="tabs">
            <button class="tab ${activeTab === 'modules' ? 'active' : ''}" data-tab="modules">🎯 选装卡片 (7)</button>
            <button class="tab ${activeTab === 'doctor' ? 'active' : ''}" data-tab="doctor">🩺 环境体检 (${esc(docScore)})</button>
            <button class="tab ${activeTab === 'community' ? 'active' : ''}" data-tab="community">🤝 共创与反馈</button>
          </div>
          <div class="content">${bodyHtml}</div>
        </div>
        ${state.toast ? `<div class="toast">${esc(state.toast)}</div>` : ''}
      </div>
    `;

    shadow.getElementById('hs-close-btn')?.addEventListener('click', () => setPanelOpen(false));
    shadow.getElementById('hs-backdrop')?.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'hs-backdrop') setPanelOpen(false);
    });
    shadow.querySelectorAll('[data-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        activeTab = el.getAttribute('data-tab') || 'modules';
        render();
      });
    });
    shadow.querySelectorAll('[data-toggle]').forEach((el) => {
      el.addEventListener('change', () => {
        const id = el.getAttribute('data-toggle');
        state.draftEnabled[id] = Boolean(el.checked);
        state.dirty = true;
        render();
      });
    });
    shadow.querySelectorAll('[data-preset]').forEach((el) => {
      el.addEventListener('click', () => {
        const preset = el.getAttribute('data-preset');
        const mods = state.catalog?.modules || [];
        for (const m of mods) {
          state.draftEnabled[m.id] = preset === 'all' ? true : Boolean(m.defaultEnabled);
        }
        state.dirty = true;
        render();
      });
    });
    shadow.getElementById('hs-apply-btn')?.addEventListener('click', applyModules);
    shadow.getElementById('hs-recheck-btn')?.addEventListener('click', runDoctorNow);
    shadow.getElementById('hs-init-ws-btn')?.addEventListener('click', () => saveWorkspaceAndInit(true));
    shadow.getElementById('hs-save-id-btn')?.addEventListener('click', () => saveWorkspaceAndInit(false));
    shadow.getElementById('hs-copy-diag-btn')?.addEventListener('click', copyDiagnostic);
    shadow.getElementById('hs-copy-diag-btn-2')?.addEventListener('click', copyDiagnostic);
  }

  function start() {
    ensureNavButton();
    scanTimer = setInterval(ensureNavButton, 2000);
    if (boot.autoOpenOnboarding) {
      setTimeout(() => {
        if (!disposed && !panelOpen) setPanelOpen(true);
      }, 900);
    }
  }

  function stop() {
    disposed = true;
    if (scanTimer) clearInterval(scanTimer);
    try { navBtn?.remove(); } catch {}
    try { host?.remove(); } catch {}
  }

  window.__harnessStudio = {
    codeHash: CODE_HASH,
    resolveRpc,
    open: () => setPanelOpen(true),
    close: () => setPanelOpen(false),
    stop,
  };

  start();
})();
