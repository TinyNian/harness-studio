// Praise Me Sidecar daemon:
// Injects global mountable floating Praise Me widget (window.__praiseMe) via CDP.
// Intentionally does NOT mount into Antigravity left sidebar.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const cdp = require('../../src/cdp.cjs');
const themeStore = require('../../../../../shared/runtime/theme-store.cjs');

const API_INFO_PATH = path.join(os.homedir(), '.praise-me', 'api.json');
const POLL_MS = 2500;
const sessions = new Map();
let shuttingDown = false;
let lastCounts = null;
let sseAbort = null;

function readApiInfo() {
  try {
    const raw = JSON.parse(fs.readFileSync(API_INFO_PATH, 'utf8'));
    if (raw && raw.port && raw.token) return raw;
  } catch {}
  return null;
}

async function callCore(method, reqPath, query = null, body = null, timeoutMs = 45000) {
  const info = readApiInfo();
  if (!info) {
    return { ok: false, offline: true, error: '「超级小熊」后台未启动，请先运行 praise-me install-launchd' };
  }
  const qs = new URLSearchParams();
  if (query && typeof query === 'object') {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
    }
  }
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  const url = `http://127.0.0.1:${info.port}${reqPath}${suffix}`;
  try {
    const res = await fetch(url, {
      method,
      headers: {
        'X-Praise-Token': String(info.token),
        ...(method !== 'GET' ? { 'Content-Type': 'application/json' } : {}),
      },
      body: method !== 'GET' && body !== null ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
    return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  } catch (err) {
    return { ok: false, offline: true, error: `无法连接「超级小熊」服务：${err?.message || err}` };
  }
}

async function createAntigravityConversation({ title, prompt, tags = ['praise-me', 'super-bear'] }) {
  const lsAddr = process.env.ANTIGRAVITY_LS_ADDRESS;
  const csrf = process.env.ANTIGRAVITY_CSRF_TOKEN;
  if (!lsAddr || !csrf) {
    return { ok: false, error: '未检测到 Antigravity 语言服务环境变量' };
  }
  const projectId = process.env.ANTIGRAVITY_PROJECT_ID || '';
  const reqBody = {
    title: String(title || '超级小熊 · Harness 进化复盘').slice(0, 40),
    model: 'flash',
    tags,
    prompt: [{ text: String(prompt || '') }],
  };
  if (projectId) reqBody.projectId = projectId;
  try {
    const res = await fetch(`http://${lsAddr}/product.v1.ConversationService/CreateConversation`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Connect-Protocol-Version': '1',
        'x-antigravity-csrf-token': csrf,
      },
      body: JSON.stringify(reqBody),
      signal: AbortSignal.timeout(15000),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) return { ok: false, error: data?.message || `HTTP ${res.status}` };
    const convId = String(data?.conversation?.id || data?.conversationId || data?.id || '');
    if (!convId) return { ok: false, error: '创建新会话未返回会话 ID' };
    return { ok: true, conversation_id: convId };
  } catch (err) {
    return { ok: false, error: String(err?.message || err) };
  }
}

async function handleRpc(action, payload = {}) {
  switch (action) {
    case 'theme_get':
      return { ok: true, theme: themeStore.readThemeState({ autoPersistMigration: false }) };
    case 'theme_update':
      return { ok: true, theme: themeStore.applyThemeAction({ ...payload, moduleId: payload.moduleId || 'praise-me' }) };
    case 'health': {
      const res = await callCore('GET', '/api/health');
      if (res?.ok && res.counts) lastCounts = res.counts;
      return res;
    }
    case 'entries_list': {
      const res = await callCore('GET', '/api/entries', {
        plugin_id: payload.plugin_id || 'all',
        range: payload.range || 'all',
        limit: payload.limit || 80,
      });
      if (res?.ok && res.counts) lastCounts = res.counts;
      return res;
    }
    case 'entry_add':
      return callCore('POST', '/api/entries', null, payload);
    case 'action_add':
      return callCore('POST', '/api/actions', null, payload);
    case 'entry_pat':
      return callCore('POST', `/api/entries/${encodeURIComponent(String(payload.id || ''))}/pat`, null, {});
    case 'entry_delete':
      return callCore('DELETE', `/api/entries/${encodeURIComponent(String(payload.id || ''))}`);
    case 'track_session':
      return callCore('POST', '/api/track-session', null, payload);
    case 'mark_read':
      return callCore('POST', '/api/mark-read', null, payload);
    case 'super_overview':
      return callCore('GET', '/api/super/overview', { range: payload.range || 'week' });
    case 'super_generate_report':
      return callCore('POST', '/api/super/generate-report', null, { range: payload.range || 'week' });
    case 'dispatch_harness_pm': {
      const convRes = await createAntigravityConversation({
        title: payload.title || '超级小熊联动 · Harness 迭代复盘',
        prompt: payload.prompt || '',
        tags: ['praise-me', 'super-bear', 'harness-pm'],
      });
      if (convRes?.ok && convRes.conversation_id) {
        if (payload.report_id) {
          await callCore('POST', '/api/super/link-report', null, {
            report_id: payload.report_id,
            conversation_id: convRes.conversation_id,
          });
        }
        await callCore('POST', '/api/track-session', null, {
          plugin_id: 'system-control',
          conversation_id: convRes.conversation_id,
          feature_name: '超级小熊联动 Harness 产品经理',
          intent: payload.title || 'Harness 全局迭代复盘',
        });
      }
      return convRes;
    }
    case 'harvest':
      return callCore('POST', '/api/harvest', null, payload, 65000);
    default:
      return { ok: false, error: `未知操作：${action}` };
  }
}

