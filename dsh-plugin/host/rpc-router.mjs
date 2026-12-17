// Harness Studio DSH Host — Unified Same-Origin HTTP / RPC / Asset / SSE Router
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import {
  initStarterWorkspace,
  loadCatalog,
  loadConfig,
  REPO_ROOT,
  saveConfig,
} from '../../plugin/src/config.mjs';
import { checkUpdate, getLocalVersionInfo, performUpdate } from '../../plugin/src/updater.mjs';
import {
  exportDshFeedbackFile,
  formatDshDiagnosticMarkdown,
  formatDshFeedbackBundleMarkdown,
  runDshDoctor,
} from './dsh-doctor.mjs';

const require = createRequire(import.meta.url);
const themeStore = require('../../shared/runtime/theme-store.cjs');

/**
 * DSH 端独立主题存储路径：
 * 默认写入 ~/.harness-studio/dsh-theme.json，与 Antigravity 的 ~/.harness-studio/theme.json 隔离，
 * 避免在 DeepSeek Harness 中切换外观时联动修改 Antigravity 皮肤。
 */
export function resolveDshThemePath(env = process.env) {
  if (env && env.HARNESS_THEME_FILE) return path.resolve(env.HARNESS_THEME_FILE);
  return path.join(themeStore.resolveStudioHome(env), 'dsh-theme.json');
}

function dshThemeReadOpts() {
  return { themePath: resolveDshThemePath(), autoPersistMigration: false };
}

function dshThemeWriteOpts() {
  return { themePath: resolveDshThemePath() };
}

export const WEB_ROUTE_PATH = '/plugins/dsh-harness-studio';
export const ROUTE_PREFIX = `${WEB_ROUTE_PATH}/`;
const MAX_BODY_BYTES = 4 * 1024 * 1024;

const ALLOWED_MODULES = new Set([
  'role-manager',
  'daily-session-hub',
  'system-control',
  'tiny-inbox',
  'mind-pack',
  'praise-me',
  'harness-theme',
]);

const MIME_BY_EXT = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const SAFE_ASSET_EXTS = new Set(Object.keys(MIME_BY_EXT));

async function readBodyText(req, limitBytes = MAX_BODY_BYTES) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > limitBytes) {
      throw new Error('payload too large');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function sendJson(res, status, obj) {
  const raw = JSON.stringify(obj);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  });
  res.end(raw);
}

function isSameOriginPostAllowed(req) {
  const fetchSite = String(req.headers?.['sec-fetch-site'] || '').trim().toLowerCase();
  if (!fetchSite) return true;
  return fetchSite === 'same-origin' || fetchSite === 'none';
}

function resolveSafeFile(baseDir, relPath) {
  if (!relPath || relPath.includes('\0')) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(relPath);
  } catch {
    return null;
  }
  if (decoded.includes('\0') || decoded.startsWith('/') || decoded.startsWith('\\')) return null;
  const segments = decoded.split(/[\\/]+/);
  if (segments.some((s) => s === '..' || s === '.')) return null;

  const baseResolved = path.resolve(baseDir);
  const full = path.resolve(baseResolved, decoded);
  if (full !== baseResolved && !full.startsWith(baseResolved + path.sep)) return null;
  return full;
}

export function resolveStaticAssetPath(assetSubPath) {
  const clean = String(assetSubPath || '').replace(/^\/+/, '');
  if (!clean) return null;

  // 1) shared/<relPath>
  if (clean.startsWith('shared/')) {
    const rel = clean.slice('shared/'.length);
    // Block CJS/Python/backend scripts from being exposed to browser
    const ext = path.extname(rel).toLowerCase();
    if (!SAFE_ASSET_EXTS.has(ext) || ext === '.cjs' || ext === '.py') return null;
    if (rel.startsWith('runtime/') && !rel.endsWith('.js')) return null;
    return resolveSafeFile(path.join(REPO_ROOT, 'shared'), rel);
  }

  // 2) modules/<moduleId>/(plugin/)?(ui|assets|src)/<relPath>
  const modMatch = /^modules\/([^/]+)\/(?:plugin\/)?(ui|assets|src)\/(.+)$/.exec(clean);
  if (modMatch) {
    const [, moduleId, area, rel] = modMatch;
    if (!ALLOWED_MODULES.has(moduleId)) return null;
    const ext = path.extname(rel).toLowerCase();
    if (!SAFE_ASSET_EXTS.has(ext)) return null;
    // Only harness-theme exposes plugin/src/* (bridge.css, engines/*.js)
    if (area === 'src') {
      if (moduleId !== 'harness-theme') return null;
      if (!['.css', '.js', '.svg'].includes(ext)) return null;
    }
    return resolveSafeFile(path.join(REPO_ROOT, 'modules', moduleId, 'plugin', area), rel);
  }

  return null;
}

