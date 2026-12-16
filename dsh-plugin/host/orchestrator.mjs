// Harness Studio DSH Host — Unified Python Backend Orchestrator (Node >= 20, zero external dependencies)
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import {
  loadCatalog,
  loadConfig,
  REPO_ROOT,
  resolveConfigPath,
  resolveStudioHome,
} from '../../plugin/src/config.mjs';

export const MODULE_API_SPECS = {
  'role-manager': {
    apiInfoPath: () => path.join(os.homedir(), '.role-manager', 'api.json'),
    tokenHeader: 'X-Role-Token',
    defaultPort: 18767,
    offlineHint: '角色管理后台服务未启动，请在 Harness Studio 中启用该模块',
  },
  'daily-session-hub': {
    apiInfoPath: () => path.join(os.homedir(), '.session-hub', 'api.json'),
    tokenHeader: 'X-Hub-Token',
    defaultPort: 18766,
    offlineHint: '任务管理后台服务未启动，请在 Harness Studio 中启用该模块',
  },
  'system-control': {
    apiInfoPath: () => path.join(os.homedir(), '.system-control', 'api.json'),
    tokenHeader: 'X-Harness-Token',
    defaultPort: 18769,
    offlineHint: '系统中控后台服务未启动，请在 Harness Studio 中启用该模块',
  },
  'tiny-inbox': {
    apiInfoPath: () => path.join(os.homedir(), '.agent-inbox', 'api.json'),
    tokenHeader: 'X-Inbox-Token',
    defaultPort: 18765,
    offlineHint: '团队通讯后台守护进程未启动，请在 Harness Studio 中启用该模块',
  },
  'mind-pack': {
    apiInfoPath: () => path.join(os.homedir(), '.mind-pack', 'api.json'),
    tokenHeader: 'X-Pack-Token',
    defaultPort: 18770,
    offlineHint: '思维行囊后台服务未启动，请在 Harness Studio 中启用该模块',
  },
  'praise-me': {
    apiInfoPath: () => path.join(os.homedir(), '.praise-me', 'api.json'),
    tokenHeader: 'X-Praise-Token',
    defaultPort: 18772,
    offlineHint: '「超级小熊」后台服务未启动，请在 Harness Studio 中启用该模块',
  },
};

export function readModuleApiInfo(moduleId) {
  const spec = MODULE_API_SPECS[moduleId];
  if (!spec) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(spec.apiInfoPath(), 'utf8'));
    if (raw && raw.port && raw.token) {
      return {
        host: String(raw.host || '127.0.0.1'),
        port: Number(raw.port),
        token: String(raw.token),
        pid: raw.pid || null,
        tokenHeader: spec.tokenHeader,
      };
    }
  } catch {}
  return null;
}

export function probeTcpPort(port, timeoutMs = 450) {
  return new Promise((resolve) => {
    if (!port) {
      resolve(false);
      return;
    }
    const sock = net.createConnection({ host: '127.0.0.1', port: Number(port) });
    let settled = false;
    const done = (inUse) => {
      if (settled) return;
      settled = true;
      try { sock.destroy(); } catch {}
      resolve(inUse);
    };
    sock.setTimeout(timeoutMs);
    sock.once('connect', () => done(true));
    sock.once('timeout', () => done(false));
    sock.once('error', () => done(false));
  });
}

export function buildModuleEnv(cfg, baseEnv = process.env) {
  const studioHome = resolveStudioHome(baseEnv);
  return {
    ...baseEnv,
    HARNESS_HOST: 'dsh',
    HARNESS_STUDIO_HOME: studioHome,
    HARNESS_STUDIO_ROOT: REPO_ROOT,
    HARNESS_WORKSPACE_DIR: cfg?.workspaceDir || '',
    HARNESS_USER_NAME: cfg?.userName || '你',
    HARNESS_ASSISTANT_NAME: cfg?.assistantName || '助手',
    ROLE_MANAGER_WORKSPACE: cfg?.workspaceDir || '',
    SYSTEM_CONTROL_WORKSPACE: cfg?.workspaceDir || '',
    SESSION_HUB_WORKSPACE: cfg?.workspaceDir || '',
  };
}