async function broadcastCounts(counts, eventType = '') {
  if (!counts) return;
  lastCounts = counts;
  const expr = `if (window.__praiseMe && typeof window.__praiseMe._onCounts === 'function') window.__praiseMe._onCounts(${JSON.stringify(counts)}, ${JSON.stringify(String(eventType || ''))});`;
  for (const entry of sessions.values()) {
    try { await entry.session.evaluate(expr); } catch {}
  }
}

async function attachWindow(target) {
  const id = target.id || target.webSocketDebuggerUrl;
  if (sessions.has(id)) return;
  let session;
  try {
    session = await cdp.CdpSession.connect(target.webSocketDebuggerUrl);
  } catch {
    return;
  }
  const mainContexts = new Set();
  const entry = { session, mainContexts };
  sessions.set(id, entry);
  session.onClose = () => sessions.delete(id);

  session.on('Runtime.executionContextCreated', (p) => {
    if (p?.context?.auxData?.isDefault === true) mainContexts.add(p.context.id);
  });
  session.on('Runtime.executionContextDestroyed', (p) => {
    if (p?.executionContextId) mainContexts.delete(p.executionContextId);
  });
  session.on('Runtime.executionContextsCleared', () => mainContexts.clear());

  session.on('Runtime.bindingCalled', async (params) => {
    if (!params || params.name !== cdp.BINDING_NAME) return;
    if (mainContexts.size > 0 && !mainContexts.has(params.executionContextId)) return;
    let req;
    try { req = JSON.parse(String(params.payload || '{}')); } catch { return; }
    const result = await handleRpc(req.action, req.payload || {}).catch((err) => ({
      ok: false,
      error: String(err?.message || err),
    }));
    const cbExpr = `if (window.__praiseMe && typeof window.__praiseMe._resolve === 'function') window.__praiseMe._resolve(${JSON.stringify(req.id)}, ${JSON.stringify(result)});`;
    try { await session.evaluate(cbExpr); } catch {}
  });

  try {
    await session.send('Page.enable');
    await session.send('Runtime.enable');
    await session.send('Runtime.addBinding', { name: cdp.BINDING_NAME });
    if (!lastCounts) {
      const h = await callCore('GET', '/api/health');
      if (h?.ok && h.counts) lastCounts = h.counts;
    }
    const { script } = cdp.buildInjectionSource(lastCounts);
    await session.send('Page.addScriptToEvaluateOnNewDocument', { source: script });
    await session.evaluate(script);
  } catch {
    sessions.delete(id);
    session.close();
  }
}

async function ensureInjected(entry) {
  const { script, codeHash } = cdp.buildInjectionSource(lastCounts || {});
  try {
    const check = await entry.session.evaluate('window.__praiseMe && window.__praiseMe.codeHash || ""');
    const curHash = String(check?.result?.value || '');
    if (curHash === codeHash) return;
    await entry.session.send('Runtime.addBinding', { name: cdp.BINDING_NAME });
    await entry.session.evaluate(script);
  } catch {}
}

async function pollWindows() {
  if (shuttingDown) return;
  const port = cdp.readActivePort();
  if (!port) return;
  let targets = [];
  try { targets = await cdp.listWorkbenchTargets(port); } catch { return; }
  for (const t of targets) {
    const id = t.id || t.webSocketDebuggerUrl;
    if (!sessions.has(id)) {
      await attachWindow(t);
    } else {
      await ensureInjected(sessions.get(id));
    }
  }
}

async function sseLoop() {
  while (!shuttingDown) {
    const info = readApiInfo();
    if (!info) {
      await new Promise((r) => setTimeout(r, 3000));
      continue;
    }
    try {
      sseAbort = new AbortController();
      const res = await fetch(`http://127.0.0.1:${info.port}/api/events`, {
        headers: { 'X-Praise-Token': String(info.token) },
        signal: sseAbort.signal,
      });
      if (!res.ok || !res.body) throw new Error(`SSE HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      while (!shuttingDown) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let idx;
        while ((idx = buf.indexOf('\n\n')) !== -1) {
          const block = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          for (const line of block.split('\n')) {
            if (line.startsWith('data:')) {
              try {
                const payload = JSON.parse(line.slice(5).trim());
                if (payload?.counts) await broadcastCounts(payload.counts, payload.type || '');
              } catch {}
            }
          }
        }
      }
    } catch {
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

const pollTimer = setInterval(pollWindows, POLL_MS);
pollWindows();
sseLoop();

function shutdown() {
  shuttingDown = true;
  clearInterval(pollTimer);
  try { sseAbort?.abort(); } catch {}
  for (const entry of sessions.values()) entry.session.close();
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
