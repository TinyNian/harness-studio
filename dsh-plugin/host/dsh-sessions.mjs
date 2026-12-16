// Harness Studio DSH Host — Native DSH Session Bridge (sessionPersistence + sessionQuery)
import crypto from 'node:crypto';
import fs from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { resolveStudioHome } from '../../plugin/src/config.mjs';

export const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_ROLLOVER_HOUR = 6; // Aligned with Daily Session Hub 06:00 logical day boundary
const MAX_TODAY = 60;
const MAX_YESTERDAY = 20;
const MAX_PROMPT_ROWS = 20;

export function logicalDayStart(nowMs = Date.now(), rolloverHour = DAY_ROLLOVER_HOUR) {
  const d = new Date(nowMs);
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), rolloverHour, 0, 0, 0);
  if (nowMs < start.getTime()) {
    start.setDate(start.getDate() - 1);
  }
  return start.getTime();
}

function clip(text, limit = 100) {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  if (!flat) return '';
  return flat.length > limit ? `${flat.slice(0, limit - 1)}…` : flat;
}

function textOfMessage(message) {
  if (!message) return '';
  if (typeof message === 'string') return message;
  const content = message.content ?? message.text;
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((block) => {
      if (typeof block === 'string') return block;
      if (block && typeof block === 'object') {
        if (block.type === 'text' && typeof block.text === 'string') return block.text;
        if (typeof block.text === 'string') return block.text;
        if (typeof block.content === 'string') return block.content;
      }
      return '';
    })
    .filter(Boolean)
    .join(' ');
}

const SYSTEM_XML_TAG_NAMES = [
  'system-reminder',
  'SYSTEM_MESSAGE',
  'task-notification',
  'command-message',
  'local-command-caveat',
  'available-skills',
  'environment_details',
  'context',
  'hook-output',
  'tool-result',
];

const SYSTEM_INJECTED_LINE_RE = /^(?:Background subagent\b|\[Message\]|\[swarm\]|\[board\]|The following is a <SYSTEM_MESSAGE>|The available skill catalog changed\b|Waiting for a message\b|Task id "|=== PA_STARTUP ===|You have just started\.)/i;

export function cleanUserText(raw) {
  let s = String(raw || '').trim();
  if (!s) return '';

  const reqMatch = /<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i.exec(s);
  if (reqMatch) s = reqMatch[1].trim();

  // Strip known system XML blocks (both closed and unclosed trailing blocks)
  for (const tag of SYSTEM_XML_TAG_NAMES) {
    const closedRe = new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*?<\\/${tag}>`, 'gi');
    s = s.replace(closedRe, ' ');
    const openRe = new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*$`, 'gi');
    s = s.replace(openRe, ' ');
  }

  // Filter out injected system/subagent notification lines
  const lines = s
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !SYSTEM_INJECTED_LINE_RE.test(line));

  const cleaned = lines.join('\n').trim();
  if (!cleaned || SYSTEM_INJECTED_LINE_RE.test(cleaned)) return '';
  return cleaned;
}

function projectOf(cwd) {
  if (typeof cwd !== 'string' || cwd.trim() === '') return '未指定目录';
  return path.basename(cwd) || cwd;
}

function formatClock(tsMs) {
  if (!tsMs) return '';
  try {
    const d = new Date(tsMs);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  } catch {
    return '';
  }
}

function toIso(tsMs) {
  const n = Number(tsMs);
  if (!Number.isFinite(n) || n <= 0) return '';
  try {
    return new Date(n).toISOString();
  } catch {
    return '';
  }
}

const HARVEST_PLUGIN_RULES = [
  ['mind-pack', '思维行囊', ['思维行囊', 'mind-pack', '行囊便签']],
  ['tiny-inbox', '团队通讯', ['收件箱', 'tiny-inbox', '团队通讯', '飞书消息']],
  ['system-control', '系统中控', ['系统中控', 'system-control', '12 项健康体检', 'Context X-Ray']],
  ['role-manager', '角色管理', ['角色管理', 'role-manager', '4 步向导', '意见本']],
  ['daily-session-hub', '任务管理', ['任务管理', 'daily-session-hub', '遗留接续', '今日会话']],
];

function guessPluginForText(text) {
  const hay = String(text || '').toLowerCase();
  for (const [pluginId, featureName, keywords] of HARVEST_PLUGIN_RULES) {
    if (keywords.some((kw) => hay.includes(kw.toLowerCase()))) {
      return { pluginId, featureName };
    }
  }
  return { pluginId: 'daily-session-hub', featureName: 'DSH 对话实战' };
}

