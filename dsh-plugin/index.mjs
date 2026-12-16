/**
 * dsh-harness-studio — DeepSeek Harness Cordis Host Entry.
 *
 * Mounts:
 * 1. Unified Python Backend Orchestrator (6 modules, lazy reuse + port conflict guard)
 * 2. Native DSH Session Bridge (sessionPersistence + sessionQuery)
 * 3. DSH Environment Doctor (0-100 score + DSH plugin conflict detection)
 * 4. Same-origin HTTP / RPC / Asset / X-Ray Proxy / SSE Router under `/plugins/dsh-harness-studio/`
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { createDshSessionsBridge } from './host/dsh-sessions.mjs';
import { createOrchestrator } from './host/orchestrator.mjs';
import { createRpcRouter, resolveDshThemePath, WEB_ROUTE_PATH } from './host/rpc-router.mjs';

const require = createRequire(import.meta.url);
const themeStore = require('../shared/runtime/theme-store.cjs');

export const name = 'dsh-harness-studio';
export const inject = ['webServer', 'sessionPersistence', 'sessionQuery'];

export function apply(ctx) {
  const logger = {
    info: (...args) => ctx.logger?.info?.(...args),
    warn: (...args) => ctx.logger?.warn?.(...args),
  };

  const dshSessions = createDshSessionsBridge({
    persistence: ctx.sessionPersistence,
    query: ctx.sessionQuery,
  });

  let router = null;

  const orchestrator = createOrchestrator({
    logger,
    onRuntimeChange: (runtime) => {
      router?.broadcastSse?.('runtime_changed', { runtime });
    },
    onCounts: (moduleId, counts) => {
      router?.broadcastSse?.('counts', { moduleId, counts });
    },
  });

  router = createRpcRouter({
    orchestrator,
    dshSessions,
    logger,
    dshServices: {
      webServer: Boolean(ctx.webServer),
      sessionPersistence: Boolean(ctx.sessionPersistence),
      sessionQuery: Boolean(ctx.sessionQuery),
    },
  });

  const disposeRoute = ctx.webServer.register({
    kind: 'prefix',
    path: WEB_ROUTE_PATH,
    handler: (req, res) => {
      router.handleHttp(req, res).catch((err) => {
        logger.warn('unhandled router error:', err instanceof Error ? err.message : String(err));
        if (!res.headersSent) {
          res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, error: String(err?.message || err) }));
        }
      });
    },
  });

  // Watch DSH-isolated theme file (~/.harness-studio/dsh-theme.json) without touching Antigravity's theme.json
  let disposed = false;
  let themeWatcher = null;
  let themeDebounce = null;
  const dshThemePath = resolveDshThemePath();
  let lastThemeMtime = themeStore.readThemeMtimeMs({ themePath: dshThemePath });
  try {
    const themePath = dshThemePath;
    fs.mkdirSync(path.dirname(themePath), { recursive: true });
    themeWatcher = fs.watch(path.dirname(themePath), (_ev, filename) => {
      if (disposed) return;
      if (filename && filename !== path.basename(themePath)) return;
      clearTimeout(themeDebounce);
      themeDebounce = setTimeout(() => {
        if (disposed) return;
        const mtime = themeStore.readThemeMtimeMs({ themePath });
        if (mtime && mtime !== lastThemeMtime) {
          lastThemeMtime = mtime;
          const theme = themeStore.readThemeState({ themePath, autoPersistMigration: false });
          router.broadcastSse('theme_changed', { theme });
        }
      }, 250);
      themeDebounce.unref?.();
    });
    themeWatcher?.unref?.();
  } catch {}

  // Kick off Python backend reconciliation in background without blocking Cordis boot
  orchestrator.start().catch((err) => {
    logger.warn('orchestrator start error:', err instanceof Error ? err.message : String(err));
  });

  ctx.effect(() => () => {
    disposed = true;
    clearTimeout(themeDebounce);
    themeDebounce = null;
    try { themeWatcher?.close(); } catch {}
    themeWatcher = null;
    try { disposeRoute?.(); } catch {}
    try { router.dispose(); } catch {}
    try { orchestrator.dispose(); } catch {}
  });
}

export default { name, inject, apply };