export function createOrchestrator(options = {}) {
  const logger = options.logger || {
    info: (...args) => console.log('[dsh-harness-studio]', ...args),
    warn: (...args) => console.warn('[dsh-harness-studio]', ...args),
  };
  const onRuntimeChange = typeof options.onRuntimeChange === 'function' ? options.onRuntimeChange : null;
  const onCounts = typeof options.onCounts === 'function' ? options.onCounts : null;
  const envBase = options.env || process.env;
  const catalog = options.catalog || loadCatalog();

  // moduleId -> { proc, external, startedAt, portConflict, lastError, lastHealthyAt, restartCount }
  const managed = new Map();
  const cachedCounts = new Map();
  const pendingStarts = new Map();
  let configWatcher = null;
  let configDebounce = null;
  let healthTimer = null;
  let disposed = false;

  const modMap = new Map(catalog.modules.map((m) => [m.id, m]));

  function emitRuntimeChange() {
    if (!disposed && onRuntimeChange) {
      try { onRuntimeChange(getRuntimeSummary()); } catch {}
    }
  }

  function updateCachedCounts(moduleId, counts) {
    if (!counts || typeof counts !== 'object') return;
    cachedCounts.set(moduleId, counts);
    if (!disposed && onCounts) {
      try { onCounts(moduleId, counts); } catch {}
    }
  }

  async function probeModuleHealth(moduleId, timeoutMs = 1500) {
    const mod = modMap.get(moduleId);
    const spec = MODULE_API_SPECS[moduleId];
    if (!mod || !spec) return { ok: false, reachable: false };
    const info = readModuleApiInfo(moduleId);
    if (!info) return { ok: false, reachable: false, error: 'missing_api_info' };
    const healthPath = mod.backend?.healthPath || '/api/health';
    const url = `http://127.0.0.1:${info.port}${healthPath}`;
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { [info.tokenHeader]: info.token },
        signal: AbortSignal.timeout(timeoutMs),
      });
      const data = await res.json().catch(() => null);
      const ok = Boolean(res.ok && data && data.ok !== false);
      if (ok && data?.counts) updateCachedCounts(moduleId, data.counts);
      return { ok, reachable: res.ok, data, port: info.port };
    } catch (err) {
      return { ok: false, reachable: false, error: String(err?.message || err) };
    }
  }

  async function waitForModuleReady(moduleId, maxWaitMs = 3000) {
    const deadline = Date.now() + maxWaitMs;
    while (!disposed && Date.now() < deadline) {
      const probe = await probeModuleHealth(moduleId, 800);
      if (probe.ok) return probe;
      await new Promise((r) => setTimeout(r, 250));
    }
    return probeModuleHealth(moduleId, 800);
  }

  async function startModule(moduleId, cfg = null) {
    if (disposed) return { ok: false, error: 'orchestrator disposed' };
    const mod = modMap.get(moduleId);
    if (!mod) return { ok: false, error: `未知模块: ${moduleId}` };
    if (!mod.backend || !mod.backend.cli) {
      // Theme-only or pure frontend module (e.g., harness-theme)
      managed.set(moduleId, {
        proc: null,
        external: false,
        startedAt: new Date().toISOString(),
        portConflict: false,
        lastError: '',
        lastHealthyAt: Date.now(),
        restartCount: 0,
      });
      return { ok: true, mode: 'frontend-only' };
    }

    if (pendingStarts.has(moduleId)) {
      return pendingStarts.get(moduleId);
    }

    const startPromise = (async () => {
      const existing = managed.get(moduleId);
      if (existing?.proc && existing.proc.exitCode === null && !existing.proc.killed) {
        return { ok: true, alreadyRunning: true };
      }

      // 1) Reuse already healthy external daemon (e.g. launchd or Antigravity) to prevent port collision
      const healthyBefore = await probeModuleHealth(moduleId, 1000);
      if (disposed) return { ok: false, error: 'orchestrator disposed' };
      if (healthyBefore.ok) {
        managed.set(moduleId, {
          proc: null,
          external: true,
          startedAt: existing?.startedAt || new Date().toISOString(),
          portConflict: false,
          lastError: '',
          lastHealthyAt: Date.now(),
          restartCount: existing?.restartCount || 0,
        });
        logger.info?.(`[${moduleId}] 复用本机已在线的后台服务 (port ${healthyBefore.port})`);
        emitRuntimeChange();
        return { ok: true, reused: true, port: healthyBefore.port };
      }

      // 2) Check port conflict with unknown process
      if (mod.port) {
        const occupied = await probeTcpPort(mod.port, 500);
        if (disposed) return { ok: false, error: 'orchestrator disposed' };
        if (occupied) {
          const msg = `端口 ${mod.port} 已被其他进程占用，跳过启动 ${moduleId}`;
          managed.set(moduleId, {
            proc: null,
            external: false,
            startedAt: null,
            portConflict: true,
            lastError: msg,
            lastHealthyAt: 0,
            restartCount: existing?.restartCount || 0,
          });
          logger.warn?.(`[${moduleId}] ${msg}`);
          emitRuntimeChange();
          return { ok: false, portConflict: true, error: msg };
        }
      }

      if (disposed) return { ok: false, error: 'orchestrator disposed' };
      const cliAbs = path.join(REPO_ROOT, mod.backend.cli);
      if (!fs.existsSync(cliAbs)) {
        const msg = `后端脚本不存在: ${mod.backend.cli}`;
        managed.set(moduleId, {
          proc: null,
          external: false,
          startedAt: null,
          portConflict: false,
          lastError: msg,
          lastHealthyAt: 0,
          restartCount: 0,
        });
        return { ok: false, error: msg };
      }

      const activeCfg = cfg || loadConfig(envBase);
      const env = buildModuleEnv(activeCfg, envBase);

      if (Array.isArray(mod.backend.initArgs) && mod.backend.initArgs.length > 0) {
        try {
          spawnSync('python3', [cliAbs, ...mod.backend.initArgs], {
            env,
            stdio: 'ignore',
            timeout: 10000,
          });
        } catch {}
      }

      if (disposed) return { ok: false, error: 'orchestrator disposed' };
      const py = spawn('python3', [cliAbs, ...(mod.backend.serveArgs || [])], {
        env,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      if (disposed) {
        try { py.kill('SIGTERM'); } catch {}
        return { ok: false, error: 'orchestrator disposed' };
      }

      const entry = {
        proc: py,
        external: false,
        startedAt: new Date().toISOString(),
        portConflict: false,
        lastError: '',
        lastHealthyAt: 0,
        restartCount: (existing?.restartCount || 0),
      };
      managed.set(moduleId, entry);

      py.stderr?.on('data', (chunk) => {
        const text = String(chunk || '').trim();
        if (text) {
          entry.lastError = text.slice(0, 240);
          logger.warn?.(`[${moduleId}:py] ${entry.lastError}`);
        }
      });

      py.on('error', (err) => {
        entry.lastError = String(err?.message || err);
        logger.warn?.(`[${moduleId}:py] 启动失败: ${entry.lastError}`);
        emitRuntimeChange();
      });

      py.on('exit', (code, signal) => {
        if (!disposed && managed.get(moduleId) === entry) {
          logger.info?.(`[${moduleId}:py] 已退出 (code=${code}, signal=${signal})`);
          emitRuntimeChange();
        }
      });

      logger.info?.(`[${moduleId}] 已拉起 Python 后端 (pid=${py.pid}, port=${mod.port || 'none'})`);
      emitRuntimeChange();
      return { ok: true, pid: py.pid };
    })();

    pendingStarts.set(moduleId, startPromise);
    try {
      return await startPromise;
    } finally {
      pendingStarts.delete(moduleId);
    }
  }

  function stopModule(moduleId) {
    const entry = managed.get(moduleId);
    if (!entry) return;
    managed.delete(moduleId);
    const proc = entry.proc;
    if (proc && !entry.external && !proc.killed && proc.exitCode === null) {
      try { proc.kill('SIGTERM'); } catch {}
      const timer = setTimeout(() => {
        if (proc.exitCode === null && !proc.killed) {
          try { proc.kill('SIGKILL'); } catch {}
        }
      }, 3000);
      timer.unref?.();
      logger.info?.(`[${moduleId}] 已停止托管进程`);
    }
    emitRuntimeChange();
  }

  async function reconcile(cfgOverride = null) {
    if (disposed) return getRuntimeSummary();
    const cfg = cfgOverride || loadConfig(envBase);
    const tasks = [];
    for (const mod of catalog.modules) {
      const wantOn = Boolean(cfg.enabledModules?.[mod.id]);
      if (wantOn) {
        tasks.push(startModule(mod.id, cfg));
      } else {
        stopModule(mod.id);
      }
    }
    await Promise.allSettled(tasks);
    emitRuntimeChange();
    return getRuntimeSummary();
  }

  function getRuntimeSummary() {
    const cfg = loadConfig(envBase);
    const out = {};
    for (const mod of catalog.modules) {
      const entry = managed.get(mod.id);
      const enabled = Boolean(cfg.enabledModules?.[mod.id]);
      if (!mod.backend) {
        out[mod.id] = {
          enabled,
          running: enabled,
          backendAlive: enabled,
          sidecarAlive: true,
          external: false,
          port: null,
          portConflict: false,
          startedAt: entry?.startedAt || null,
          counts: cachedCounts.get(mod.id) || null,
        };
        continue;
      }
      const procAlive = Boolean(entry?.proc && entry.proc.exitCode === null && !entry.proc.killed);
      const externalAlive = Boolean(entry?.external);
      const alive = procAlive || externalAlive;
      out[mod.id] = {
        enabled,
        running: alive,
        backendAlive: alive,
        sidecarAlive: true,
        external: externalAlive,
        pid: entry?.proc?.pid || null,
        port: mod.port || null,
        portConflict: Boolean(entry?.portConflict),
        lastError: entry?.lastError || '',
        startedAt: entry?.startedAt || null,
        counts: cachedCounts.get(mod.id) || null,
      };
    }
    return out;
  }

  function getAllCounts() {
    const out = {};
    for (const [k, v] of cachedCounts.entries()) out[k] = v;
    return out;
  }

  async function callModuleApi(moduleId, method, reqPath, query = null, body = null, timeoutMs = 30000) {
    const spec = MODULE_API_SPECS[moduleId];
    if (!spec) {
      return { ok: false, error: `未知后端模块: ${moduleId}` };
    }

    let info = readModuleApiInfo(moduleId);
    if (!info) {
      const cfg = loadConfig(envBase);
      if (cfg.enabledModules?.[moduleId]) {
        await startModule(moduleId, cfg);
        await waitForModuleReady(moduleId, 3000);
        info = readModuleApiInfo(moduleId);
      }
    }

    if (!info) {
      return { ok: false, offline: true, error: spec.offlineHint };
    }

    const qs = new URLSearchParams();
    if (query && typeof query === 'object') {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
      }
    }
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const url = `http://127.0.0.1:${info.port}${reqPath}${suffix}`;

    const attempt = async () => {
      const res = await fetch(url, {
        method,
        headers: {
          [info.tokenHeader]: info.token,
          ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}),
        },
        body: method !== 'GET' && body !== null ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(timeoutMs),
      });
      const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      if (data?.ok && data.counts) updateCachedCounts(moduleId, data.counts);
      return data;
    };

    try {
      return await attempt();
    } catch (err) {
      // One lazy start & retry if the module is enabled and connection refused
      const cfg = loadConfig(envBase);
      if (cfg.enabledModules?.[moduleId]) {
        const entry = managed.get(moduleId);
        if (entry?.external) managed.delete(moduleId);
        await startModule(moduleId, cfg);
        const ready = await waitForModuleReady(moduleId, 2800);
        if (ready.ok) {
          info = readModuleApiInfo(moduleId);
          if (info) {
            try { return await attempt(); } catch {}
          }
        }
      }
      return { ok: false, offline: true, error: `无法连接本地模块内核(${moduleId})：${err?.message || err}` };
    }
  }

  function startWatchers() {
    if (disposed) return;
    if (!configWatcher) {
      const cfgPath = resolveConfigPath(envBase);
      const dir = path.dirname(cfgPath);
      try {
        fs.mkdirSync(dir, { recursive: true });
        configWatcher = fs.watch(dir, (_event, filename) => {
          if (disposed) return;
          if (filename && filename !== 'config.json') return;
          clearTimeout(configDebounce);
          configDebounce = setTimeout(() => {
            if (disposed) return;
            reconcile().catch(() => {});
          }, 400);
          configDebounce.unref?.();
        });
        configWatcher?.unref?.();
      } catch {}
    }

    if (!healthTimer) {
      // Periodic light health check for enabled modules (every 20s)
      healthTimer = setInterval(async () => {
        if (disposed) return;
        const cfg = loadConfig(envBase);
        for (const mod of catalog.modules) {
          if (disposed) return;
          if (!mod.backend || !cfg.enabledModules?.[mod.id]) continue;
          const probe = await probeModuleHealth(mod.id, 1200);
          if (disposed) return;
          const entry = managed.get(mod.id);
          if (probe.ok && entry) {
            entry.lastHealthyAt = Date.now();
            entry.portConflict = false;
          } else if (!probe.ok && entry?.external) {
            // External process died; remove marker so next reconcile can take over
            managed.delete(mod.id);
            await startModule(mod.id, cfg);
          }
        }
      }, 20000);
      healthTimer.unref?.();
    }
  }

  async function start() {
    if (disposed) return;
    await reconcile();
    if (disposed) return;
    startWatchers();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimeout(configDebounce);
    configDebounce = null;
    clearInterval(healthTimer);
    healthTimer = null;
    try { configWatcher?.close(); } catch {}
    configWatcher = null;
    for (const id of Array.from(managed.keys())) {
      stopModule(id);
    }
  }

  return {
    catalog,
    start,
    reconcile,
    startModule,
    stopModule,
    probeModuleHealth,
    getRuntimeSummary,
    getAllCounts,
    callModuleApi,
    readModuleApiInfo,
    dispose,
  };
}