export function createRpcRouter(deps = {}) {
  const orchestrator = deps.orchestrator;
  const dshSessions = deps.dshSessions;
  const dshServices = deps.dshServices || {
    webServer: true,
    sessionPersistence: Boolean(dshSessions?.available),
    sessionQuery: Boolean(dshSessions?.available),
  };
  const logger = deps.logger || {
    info: (...args) => console.log('[dsh-harness-studio]', ...args),
    warn: (...args) => console.warn('[dsh-harness-studio]', ...args),
  };
  const env = deps.env || process.env;
  const catalog = orchestrator?.catalog || loadCatalog();

  let lastDoctorReport = null;
  const sseClients = new Set();

  function broadcastSse(eventType, data = {}) {
    if (!sseClients.size) return;
    const payload = JSON.stringify({ type: eventType, ts: Date.now(), ...data });
    const msg = `data: ${payload}\n\n`;
    for (const res of Array.from(sseClients)) {
      try {
        res.write(msg);
      } catch {
        sseClients.delete(res);
      }
    }
  }

  async function runDoctorFresh() {
    const report = await runDshDoctor({
      env,
      catalog,
      runtimeInfo: orchestrator ? orchestrator.getRuntimeSummary() : {},
      dshServices,
    });
    lastDoctorReport = report;
    return report;
  }

  // ==================== Studio Master RPC ====================
  async function handleStudioRpc(action, payload = {}) {
    const p = payload && typeof payload === 'object' ? payload : {};
    switch (action) {
      case 'getState':
      case 'get_state': {
        if (!lastDoctorReport) await runDoctorFresh();
        return {
          ok: true,
          host: 'dsh',
          catalog,
          config: loadConfig(env),
          doctor: lastDoctorReport,
          runtime: orchestrator ? orchestrator.getRuntimeSummary() : {},
          counts: orchestrator ? orchestrator.getAllCounts() : {},
          localVersion: getLocalVersionInfo(),
          theme: themeStore.readThemeState(dshThemeReadOpts()),
        };
      }

      case 'runDoctor':
      case 'run_doctor': {
        const doctor = await runDoctorFresh();
        return { ok: true, doctor };
      }

      case 'applyConfig':
      case 'saveModules':
      case 'set_modules':
      case 'save_config': {
        const patch = {};
        if (p.enabledModules && typeof p.enabledModules === 'object') {
          patch.enabledModules = p.enabledModules;
        }
        if (typeof p.onboardingCompleted === 'boolean') {
          patch.onboardingCompleted = p.onboardingCompleted;
        } else if (action === 'applyConfig' || action === 'saveModules' || action === 'set_modules') {
          patch.onboardingCompleted = true;
        }
        if (typeof p.workspaceDir === 'string') patch.workspaceDir = p.workspaceDir;
        if (typeof p.userName === 'string') patch.userName = p.userName;
        if (typeof p.assistantName === 'string') patch.assistantName = p.assistantName;
        if (typeof p.renameModel === 'string') patch.renameModel = p.renameModel.trim();
        if (typeof p.autoSkipLegacyConflicts === 'boolean') {
          patch.autoSkipLegacyConflicts = p.autoSkipLegacyConflicts;
        }

        const next = saveConfig(patch, env);
        const runtime = orchestrator ? await orchestrator.reconcile(next) : {};
        broadcastSse('runtime_changed', { runtime, config: next });
        return { ok: true, config: next, runtime };
      }

      case 'saveIdentity':
      case 'save_identity': {
        const updates = {
          workspaceDir: p.workspaceDir,
          userName: p.userName,
          assistantName: p.assistantName,
        };
        if (typeof p.renameModel === 'string') {
          updates.renameModel = p.renameModel.trim();
        }
        const next = saveConfig(updates, env);
        const doctor = await runDoctorFresh();
        return { ok: true, config: next, doctor };
      }

      case 'initWorkspace':
      case 'init_workspace': {
        const initUpdates = {};
        if (p.userName !== undefined) initUpdates.userName = p.userName;
        if (p.assistantName !== undefined) initUpdates.assistantName = p.assistantName;
        if (typeof p.renameModel === 'string') initUpdates.renameModel = p.renameModel.trim();
        if (Object.keys(initUpdates).length) saveConfig(initUpdates, env);
        const initRes = initStarterWorkspace(p.workspaceDir, env);
        const doctor = await runDoctorFresh();
        return { ...initRes, doctor };
      }

      case 'exportDiagnostic':
      case 'get_diagnostic': {
        const report = await runDoctorFresh();
        return { ok: true, markdown: formatDshDiagnosticMarkdown(report), report };
      }

      case 'exportFeedback':
      case 'export_feedback': {
        const report = await runDoctorFresh();
        const opts = {
          category: p.category || '体验建议',
          summary: p.summary || '',
          detail: p.detail || '',
          outPath: p.outPath || '',
        };
        if (p.saveFile) {
          const saved = exportDshFeedbackFile(report, opts, env);
          return { ...saved, report };
        }
        return { ok: true, markdown: formatDshFeedbackBundleMarkdown(report, opts), report };
      }

      case 'checkUpdate':
      case 'check_update':
        return checkUpdate();

      case 'runUpdate':
      case 'perform_update': {
        const upd = performUpdate({ dryRun: Boolean(p.dryRun) });
        if (upd.ok && upd.updated && !upd.impact?.needsAppRestart && upd.impact?.affectedModules?.length) {
          try { await orchestrator?.reconcile(); } catch {}
        }
        return upd;
      }

      case 'themeGet':
      case 'get_theme':
      case 'theme_get':
        return { ok: true, theme: themeStore.readThemeState(dshThemeReadOpts()) };

      case 'themeUpdate':
      case 'set_theme':
      case 'theme_update': {
        const theme = themeStore.applyThemeAction(p, dshThemeWriteOpts());
        broadcastSse('theme_changed', { theme });
        return { ok: true, theme };
      }

      case 'runtimeStatus':
      case 'get_runtime':
        return {
          ok: true,
          runtime: orchestrator ? orchestrator.getRuntimeSummary() : {},
          counts: orchestrator ? orchestrator.getAllCounts() : {},
        };

      case 'dshSessionsSnapshot':
      case 'dsh_sessions_snapshot': {
        if (!dshSessions?.available) {
          return {
            ok: true,
            snapshot: { generatedAt: Date.now(), dayStart: 0, today: [], yesterday: [], totals: { today: 0, yesterday: 0, all: 0 } },
          };
        }
        const snapshot = await dshSessions.snapshot();
        return { ok: true, snapshot };
      }

      default:
        return { ok: false, error: `未知总控动作：${action}` };
    }
  }

  // ==================== Per-Module RPC Handlers ====================
  async function handleRoleManagerRpc(action, p) {
    const call = (method, reqPath, query = null, body = null, timeoutMs = 30000) =>
      orchestrator.callModuleApi('role-manager', method, reqPath, query, body, timeoutMs);

    switch (action) {
      case 'health': return call('GET', '/api/health');
      case 'config_get': return call('GET', '/api/config');
      case 'config_save': return call('POST', '/api/config', null, p);
      case 'roles_list': return call('GET', '/api/roles');
      case 'role_detail': return call('GET', `/api/roles/${encodeURIComponent(String(p.id || ''))}`);
      case 'role_context_prompt': return call('GET', `/api/roles/${encodeURIComponent(String(p.id || ''))}/context-prompt`);
      case 'role_file_read':
        return call('GET', `/api/roles/${encodeURIComponent(String(p.id || ''))}/file`, { path: p.path || '' });
      case 'role_file_write':
        return call('PUT', `/api/roles/${encodeURIComponent(String(p.id || ''))}/file`, null, {
          path: p.path || '',
          content: p.content ?? '',
          expected_mtime_ns: p.expected_mtime_ns ?? null,
          force: Boolean(p.force),
        });
      case 'role_init_module':
        return call('POST', `/api/roles/${encodeURIComponent(String(p.id || ''))}/init-module`, null, {
          module: p.module || '',
        });
      case 'role_wish_add':
        return call('POST', `/api/roles/${encodeURIComponent(String(p.id || ''))}/wish`, null, {
          content: p.content || '',
          severity: p.severity || 'normal',
        });
      case 'role_create': return call('POST', '/api/roles', null, p);
      case 'role_archive':
        return call('POST', `/api/roles/${encodeURIComponent(String(p.id || ''))}/archive`, null, {
          remove_from_registry: p.remove_from_registry !== false,
        });
      case 'role_unarchive':
        return call('POST', `/api/roles/${encodeURIComponent(String(p.id || ''))}/unarchive`, null, {
          register_to_index: p.register_to_index !== false,
        });
      case 'role_avatar_gen':
        return call('POST', `/api/roles/${encodeURIComponent(String(p.id || ''))}/avatar`, null, {
          prompt: p.prompt || '',
        }, 150000);
      case 'avatar_generate_draft':
        return call('POST', '/api/avatars/generate', null, {
          name: p.name || '',
          summary: p.summary || '',
          scenarios: p.scenarios || '',
          values: p.values || '',
          prompt: p.prompt || '',
        }, 150000);
      case 'avatars_sync': return call('POST', '/api/avatars/sync', null, { force: Boolean(p.force) });
      case 'avatars_status': return call('GET', '/api/avatars/status');
      case 'projects_discover': return call('GET', '/api/projects/discover');
      case 'projects_init_pm':
        return call('POST', '/api/projects/init-pm', null, {
          project_root: p.project_root || '',
          name: p.name || '',
        });
      case 'role_rename':
        return call('POST', `/api/roles/${encodeURIComponent(String(p.id || ''))}/rename`, null, {
          new_name: p.new_name || '',
        });
      case 'team_pool_list': return call('GET', '/api/team/pool');
      case 'role_team_preview': return call('GET', `/api/roles/${encodeURIComponent(String(p.id || ''))}/team-preview`);
      case 'role_team_publish':
        return call('POST', `/api/roles/${encodeURIComponent(String(p.id || ''))}/publish-team`, null, p, 45000);
      case 'repo_analyze': return call('POST', '/api/repo/analyze', null, { url: p.url || '' }, 45000);
      case 'repo_create': return call('POST', '/api/repo/create', null, p, 120000);
      case 'ideas_list': return call('GET', '/api/ideas');
      case 'idea_add':
        return call('POST', '/api/ideas', null, { content: p.content || '', tag: p.tag || '交互' });
      case 'idea_update':
        return call('POST', `/api/ideas/${encodeURIComponent(String(p.id || ''))}/update`, null, {
          status: p.status,
          content: p.content,
        });
      case 'idea_delete':
        return call('POST', `/api/ideas/${encodeURIComponent(String(p.id || ''))}/delete`, null, {});
      case 'insights_get':
        return call('GET', '/api/insights', {
          days: p.days !== undefined ? p.days : 30,
          refresh: p.refresh ? '1' : '0',
        }, null, 60000);
      case 'discovery_scan':
        return call('GET', '/api/discovery/scan', {
          days: p.days !== undefined ? p.days : 60,
          refresh: p.refresh ? '1' : '0',
        }, null, 60000);
      case 'discovery_synthesize':
        return call('POST', '/api/discovery/synthesize', null, {
          days: p.days !== undefined ? p.days : 60,
          refresh: Boolean(p.refresh),
        }, 110000);
      case 'role_event_record':
        return call('POST', '/api/events', null, {
          role_id: p.role_id || '',
          type: p.type || '',
          meta: p.meta || {},
        });
      case 'core_request': {
        const reqPath = String(p.path || '/api/health');
        if (!reqPath.startsWith('/api/')) {
          return { ok: false, error: '仅允许访问 /api/* 路径' };
        }
        return call(
          String(p.method || 'GET').toUpperCase(),
          reqPath,
          p.query || null,
          p.body !== undefined ? p.body : null,
          Number(p.timeoutMs || 30000),
        );
      }
      case 'templates_list': return call('GET', '/api/templates');
      case 'start_conversation':
        return {
          ok: true,
          mode: 'client_start',
          title: String(p.title || '来自角色管理的新会话').slice(0, 40),
          prompt: String(p.prompt || ''),
          tags: ['role-manager'],
        };
      default:
        return { ok: false, error: `未知操作(role-manager)：${action}` };
    }
  }

  async function handleDailySessionHubRpc(action, p) {
    const call = (method, reqPath, query = null, body = null, timeoutMs = 60000) =>
      orchestrator.callModuleApi('daily-session-hub', method, reqPath, query, body, timeoutMs);

    const fallbackEnrich = (convs) =>
      convs.map((c) => ({
        id: c.id,
        title: c.annotations?.title || '未命名 DSH 会话',
        summary: c.state?.summary || '',
        run_state: c.state?.runState || 'RUN_STATE_IDLE',
        create_time: c.metadata?.createTime || '',
        update_time: c.state?.updateTime || '',
        pinned: Boolean(c.annotations?.pinned),
        starred: Boolean(c.annotations?.starred),
        archived: Boolean(c.annotations?.archived),
        tags: c.annotations?.tags || ['dsh'],
        project_label: c._dsh?.project && c._dsh.project !== '未指定目录' ? c._dsh.project : '',
        origin_topic: c._dsh?.firstPrompt || c._dsh?.prompt || c.state?.summary || '',
        current_direction: c._dsh?.prompt || c._dsh?.firstPrompt || c.state?.summary || '',
        suggested_title: '',
        drifted: false,
        is_routine: false,
        turn_count: c._dsh?.turnCount || 0,
        note: '',
        last_renamed_at: 0,
        last_renamed_source: '',
        last_renamed_title: '',
        rename_skipped: false,
        source: 'dsh',
        cwd: c._dsh?.cwd || '',
        last_active_at: c._dsh?.lastActiveAt || 0,
      }));

    switch (action) {
      case 'health': return call('GET', '/api/health');

      case 'sessions_list': {
        const rawList = dshSessions?.available
          ? await dshSessions.listAsConversations({
              pageSize: Number(p.pageSize || 60),
              includeArchived: Boolean(p.includeArchived),
            })
          : [];
        const dshById = new Map(rawList.map((c) => [c.id, c._dsh || {}]));
        const stripped = rawList.map(({ _dsh, ...rest }) => rest);
        const enriched = await call('POST', '/api/sessions/enrich', null, { conversations: stripped });
        if (enriched?.ok && Array.isArray(enriched.sessions)) {
          const merged = enriched.sessions.map((item) => {
            const dsh = dshById.get(item.id) || {};
            return {
              ...item,
              project_label: item.project_label || (dsh.project && dsh.project !== '未指定目录' ? dsh.project : ''),
              origin_topic: item.origin_topic || dsh.firstPrompt || '',
              current_direction: item.current_direction || dsh.prompt || '',
              turn_count: item.turn_count || dsh.turnCount || 0,
              source: 'dsh',
              cwd: dsh.cwd || '',
              last_active_at: dsh.lastActiveAt || 0,
            };
          });
          return { ...enriched, sessions: merged };
        }
        return { ok: true, sessions: fallbackEnrich(rawList) };
      }

      case 'session_detail': {
        const cid = String(p.conversation_id || p.id || '').trim();
        if (!cid) return { ok: false, error: '缺少会话 ID' };
        const conv = dshSessions?.available ? await dshSessions.getConversation(cid) : { id: cid };
        const { _dsh, ...cleanConv } = conv || { id: cid };
        const pyRes = await call('POST', '/api/sessions/detail', null, { conversation: cleanConv });
        const detail = dshSessions?.available
          ? dshSessions.mergeDetailWithDsh(conv, pyRes?.detail)
          : (pyRes?.detail || { id: cid, title: '未命名会话', timeline: [] });
        return { ok: true, detail };
      }

      case 'session_rename': {
        const cid = String(p.conversation_id || '').trim();
        const cleanTitle = String(p.title || '').trim();
        if (!cid || !cleanTitle) return { ok: false, error: '缺少会话 ID 或标题' };
        dshSessions?.setOverride(cid, { title: cleanTitle });
        const metaBody = {
          conversation_id: cid,
          suggested_title: cleanTitle,
        };
        if (p.is_undo) {
          metaBody.clear_rename_snapshot = true;
        } else if (p.record_snapshot !== false) {
          metaBody.record_rename_snapshot = true;
          metaBody.last_renamed_title = cleanTitle;
          metaBody.last_renamed_source = String(p.source || 'manual');
          if (p.update_time) metaBody.last_renamed_update_time = String(p.update_time);
        }
        await call('POST', '/api/session-meta', null, metaBody);
        return { ok: true, title: cleanTitle };
      }

      case 'session_pin': {
        const cid = String(p.conversation_id || '').trim();
        if (!cid) return { ok: false, error: '缺少会话 ID' };
        dshSessions?.setOverride(cid, { pinned: Boolean(p.pinned) });
        return { ok: true, pinned: Boolean(p.pinned) };
      }

      case 'session_archive': {
        const cid = String(p.conversation_id || '').trim();
        if (!cid) return { ok: false, error: '缺少会话 ID' };
        const archived = p.archived !== false;
        dshSessions?.setOverride(cid, { archived });
        return { ok: true, archived };
      }

      case 'session_auto_rename': {
        const cid = String(p.conversation_id || '').trim();
        if (!cid) return { ok: false, error: '缺少会话 ID' };
        broadcastSse('progress', { moduleId: 'daily-session-hub', kind: 'single', label: '正在读取对话脉络…', done: 0, total: 1, percent: 20, cap: 40 });
        const conv = dshSessions?.available ? await dshSessions.getConversation(cid) : { id: cid };
        const { _dsh, ...cleanConv } = conv || { id: cid };
        const gen = await call('POST', '/api/sessions/auto-title', null, { conversation: cleanConv });
        if (!gen?.ok || !gen.title) return { ok: false, error: gen?.error || '生成中文标题失败' };
        dshSessions?.setOverride(cid, { title: gen.title });
        await call('POST', '/api/session-meta', null, {
          conversation_id: cid,
          suggested_title: gen.title,
        });
        broadcastSse('progress', { moduleId: 'daily-session-hub', kind: 'single', label: '重命名完成', done: 1, total: 1, percent: 100, cap: 100 });
        return { ok: true, title: gen.title, used_llm: Boolean(gen.used_llm) };
      }

      case 'sessions_batch_auto_rename': {
        const ids = Array.from(new Set((Array.isArray(p.conversation_ids) ? p.conversation_ids : []).map((x) => String(x || '').trim()).filter(Boolean)));
        if (!ids.length) return { ok: false, error: '今日暂无需要重命名的会话' };
        const total = ids.length;
        const convs = [];
        for (const cid of ids) {
          const c = dshSessions?.available ? await dshSessions.getConversation(cid) : { id: cid };
          const { _dsh, ...cleanConv } = c || { id: cid };
          convs.push(cleanConv);
        }
        let renamed = 0;
        let kept = 0;
        let skipped = 0;
        let failed = 0;
        let processed = 0;
        let anyLlm = false;
        const items = [];
        const CHUNK_SIZE = 4;

        for (let i = 0; i < convs.length; i += CHUNK_SIZE) {
          const chunk = convs.slice(i, i + CHUNK_SIZE);
          const gen = await call('POST', '/api/sessions/batch-auto-title', null, {
            conversations: chunk,
            force: Boolean(p.force),
          }, 65000);
          if (!gen?.ok || !Array.isArray(gen.results)) {
            failed += chunk.length;
            processed += chunk.length;
            continue;
          }
          if (gen.used_llm) anyLlm = true;
          for (const item of gen.results) {
            const cid = String(item?.id || '').trim();
            const title = String(item?.title || '').trim();
            processed += 1;
            if (!cid || !title) {
              failed += 1;
            } else if (item.skipped) {
              skipped += 1;
              items.push({ id: cid, old_title: String(item.old_title || ''), title, unchanged: true, skipped: true, used_llm: false });
            } else if (item.unchanged) {
              kept += 1;
              items.push({ id: cid, old_title: String(item.old_title || ''), title, unchanged: true, skipped: false, used_llm: Boolean(item.used_llm) });
            } else {
              dshSessions?.setOverride(cid, { title });
              await call('POST', '/api/session-meta', null, { conversation_id: cid, suggested_title: title });
              renamed += 1;
              items.push({ id: cid, old_title: String(item.old_title || ''), title, unchanged: false, skipped: false, used_llm: Boolean(item.used_llm) });
            }
          }
          const pct = Math.min(98, Math.round((processed / total) * 95));
          broadcastSse('progress', {
            moduleId: 'daily-session-hub',
            kind: 'batch',
            label: `已处理 ${processed}/${total}（更新 ${renamed}，保留 ${kept}）`,
            done: processed,
            total,
            percent: pct,
            cap: pct,
          });
        }
        broadcastSse('progress', { moduleId: 'daily-session-hub', kind: 'batch', label: `重命名完成 ${processed}/${total}`, done: processed, total, percent: 100, cap: 100 });
        return { ok: renamed > 0 || kept > 0 || skipped > 0 || failed === 0, total, renamed, kept, skipped, failed, used_llm: anyLlm, items };
      }

      case 'today_brief': return call('GET', '/api/today-brief');
      case 'today_collect': return call('POST', '/api/today-brief/collect', null, { mode: p.mode || 'open' });
      case 'consolidate_routines': {
        const ids = Array.isArray(p.conversation_ids) ? p.conversation_ids.filter(Boolean) : [];
        let archivedCount = 0;
        for (const cid of ids) {
          dshSessions?.setOverride(String(cid), { archived: true });
          archivedCount += 1;
        }
        const brief = await call('GET', '/api/today-brief');
        return { ok: true, archived_count: archivedCount, brief };
      }
      case 'insights_get':
        return call('GET', '/api/insights', { period: p.period || '7d', force: p.force ? '1' : '0' });
      case 'insight_to_issue': return call('POST', '/api/insights/to-issue', null, p);
      case 'inbox_todo_done': return call('POST', '/api/inbox-todos/done', null, p);
      case 'sessions_handoff_create': {
        const ids = Array.isArray(p.conversation_ids) ? p.conversation_ids.filter(Boolean) : [];
        if (!ids.length) return { ok: false, error: '请至少选择一个会话' };
        const convs = [];
        for (const cid of ids) {
          const c = dshSessions?.available ? await dshSessions.getConversation(String(cid)) : { id: String(cid) };
          const { _dsh, ...cleanConv } = c || { id: String(cid) };
          convs.push(cleanConv);
        }
        const packed = await call('POST', '/api/sessions/handoff-pack', null, {
          conversations: convs,
          focus_note: String(p.focus_note || ''),
        });
        const prompt = packed?.ok && packed.prompt
          ? packed.prompt
          : [
              '请基于以下 DSH 会话接续推进：',
              ...convs.map((c, idx) => `${idx + 1}. ${c.annotations?.title || c.id}${c.state?.summary ? `：${c.state.summary}` : ''}`),
              p.focus_note ? `\n补充重点：${p.focus_note}` : '',
            ].join('\n');
        const title = String(p.title || packed?.suggested_title || '多会话汇总 Handoff').trim();
        return { ok: true, mode: 'client_start', title, prompt, tags: ['daily-session-hub'] };
      }
      case 'notes_list': return call('GET', '/api/notes', { status: p.status || 'all', q: p.q || '' });
      case 'note_add': return call('POST', '/api/notes', null, p);
      case 'note_update': return call('PATCH', `/api/notes/${encodeURIComponent(String(p.id || ''))}`, null, p);
      case 'note_delete': return call('DELETE', `/api/notes/${encodeURIComponent(String(p.id || ''))}`);
      case 'carryovers_list': return call('GET', '/api/carryovers', { include_done: p.include_done ? '1' : '0' });
      case 'carryover_add': return call('POST', '/api/carryovers', null, p);
      case 'carryover_update': return call('PATCH', `/api/carryovers/${encodeURIComponent(String(p.id || ''))}`, null, p);
      case 'carryover_delete': return call('DELETE', `/api/carryovers/${encodeURIComponent(String(p.id || ''))}`);
      case 'carryovers_refresh': return call('POST', '/api/carryovers/refresh', null, {});
      case 'reveal_file': return call('POST', '/api/reveal-file', null, { path: String(p.path || '') });
      case 'start_conversation':
        return {
          ok: true,
          mode: 'client_start',
          title: String(p.title || '来自任务管理的新会话').slice(0, 40),
          prompt: String(p.prompt || ''),
          tags: ['daily-session-hub'],
        };
      default:
        return { ok: false, error: `未知操作(daily-session-hub)：${action}` };
    }
  }

  async function handleSystemControlRpc(action, p) {
    const call = (method, reqPath, query = null, body = null, timeoutMs = 45000) =>
      orchestrator.callModuleApi('system-control', method, reqPath, query, body, timeoutMs);

    switch (action) {
      case 'health': return call('GET', '/api/health');
      case 'snapshot': return call('GET', '/api/snapshot', { save_health: p.save_health ? '1' : '0' });
      case 'board_pull': return call('POST', '/api/board/pull', null, {});
      case 'issue_create': return call('POST', '/api/issues/create', null, p);
      case 'issue_status': return call('POST', '/api/issues/status', null, p);
      case 'idea_create': return call('POST', '/api/ideas/create', null, p);
      case 'idea_promote': return call('POST', '/api/ideas/promote', null, p);
      case 'idea_delete': return call('POST', '/api/ideas/delete', null, p);
      case 'health_run': return call('POST', '/api/health/run', null, {});
      case 'preview_file': return call('GET', '/api/preview', { path: p.path || '' });
      case 'save_file': return call('POST', '/api/file/save', null, p);
      case 'skills_inventory':
        return call('GET', '/api/skills', {
          days: p.days !== undefined ? String(p.days) : '30',
          force: p.force ? '1' : '0',
        });
      case 'skill_remove': return call('POST', '/api/skills/remove', null, p);
      case 'skill_cleanup': return call('POST', '/api/skills/cleanup', null, p);
      case 'script_run': return call('POST', '/api/scripts/run', null, p);
      case 'service_restart': return call('POST', '/api/services/restart', null, p);
      case 'service_logs': return call('GET', '/api/service-logs', { label: p.label || '' });
      case 'xray_sessions': return call('GET', '/api/xray/sessions');
      case 'xray_analyze':
        return call('GET', '/api/xray/analyze', {
          session_id: p.session_id || '',
          hide_engineering: p.hide_engineering === false ? '0' : '1',
          turn: p.turn || '',
        });
      case 'xray_start_test': {
        const built = await call('POST', '/api/xray/build-test-prompt', null, p);
        if (!built || !built.ok) return built || { ok: false, error: '构建测试会话指令失败' };
        return {
          ok: true,
          mode: 'client_start',
          title: built.title || 'Context X-Ray 实测会话',
          prompt: built.prompt || '',
          tags: Array.isArray(built.tags) ? built.tags : ['system-control', 'xray'],
        };
      }
      case 'xray_open_board': {
        const sid = encodeURIComponent(String(p.session_id || ''));
        const pal = p.palette ? `&palette=${encodeURIComponent(String(p.palette))}` : '';
        const url = `${ROUTE_PREFIX}xray?session_id=${sid}${pal}`;
        return { ok: true, url, openInBrowser: true };
      }
      case 'loop_summary':
        return call('GET', '/api/loop/summary', {
          status: p.status || '',
          category: p.category || '',
          min_count: p.min_count || '',
        });
      case 'loop_record': return call('POST', '/api/loop/record', null, p);
      case 'loop_status': return call('POST', '/api/loop/suggestion/status', null, p);
      case 'loop_promote': return call('POST', '/api/loop/suggestion/promote', null, p);
      case 'loop_delete_run': return call('POST', '/api/loop/run/delete', null, p);
      case 'start_conversation':
        return {
          ok: true,
          mode: 'client_start',
          title: String(p.title || '来自系统中控的指令').slice(0, 40),
          prompt: String(p.prompt || ''),
          tags: Array.isArray(p.tags) && p.tags.length ? p.tags : ['system-control'],
        };
      default:
        return { ok: false, error: `未知操作(system-control)：${action}` };
    }
  }

  async function handleTinyInboxRpc(action, p) {
    const call = (method, reqPath, query = null, body = null, timeoutMs = 30000) =>
      orchestrator.callModuleApi('tiny-inbox', method, reqPath, query, body, timeoutMs);

    switch (action) {
      case 'health': return call('GET', '/api/health');
      case 'list':
        return call('GET', '/api/messages', {
          filter: p.filter || 'unread',
          q: p.q || '',
          limit: p.limit || 80,
        });
      case 'threads': return call('GET', '/api/threads', { q: p.q || '' });
      case 'thread':
        return call('GET', '/api/thread', {
          id: String(p.id || ''),
          limit: p.limit || '',
          before: p.before || '',
          around: p.around || '',
        });
      case 'today': return call('GET', '/api/today', { period: p.period || 'today' });
      case 'thread_ack': return call('POST', '/api/threads/ack', null, p);
      case 'thread_archive': return call('POST', '/api/threads/archive', null, p);
      case 'triage': return call('POST', '/api/messages/triage', null, p);
      case 'action_add': return call('POST', '/api/actions', null, p);
      case 'todo_done': return call('POST', '/api/todos/done', null, p);
      case 'detail': return call('GET', `/api/messages/${encodeURIComponent(String(p.uid || ''))}`);
      case 'ack': return call('POST', '/api/messages/ack', null, p);
      case 'archive': return call('POST', '/api/messages/archive', null, p);
      case 'reply': return call('POST', '/api/messages/reply', null, p);
      case 'todo': return call('POST', '/api/messages/todo', null, p);
      case 'sync': return call('POST', '/api/sync', null, {}, 45000);
      case 'media_ensure': return call('POST', '/api/media/ensure', null, p);
      case 'media_b64':
        return call(
          'GET',
          `/api/media/lark-b64/${encodeURIComponent(String(p.message_id || ''))}/${encodeURIComponent(String(p.file_key || ''))}`,
          { channel: p.channel || '' },
        );
      case 'save_mail_account': return call('POST', '/api/mail-accounts', null, p);
      case 'test_mail_account': return call('POST', '/api/mail-accounts/test', null, p);
      case 'delete_mail_account': return call('DELETE', `/api/mail-accounts/${encodeURIComponent(String(p.id || ''))}`);
      case 'digest': return call('GET', '/api/digest', { period: p.period || 'today' });
      case 'shortcuts': return call('GET', '/api/shortcuts');
      case 'save_shortcuts': return call('POST', '/api/shortcuts', null, p);
      case 'feedback_list': return call('GET', '/api/feedback', { status: p.status || 'open' });
      case 'feedback_add': return call('POST', '/api/feedback', null, p);
      case 'feedback_resolve': return call('POST', '/api/feedback/resolve', null, p);
      case 'watcher_config': return call('GET', '/api/watcher/config');
      case 'save_watcher_config': return call('POST', '/api/watcher/config', null, p);
      case 'recordings_status': return call('GET', '/api/recordings/status');
      case 'recordings_config': return call('POST', '/api/recordings/config', null, p);
      case 'recordings_sync': return call('POST', '/api/recordings/sync', null, p, 45000);
      case 'recordings_ingest': return call('POST', '/api/recordings/ingest', null, p, 45000);
      case 'recordings_extract_url': return call('POST', '/api/recordings/extract-url', null, p, 45000);
      case 'recordings_task_todo': return call('POST', '/api/recordings/task-todo', null, p);
      case 'recordings_task_done': return call('POST', '/api/recordings/task-done', null, p);
      case 'recordings_task_dismiss': return call('POST', '/api/recordings/task-dismiss', null, p);
      case 'recordings_reanalyze': return call('POST', '/api/recordings/reanalyze', null, p, 30000);
      case 'recordings_backfill_group': return call('POST', '/api/recordings/backfill-group', null, p, 45000);
      case 'recordings_collect_msg': return call('POST', '/api/recordings/collect-msg', null, p, 30000);
      case 'recordings_markdown':
        return call('GET', `/api/recordings/${encodeURIComponent(String(p.uid || ''))}/markdown`, {
          transcript: p.transcript ? '1' : '0',
        });
      case 'recordings_auth_start': return call('POST', '/api/recordings/auth/start', null, p);
      case 'recordings_auth_poll':
        return call('GET', '/api/recordings/auth/poll', { session_id: String(p.session_id || '') });
      case 'recordings_auth_apikey': return call('POST', '/api/recordings/auth/apikey', null, p);
      case 'avatars': return call('POST', '/api/avatars/batch', null, p);
      case 'link_session':
        return call('POST', '/api/messages/link-session', null, {
          uids: Array.isArray(p.uids) ? p.uids : [],
          conversation_id: String(p.conversation_id || ''),
        });
      case 'start_conversation':
        return {
          ok: true,
          mode: 'client_start',
          title: String(p.title || '处理收件箱消息').slice(0, 40),
          prompt: String(p.prompt || ''),
          uids: Array.isArray(p.uids) ? p.uids : [],
          tags: ['tiny-inbox'],
        };
      default:
        return { ok: false, error: `未知操作(tiny-inbox)：${action}` };
    }
  }

  async function handleMindPackRpc(action, p) {
    const call = (method, reqPath, query = null, body = null, timeoutMs = 30000) =>
      orchestrator.callModuleApi('mind-pack', method, reqPath, query, body, timeoutMs);

    switch (action) {
      case 'health': return call('GET', '/api/health');
      case 'notes_list': return call('GET', '/api/notes', { status: p.status || 'all', q: p.q || '' });
      case 'note_add': return call('POST', '/api/notes', null, p);
      case 'note_update': return call('PATCH', `/api/notes/${encodeURIComponent(String(p.id || ''))}`, null, p);
      case 'note_delete': return call('DELETE', `/api/notes/${encodeURIComponent(String(p.id || ''))}`);
      case 'notes_archive_batch': return call('POST', '/api/notes/archive-batch', null, p);
      case 'start_conversation':
        return {
          ok: true,
          mode: 'client_start',
          title: String(p.title || '来自思维行囊的新会话').slice(0, 40),
          prompt: String(p.prompt || ''),
          tags: ['mind-pack'],
        };
      default:
        return { ok: false, error: `未知操作(mind-pack)：${action}` };
    }
  }

  async function handlePraiseMeRpc(action, p) {
    const call = (method, reqPath, query = null, body = null, timeoutMs = 45000) =>
      orchestrator.callModuleApi('praise-me', method, reqPath, query, body, timeoutMs);

    switch (action) {
      case 'health': return call('GET', '/api/health');
      case 'entries_list':
        return call('GET', '/api/entries', {
          plugin_id: p.plugin_id || 'all',
          range: p.range || 'all',
          limit: p.limit || 80,
        });
      case 'entry_add': return call('POST', '/api/entries', null, p);
      case 'action_add': return call('POST', '/api/actions', null, p);
      case 'entry_pat': return call('POST', `/api/entries/${encodeURIComponent(String(p.id || ''))}/pat`, null, {});
      case 'entry_delete': return call('DELETE', `/api/entries/${encodeURIComponent(String(p.id || ''))}`);
      case 'track_session': return call('POST', '/api/track-session', null, p);
      case 'mark_read': return call('POST', '/api/mark-read', null, p);
      case 'super_overview': return call('GET', '/api/super/overview', { range: p.range || 'week' });
      case 'super_generate_report':
        return call('POST', '/api/super/generate-report', null, { range: p.range || 'week' });
      case 'dispatch_harness_pm':
        return {
          ok: true,
          mode: 'client_start',
          title: String(p.title || '超级小熊联动 · Harness 迭代复盘').slice(0, 40),
          prompt: String(p.prompt || ''),
          report_id: p.report_id || '',
          tags: ['praise-me', 'super-bear', 'harness-pm'],
        };
      case 'harvest': {
        // 1) Harvest DSH native sessions directly into praise-me store
        let dshHarvested = 0;
        if (dshSessions?.available) {
          try {
            const candidates = await dshSessions.collectHarvestCandidates({
              days: Number(p.days || 2),
              limit: Number(p.limit || 10),
              force: Boolean(p.force),
            });
            for (const cand of candidates) {
              const addRes = await call('POST', '/api/entries', null, {
                plugin_id: cand.plugin_id,
                feature_name: cand.feature_name,
                conversation_id: cand.conversation_id,
                title: cand.title,
                summary: cand.summary,
                detail: cand.detail,
                source: 'dsh-harvest',
              });
              if (addRes?.ok) {
                dshSessions.markHarvested(cand.sessionId, cand.digest);
                dshHarvested += 1;
              }
            }
          } catch (err) {
            logger.warn?.('[praise-me] DSH session harvest error:', err?.message || err);
          }
        }
        // 2) Also notify Python backend harvest endpoint
        const pyRes = await call('POST', '/api/harvest', null, p, 65000);
        if (pyRes && typeof pyRes === 'object') {
          return { ...pyRes, dsh_harvested: dshHarvested };
        }
        return { ok: true, started: true, dsh_harvested: dshHarvested };
      }
      default:
        return { ok: false, error: `未知操作(praise-me)：${action}` };
    }
  }

  async function handleModuleRpc(moduleId, action, payload = {}) {
    if (!ALLOWED_MODULES.has(moduleId)) {
      return { ok: false, error: `未知模块：${moduleId}` };
    }
    const p = payload && typeof payload === 'object' ? payload : {};

    // Common theme actions across all 7 modules
    if (action === 'theme_get' || action === 'themeGet') {
      return { ok: true, theme: themeStore.readThemeState(dshThemeReadOpts()) };
    }
    if (action === 'theme_update' || action === 'themeUpdate') {
      const theme = themeStore.applyThemeAction({ ...p, moduleId: p.moduleId || moduleId }, dshThemeWriteOpts());
      broadcastSse('theme_changed', { theme });
      return { ok: true, theme };
    }
    if (moduleId === 'harness-theme') {
      if (action === 'health') {
        return { ok: true, theme: themeStore.readThemeState(dshThemeReadOpts()) };
      }
      return { ok: false, error: `未知操作(harness-theme)：${action}` };
    }

    switch (moduleId) {
      case 'role-manager': return handleRoleManagerRpc(action, p);
      case 'daily-session-hub': return handleDailySessionHubRpc(action, p);
      case 'system-control': return handleSystemControlRpc(action, p);
      case 'tiny-inbox': return handleTinyInboxRpc(action, p);
      case 'mind-pack': return handleMindPackRpc(action, p);
      case 'praise-me': return handlePraiseMeRpc(action, p);
      default: return { ok: false, error: `未支持的模块：${moduleId}` };
    }
  }

  // ==================== System Control X-Ray Same-Origin Proxy ====================
  async function handleSystemControlProxy(req, res, urlObj, subPath) {
    const info = orchestrator?.readModuleApiInfo?.('system-control');
    if (!info) {
      return sendJson(res, 503, { ok: false, offline: true, error: '系统中控本地服务未启动' });
    }

    const cleanSub = subPath.startsWith('/') ? subPath : `/${subPath}`;
    if (cleanSub !== '/xray' && !cleanSub.startsWith('/api/')) {
      return sendJson(res, 403, { ok: false, error: 'forbidden proxy path' });
    }

    const targetUrl = new URL(`http://127.0.0.1:${info.port}${cleanSub}`);
    for (const [k, v] of urlObj.searchParams.entries()) {
      if (k.toLowerCase() === 'token') continue;
      targetUrl.searchParams.set(k, v);
    }

    let bodyStr;
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
      if (!isSameOriginPostAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'cross-origin request rejected' });
      }
      try {
        bodyStr = await readBodyText(req, MAX_BODY_BYTES);
      } catch (err) {
        return sendJson(res, 413, { ok: false, error: String(err?.message || err) });
      }
    }

    try {
      const upstream = await fetch(targetUrl.toString(), {
        method: req.method || 'GET',
        headers: {
          [info.tokenHeader]: info.token,
          ...(bodyStr !== undefined ? { 'Content-Type': req.headers['content-type'] || 'application/json' } : {}),
        },
        body: bodyStr,
        signal: AbortSignal.timeout(45000),
      });
      const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
      const rawBuf = Buffer.from(await upstream.arrayBuffer());

      if (cleanSub === '/xray' && contentType.includes('text/html')) {
        let html = rawBuf.toString('utf8');
        // Rewrite static & API paths to our same-origin proxy so browser needs zero tokens
        html = html
          .replace(/href="\/shared\//g, `href="${ROUTE_PREFIX}assets/shared/`)
          .replace(/src="\/shared\//g, `src="${ROUTE_PREFIX}assets/shared/`)
          .replace(/(['"`])\/api\/xray\//g, `$1${ROUTE_PREFIX}proxy/system-control/api/xray/`)
          .replace(/(['"`])\/api\/theme/g, `$1${ROUTE_PREFIX}proxy/system-control/api/theme`);
        res.writeHead(upstream.status, {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
        });
        res.end(html);
        return;
      }

      res.writeHead(upstream.status, {
        'content-type': contentType,
        'cache-control': 'no-store',
      });
      res.end(rawBuf);
    } catch (err) {
      sendJson(res, 502, { ok: false, error: `代理请求失败：${err?.message || err}` });
    }
  }

  // ==================== Static Assets ====================
  function handleStaticAsset(res, subPath) {
    if (subPath === 'bundle/shared-ui.json') {
      const bundle = themeStore.readSharedUiBundle();
      return sendJson(res, 200, {
        ok: true,
        ...bundle,
        initialThemeState: themeStore.readThemeState(dshThemeReadOpts()),
      });
    }

    const filePath = resolveStaticAssetPath(subPath);
    if (!filePath || !fs.existsSync(filePath)) {
      return sendJson(res, 404, { ok: false, error: 'asset not found' });
    }
    let statInfo;
    try {
      statInfo = fs.statSync(filePath);
    } catch {
      return sendJson(res, 404, { ok: false, error: 'asset not found' });
    }
    if (!statInfo.isFile()) {
      return sendJson(res, 404, { ok: false, error: 'asset not found' });
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
    try {
      const data = fs.readFileSync(filePath);
      res.writeHead(200, {
        'content-type': mime,
        'content-length': String(data.length),
        'cache-control': 'no-cache',
      });
      res.end(data);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: String(err?.message || err) });
    }
  }

  // ==================== SSE Stream ====================
  function handleSse(req, res) {
    res.writeHead(200, {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-cache',
      connection: 'keep-alive',
    });
    sseClients.add(res);
    const hello = JSON.stringify({
      type: 'hello',
      ts: Date.now(),
      theme: themeStore.readThemeState(dshThemeReadOpts()),
      runtime: orchestrator ? orchestrator.getRuntimeSummary() : {},
      counts: orchestrator ? orchestrator.getAllCounts() : {},
    });
    res.write(`data: ${hello}\n\n`);

    const keepalive = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(keepalive);
        sseClients.delete(res);
      }
    }, 20000);
    keepalive.unref?.();

    const cleanup = () => {
      clearInterval(keepalive);
      sseClients.delete(res);
    };
    req.on('close', cleanup);
    req.on('error', cleanup);
  }

  // ==================== Main HTTP Request Handler ====================
  async function handleHttp(req, res) {
    let urlObj;
    try {
      urlObj = new URL(req.url || '/', 'http://dsh.internal');
    } catch {
      return sendJson(res, 400, { ok: false, error: 'invalid url' });
    }

    const pathname = urlObj.pathname;
    if (pathname !== WEB_ROUTE_PATH && !pathname.startsWith(ROUTE_PREFIX)) {
      return sendJson(res, 404, { ok: false, error: 'not found' });
    }

    const rel = pathname.length > WEB_ROUTE_PATH.length ? pathname.slice(ROUTE_PREFIX.length) : '';

    // 1) Master Studio RPC: POST /plugins/dsh-harness-studio/rpc
    if (rel === 'rpc') {
      if (req.method !== 'POST') {
        return sendJson(res, 405, { ok: false, error: 'method not allowed' });
      }
      if (!isSameOriginPostAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'cross-origin request rejected' });
      }
      let body;
      try {
        body = JSON.parse((await readBodyText(req, MAX_BODY_BYTES)) || '{}');
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: String(err?.message || err) });
      }
      try {
        const result = await handleStudioRpc(body?.action, body?.payload);
        return sendJson(res, 200, result);
      } catch (err) {
        logger.warn?.('studio rpc error:', err?.message || err);
        return sendJson(res, 500, { ok: false, error: String(err?.message || err) });
      }
    }

    // 2) Module RPC: POST /plugins/dsh-harness-studio/module/:moduleId/rpc
    const modRpcMatch = /^module\/([^/]+)\/rpc$/.exec(rel);
    if (modRpcMatch) {
      if (req.method !== 'POST') {
        return sendJson(res, 405, { ok: false, error: 'method not allowed' });
      }
      if (!isSameOriginPostAllowed(req)) {
        return sendJson(res, 403, { ok: false, error: 'cross-origin request rejected' });
      }
      const moduleId = decodeURIComponent(modRpcMatch[1]);
      let body;
      try {
        body = JSON.parse((await readBodyText(req, MAX_BODY_BYTES)) || '{}');
      } catch (err) {
        return sendJson(res, 400, { ok: false, error: String(err?.message || err) });
      }
      try {
        const result = await handleModuleRpc(moduleId, body?.action, body?.payload);
        return sendJson(res, 200, result);
      } catch (err) {
        logger.warn?.(`module rpc error (${moduleId}):`, err?.message || err);
        return sendJson(res, 500, { ok: false, error: String(err?.message || err) });
      }
    }

    // 3) Static assets: GET /plugins/dsh-harness-studio/assets/*
    if (rel.startsWith('assets/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return sendJson(res, 405, { ok: false, error: 'method not allowed' });
      }
      return handleStaticAsset(res, rel.slice('assets/'.length));
    }

    // 4) X-Ray shorthand & proxy: /plugins/dsh-harness-studio/xray & /proxy/system-control/*
    if (rel === 'xray') {
      return handleSystemControlProxy(req, res, urlObj, '/xray');
    }
    if (rel.startsWith('proxy/system-control/')) {
      return handleSystemControlProxy(req, res, urlObj, '/' + rel.slice('proxy/system-control/'.length));
    }

    // 5) SSE stream: GET /plugins/dsh-harness-studio/events
    if (rel === 'events') {
      if (req.method !== 'GET') {
        return sendJson(res, 405, { ok: false, error: 'method not allowed' });
      }
      return handleSse(req, res);
    }

    return sendJson(res, 404, { ok: false, error: `unknown route: ${rel}` });
  }

  function dispose() {
    for (const res of Array.from(sseClients)) {
      try { res.end(); } catch {}
    }
    sseClients.clear();
  }

  return {
    handleHttp,
    handleStudioRpc,
    handleModuleRpc,
    broadcastSse,
    dispose,
  };
}