export function createDshSessionsBridge(options = {}) {
  const persistence = options.persistence || null;
  const query = options.query || null;
  const now = typeof options.now === 'function' ? options.now : () => Date.now();
  const env = options.env || process.env;
  const overridesPath = options.overridesPath || path.join(resolveStudioHome(env), 'dsh-session-overrides.json');

  function readOverrides() {
    try {
      const raw = JSON.parse(fs.readFileSync(overridesPath, 'utf8'));
      return raw && typeof raw === 'object' ? raw : {};
    } catch {
      return {};
    }
  }

  function writeOverrides(map) {
    try {
      fs.mkdirSync(path.dirname(overridesPath), { recursive: true });
      const tmp = `${overridesPath}.tmp.${process.pid}.${Date.now()}`;
      fs.writeFileSync(tmp, JSON.stringify(map, null, 2) + '\n', { mode: 0o600 });
      fs.renameSync(tmp, overridesPath);
    } catch {}
    return map;
  }

  function getOverride(sessionId) {
    const id = String(sessionId || '').trim();
    if (!id) return {};
    const all = readOverrides();
    return all[id] && typeof all[id] === 'object' ? all[id] : {};
  }

  function setOverride(sessionId, patch = {}) {
    const id = String(sessionId || '').trim();
    if (!id) return {};
    const all = readOverrides();
    const cur = all[id] && typeof all[id] === 'object' ? all[id] : {};
    const next = { ...cur, ...patch, updatedAt: now() };
    all[id] = next;
    writeOverrides(all);
    return next;
  }

  async function lastActiveAtOf(snapshot) {
    const filePath = snapshot?.location?.path;
    if (typeof filePath === 'string' && filePath !== '') {
      try {
        const info = await stat(filePath);
        return info.mtimeMs;
      } catch {}
    }
    return Number(snapshot?.header?.updatedAt || snapshot?.header?.createdAt) || 0;
  }

  async function titlesFor(ids) {
    if (typeof query?.readTitleSnapshots !== 'function' || !ids.length) return new Map();
    try {
      const results = await query.readTitleSnapshots(ids);
      const titles = new Map();
      for (const result of results ?? []) {
        if (result?.status !== 'fulfilled') continue;
        const t = result.value?.title?.title ?? result.value?.title;
        if (typeof t === 'string' && t.trim() !== '') {
          titles.set(result.sessionId, t.trim());
        }
      }
      return titles;
    } catch {
      return new Map();
    }
  }

  async function extractTurns(sessionId, maxRead = 16) {
    if (typeof query?.listEvents !== 'function' || typeof query?.readEvent !== 'function') {
      return { userTurns: [], lastAssistant: '', totalUserTurns: 0 };
    }
    try {
      const records = await query.listEvents(sessionId);
      if (!Array.isArray(records) || !records.length) {
        return { userTurns: [], lastAssistant: '', totalUserTurns: 0 };
      }

      const userRecs = records.filter((r) => r?.type === 'user/message');
      const assistantRecs = records.filter(
        (r) => r?.type === 'assistant/message' || r?.type === 'model/message' || r?.type === 'llm/response',
      );

      // Pick representative indices if many turns exist
      let pickedUserRecs = userRecs;
      if (userRecs.length > maxRead) {
        const idxs = new Set([0, 1, 2, userRecs.length - 3, userRecs.length - 2, userRecs.length - 1]);
        const step = Math.max(1, Math.floor(userRecs.length / Math.max(1, maxRead - 6)));
        for (let i = 3; i < userRecs.length - 3 && idxs.size < maxRead; i += step) {
          idxs.add(i);
        }
        pickedUserRecs = Array.from(idxs)
          .filter((i) => i >= 0 && i < userRecs.length)
          .sort((a, b) => a - b)
          .map((i) => userRecs[i]);
      }

      const userTurns = [];
      for (const rec of pickedUserRecs) {
        try {
          const win = await query.readEvent({ sessionId, seq: rec.seq, before: 0, after: 0 });
          const msg = win?.target?.data?.message ?? win?.target?.data;
          const text = cleanUserText(textOfMessage(msg));
          if (text) {
            const ts = Number(rec.timestamp || rec.createdAt || win?.target?.timestamp || 0);
            userTurns.push({ seq: rec.seq, time: formatClock(ts), ts, text });
          }
        } catch {}
      }
      const totalUserTurns = userRecs.length <= maxRead ? userTurns.length : Math.max(userTurns.length, userRecs.length);

      let lastAssistant = '';
      for (let i = assistantRecs.length - 1; i >= Math.max(0, assistantRecs.length - 4); i -= 1) {
        const rec = assistantRecs[i];
        try {
          const win = await query.readEvent({ sessionId, seq: rec.seq, before: 0, after: 0 });
          const msg = win?.target?.data?.message ?? win?.target?.data;
          const text = textOfMessage(msg).trim();
          if (text) {
            lastAssistant = clip(text, 240);
            break;
          }
        } catch {}
      }

      return { userTurns, lastAssistant, totalUserTurns };
    } catch {
      return { userTurns: [], lastAssistant: '', totalUserTurns: 0 };
    }
  }

  async function firstAndLastPromptOf(sessionId) {
    if (typeof query?.listEvents !== 'function' || typeof query?.readEvent !== 'function') {
      return { firstPrompt: '', lastPrompt: '', turnCount: 0 };
    }
    try {
      const records = await query.listEvents(sessionId);
      if (!Array.isArray(records)) return { firstPrompt: '', lastPrompt: '', turnCount: 0 };
      const userRecs = records.filter((r) => r?.type === 'user/message');
      if (!userRecs.length) return { firstPrompt: '', lastPrompt: '', turnCount: 0 };

      let firstPrompt = '';
      let firstIdx = -1;
      for (let i = 0; i < userRecs.length; i += 1) {
        const rec = userRecs[i];
        const win = await query.readEvent({ sessionId, seq: rec.seq, before: 0, after: 0 });
        const msg = win?.target?.data?.message ?? win?.target?.data;
        const text = cleanUserText(textOfMessage(msg));
        if (text) {
          firstPrompt = clip(text, 90);
          firstIdx = i;
          break;
        }
      }

      let lastPrompt = firstPrompt;
      for (let i = userRecs.length - 1; i > firstIdx; i -= 1) {
        const rec = userRecs[i];
        const win = await query.readEvent({ sessionId, seq: rec.seq, before: 0, after: 0 });
        const msg = win?.target?.data?.message ?? win?.target?.data;
        const text = cleanUserText(textOfMessage(msg));
        if (text) {
          lastPrompt = clip(text, 90);
          break;
        }
      }

      return { firstPrompt, lastPrompt, turnCount: firstPrompt ? userRecs.length : 0 };
    } catch {}
    return { firstPrompt: '', lastPrompt: '', turnCount: 0 };
  }

  async function lastPromptOf(sessionId) {
    const res = await firstAndLastPromptOf(sessionId);
    return res.lastPrompt;
  }

  async function listRawRows() {
    if (typeof persistence?.list !== 'function') return [];
    let snapshots = [];
    try {
      snapshots = (await persistence.list()) ?? [];
    } catch {
      return [];
    }

    const overrides = readOverrides();
    const rows = [];
    for (const snap of snapshots) {
      const header = snap?.header;
      if (!header || header.origin === 'subagent' || header.id === undefined) continue;
      const id = String(header.id);
      const ov = overrides[id] || {};
      const lastActiveAt = await lastActiveAtOf(snap);
      rows.push({
        id,
        title: typeof ov.title === 'string' && ov.title.trim() ? ov.title.trim() : '',
        rawTitle: '',
        cwd: typeof header.cwd === 'string' ? header.cwd : '',
        project: projectOf(header.cwd),
        createdAt: Number(header.createdAt) || 0,
        lastActiveAt,
        pinned: Boolean(ov.pinned),
        archived: Boolean(ov.archived),
        tags: Array.isArray(ov.tags) ? ov.tags : ['dsh'],
        source: 'dsh',
      });
    }
    rows.sort((a, b) => b.lastActiveAt - a.lastActiveAt);
    return rows;
  }

  async function snapshot() {
    const at = now();
    const start = logicalDayStart(at);
    const rows = await listRawRows();

    const today = rows
      .filter((r) => !r.archived && r.lastActiveAt >= start)
      .slice(0, MAX_TODAY);
    const yesterday = rows
      .filter((r) => !r.archived && r.lastActiveAt < start && r.lastActiveAt >= start - DAY_MS)
      .slice(0, MAX_YESTERDAY);

    const visible = [...today, ...yesterday];
    const titles = await titlesFor(visible.map((r) => r.id));
    for (const r of visible) {
      const dshTitle = titles.get(r.id) ?? '';
      r.rawTitle = dshTitle;
      if (!r.title) r.title = dshTitle;
    }

    for (const r of today.slice(0, MAX_PROMPT_ROWS)) {
      r.prompt = await lastPromptOf(r.id);
      if (!r.title && r.prompt) r.title = clip(r.prompt, 28);
    }
    for (const r of today) if (r.prompt === undefined) r.prompt = '';
    for (const r of yesterday) r.prompt = '';

    return {
      generatedAt: at,
      dayStart: start,
      today,
      yesterday,
      totals: { today: today.length, yesterday: yesterday.length, all: rows.length },
    };
  }

  async function listAsConversations({ pageSize = 60, includeArchived = false } = {}) {
    const limit = Math.max(1, Math.min(200, Number(pageSize) || 60));
    const rows = await listRawRows();
    const filtered = includeArchived ? rows : rows.filter((r) => !r.archived);
    const slice = filtered.slice(0, limit);

    const titles = await titlesFor(slice.map((r) => r.id));
    const conversations = [];

    for (let i = 0; i < slice.length; i += 1) {
      const r = slice[i];
      const dshTitle = titles.get(r.id) ?? '';
      let prompt = '';
      let firstPrompt = '';
      let turnCount = 0;
      if (i < MAX_PROMPT_ROWS) {
        const prompts = await firstAndLastPromptOf(r.id);
        firstPrompt = prompts.firstPrompt;
        prompt = prompts.lastPrompt;
        turnCount = prompts.turnCount;
      }
      const resolvedTitle = r.title || dshTitle || (firstPrompt ? clip(firstPrompt, 28) : (prompt ? clip(prompt, 28) : '未命名 DSH 会话'));
      conversations.push({
        id: r.id,
        annotations: {
          title: resolvedTitle,
          pinned: r.pinned,
          starred: false,
          archived: r.archived,
          tags: r.tags,
        },
        state: {
          summary: prompt || firstPrompt || dshTitle || '',
          runState: 'RUN_STATE_IDLE',
          updateTime: toIso(r.lastActiveAt || r.createdAt),
        },
        metadata: {
          createTime: toIso(r.createdAt || r.lastActiveAt),
          tags: r.tags,
          cwd: r.cwd,
          project: r.project,
          source: 'dsh',
        },
        _dsh: {
          cwd: r.cwd,
          project: r.project,
          lastActiveAt: r.lastActiveAt,
          createdAt: r.createdAt,
          firstPrompt,
          prompt,
          turnCount,
        },
      });
    }

    return conversations;
  }

  async function getConversation(sessionId) {
    const id = String(sessionId || '').trim();
    if (!id) return null;
    const rows = await listRawRows();
    const row = rows.find((r) => r.id === id) || {
      id,
      title: getOverride(id).title || '',
      cwd: '',
      project: '未指定目录',
      createdAt: 0,
      lastActiveAt: 0,
      pinned: Boolean(getOverride(id).pinned),
      archived: Boolean(getOverride(id).archived),
      tags: ['dsh'],
    };

    const titles = await titlesFor([id]);
    const dshTitle = titles.get(id) ?? '';
    const turns = await extractTurns(id, 12);
    const firstTurn = turns.userTurns[0]?.text || '';
    const lastTurn = turns.userTurns[turns.userTurns.length - 1]?.text || firstTurn;
    const resolvedTitle = row.title || dshTitle || (firstTurn ? clip(firstTurn, 28) : '未命名 DSH 会话');

    return {
      id,
      annotations: {
        title: resolvedTitle,
        pinned: row.pinned,
        starred: false,
        archived: row.archived,
        tags: row.tags,
      },
      state: {
        summary: clip(lastTurn || firstTurn || dshTitle, 140),
        runState: 'RUN_STATE_IDLE',
        updateTime: toIso(row.lastActiveAt || row.createdAt),
      },
      metadata: {
        createTime: toIso(row.createdAt || row.lastActiveAt),
        tags: row.tags,
        cwd: row.cwd,
        project: row.project,
        source: 'dsh',
      },
      _dsh: {
        cwd: row.cwd,
        project: row.project,
        lastActiveAt: row.lastActiveAt,
        createdAt: row.createdAt,
        userTurns: turns.userTurns,
        totalUserTurns: turns.totalUserTurns,
        lastAssistant: turns.lastAssistant,
      },
    };
  }

  function buildTimeline(userTurns) {
    const n = userTurns.length;
    if (!n) return [];
    if (n === 1) {
      return [{ stage: '起手', time: userTurns[0].time, text: clip(userTurns[0].text, 72) }];
    }
    if (n === 2) {
      return [
        { stage: '起手', time: userTurns[0].time, text: clip(userTurns[0].text, 72) },
        { stage: '当前走向', time: userTurns[1].time, text: clip(userTurns[1].text, 72) },
      ];
    }
    let picked = userTurns;
    if (n > 6) {
      const idxs = Array.from(new Set([0, Math.floor(n / 4), Math.floor(n / 2), Math.floor((3 * n) / 4), n - 2, n - 1])).sort(
        (a, b) => a - b,
      );
      picked = idxs.map((i) => userTurns[i]);
    }
    return picked.map((t, idx) => ({
      stage: idx === 0 ? '起手' : idx === picked.length - 1 ? '当前走向' : '推进',
      time: t.time,
      text: clip(t.text, 72),
    }));
  }

  function mergeDetailWithDsh(conv, pythonDetail) {
    const dsh = conv?._dsh || {};
    const turns = Array.isArray(dsh.userTurns) ? dsh.userTurns : [];
    const totalTurns = Number(dsh.totalUserTurns || turns.length || 0);
    const base = { ...(pythonDetail || {}) };

    if (!base.id) base.id = conv?.id || '';
    if (!base.title) base.title = conv?.annotations?.title || '未命名 DSH 会话';
    if (!base.exact_title) base.exact_title = base.title;
    if (!base.project_label && dsh.project && dsh.project !== '未指定目录') {
      base.project_label = dsh.project;
    }

    if ((!base.turn_count || base.turn_count === 0) && totalTurns > 0) {
      const origin = clip(turns[0]?.text || '', 68);
      const latest = clip(turns[turns.length - 1]?.text || origin, 68);
      const timeline = buildTimeline(turns);
      const projPrefix = base.project_label ? `归属「${base.project_label}」，` : '';
      const overview = totalTurns === 1
        ? `本会话共 1 轮，起手任务为「${origin}」。`
        : `${projPrefix}共推进 ${totalTurns} 轮。最初从「${origin}」切入，目前话题已推进到「${latest}」。`;

      base.turn_count = totalTurns;
      base.origin_topic = base.origin_topic || origin;
      base.current_direction = base.current_direction || latest;
      base.timeline = timeline;
      base.overview = overview;
    }

    base.source = 'dsh';
    base.cwd = dsh.cwd || '';
    return base;
  }

  async function collectHarvestCandidates({ days = 2, limit = 10, force = false } = {}) {
    const cutoff = now() - Math.max(1, Number(days) || 2) * DAY_MS;
    const rows = await listRawRows();
    const recent = rows.filter((r) => !r.archived && r.lastActiveAt >= cutoff).slice(0, limit);
    if (!recent.length) return [];

    const titles = await titlesFor(recent.map((r) => r.id));
    const overrides = readOverrides();
    const candidates = [];

    for (const r of recent) {
      const turns = await extractTurns(r.id, 8);
      if (turns.totalUserTurns < 1 || !turns.lastAssistant) continue;
      const firstPrompt = turns.userTurns[0]?.text || '';
      const lastPrompt = turns.userTurns[turns.userTurns.length - 1]?.text || firstPrompt;
      const digest = crypto
        .createHash('sha1')
        .update(`${r.id}:${turns.totalUserTurns}:${clip(lastPrompt, 80)}:${clip(turns.lastAssistant, 120)}`)
        .digest('hex')
        .slice(0, 12);

      if (!force && overrides[r.id]?.harvestedDigest === digest) continue;

      const resolvedTitle = r.title || titles.get(r.id) || clip(firstPrompt, 26) || 'DSH 任务推进';
      const guessed = guessPluginForText(`${resolvedTitle} ${firstPrompt} ${lastPrompt}`);
      const detailLines = [
        `会话项目：${r.project}`,
        `推进轮次：${turns.totalUserTurns} 轮`,
        `起手目标：${clip(firstPrompt, 120)}`,
        `最新结果：${clip(turns.lastAssistant, 200)}`,
      ];

      candidates.push({
        sessionId: r.id,
        digest,
        plugin_id: guessed.pluginId,
        feature_name: guessed.featureName,
        conversation_id: r.id,
        title: clip(resolvedTitle, 36),
        summary: clip(turns.lastAssistant, 110),
        detail: detailLines.join('\n'),
        project: r.project,
        turn_count: turns.totalUserTurns,
      });
    }

    return candidates;
  }

  function markHarvested(sessionId, digest) {
    if (!sessionId || !digest) return;
    setOverride(sessionId, { harvestedDigest: digest });
  }

  return {
    available: Boolean(persistence && typeof persistence.list === 'function'),
    snapshot,
    listAsConversations,
    getConversation,
    mergeDetailWithDsh,
    getOverride,
    setOverride,
    collectHarvestCandidates,
    markHarvested,
  };
}
