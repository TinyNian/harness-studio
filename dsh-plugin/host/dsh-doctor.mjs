// Harness Studio DSH Host — Environment & Compatibility Doctor (0-100 Score, zero external dependencies)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  loadCatalog,
  loadConfig,
  REPO_ROOT,
  resolveStudioHome,
} from '../../plugin/src/config.mjs';
import { probeTcpPort } from './orchestrator.mjs';

const DSH_CONFLICT_CANDIDATES = [
  { pkg: 'dsh-session-hub', moduleId: 'daily-session-hub', kind: 'module', note: '任务管理已整合进 Harness Studio' },
  { pkg: 'dsh-harness-os', moduleId: 'harness-theme', kind: 'theme', note: 'Harness OS 档案主题已整合进统一主题框架' },
  { pkg: 'dsh-tiny-mochi', moduleId: 'harness-theme', kind: 'theme', note: 'Tiny Mochi 麻薯主题已整合进统一主题框架' },
];

function sanitizePath(p) {
  if (!p) return '';
  const home = os.homedir();
  const s = String(p);
  return s.startsWith(home) ? '~' + s.slice(home.length) : s;
}

function cmdVersion(cmd, args = ['--version']) {
  try {
    const out = execFileSync(cmd, args, {
      encoding: 'utf8',
      timeout: 3000,
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
    return { ok: true, output: out.split(/\r?\n/)[0] || out };
  } catch {
    return { ok: false, output: '' };
  }
}

function parseMajorMinor(str) {
  const m = /(\d+)\.(\d+)/.exec(String(str || ''));
  if (!m) return { major: 0, minor: 0 };
  return { major: Number(m[1]), minor: Number(m[2]) };
}

function findDshCli() {
  const candidates = [
    process.env.DSH_CLI_PATH,
    '/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh',
    '/usr/local/bin/dsh',
    '/opt/homebrew/bin/dsh',
    path.join(os.homedir(), '.local', 'bin', 'dsh'),
  ].filter(Boolean);

  for (const bin of candidates) {
    if (fs.existsSync(bin)) {
      const ver = cmdVersion(bin, ['--version']);
      return { found: true, bin, version: ver.ok ? ver.output : 'installed' };
    }
  }
  const pathCheck = cmdVersion('dsh', ['--version']);
  if (pathCheck.ok) {
    return { found: true, bin: 'dsh', version: pathCheck.output };
  }
  return { found: false, bin: '', version: '' };
}

export function detectDshPluginConflicts(env = process.env) {
  const dshHome = env.DSH_HOME ? path.resolve(env.DSH_HOME) : path.join(os.homedir(), '.dsh');
  const profilesDir = path.join(dshHome, 'profiles');
  const conflicts = [];
  const peerThemes = [];
  if (!fs.existsSync(profilesDir)) return { conflicts, peerThemes };

  let profileEntries = [];
  try {
    profileEntries = fs.readdirSync(profilesDir, { withFileTypes: true }).filter((d) => d.isDirectory());
  } catch {
    return { conflicts, peerThemes };
  }

  for (const prof of profileEntries) {
    const profPath = path.join(profilesDir, prof.name);
    const pkgPath = path.join(profPath, 'package.json');
    let deps = {};
    let bundles = [];
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      bundles = Array.isArray(pkg.dsh?.profile?.bundles) ? pkg.dsh.profile.bundles : [];
    } catch {}

    for (const item of DSH_CONFLICT_CANDIDATES) {
      const nmPath = path.join(profPath, 'node_modules', item.pkg);
      const installed = Boolean(deps[item.pkg] || bundles.includes(item.pkg) || fs.existsSync(nmPath));
      if (!installed) continue;

      const record = {
        moduleId: item.moduleId,
        moduleName: item.pkg,
        legacyDir: `${prof.name}/${item.pkg}`,
        profile: prof.name,
        packageName: item.pkg,
        kind: item.kind,
        note: item.note,
        path: sanitizePath(nmPath),
      };
      if (item.kind === 'theme') {
        peerThemes.push({ dir: `${prof.name}/${item.pkg}`, profile: prof.name, packageName: item.pkg, path: sanitizePath(nmPath) });
      } else {
        conflicts.push(record);
      }
    }
  }

  return { conflicts, peerThemes };
}

export async function runDshDoctor(opts = {}) {
  const env = opts.env || process.env;
  const catalog = opts.catalog || loadCatalog();
  const config = loadConfig(env);
  const runtimeInfo = opts.runtimeInfo || {};
  const dshServices = opts.dshServices || {
    webServer: true,
    sessionPersistence: true,
    sessionQuery: true,
  };
  const checks = [];
  let score = 100;

  // 1. OS & Arch
  const platform = process.platform;
  const arch = process.arch;
  const osSupported = platform === 'darwin' || platform === 'linux' || platform === 'win32';
  checks.push({
    id: 'os',
    title: '操作系统与架构',
    status: platform === 'darwin' ? 'pass' : 'warn',
    weight: 5,
    detail: `${platform} (${arch}) · ${os.release()}`,
    fix: platform === 'darwin'
      ? ''
      : 'macOS 已完整实机验证；Linux / Windows 同样支持 DSH bundle 宿主与 Python 后端运行。',
  });
  if (!osSupported) score -= 20;
  else if (platform !== 'darwin') score -= 5;

  // 2. Node.js >= 20 (recommend >= 22)
  const nodeVer = process.versions.node;
  const nodeMajor = Number.parseInt(nodeVer.split('.')[0], 10) || 0;
  const nodeOk = nodeMajor >= 20;
  checks.push({
    id: 'node',
    title: 'Node.js 运行时（>= 20）',
    status: nodeOk ? 'pass' : 'fail',
    weight: 20,
    detail: `v${nodeVer}`,
    fix: nodeOk ? '' : '请升级 Node.js 到 20+（DSH 桌面端默认内置 Node 24）。',
  });
  if (!nodeOk) score -= 20;

  // 3. Python 3 >= 3.10
  const pyRes = cmdVersion('python3', ['--version']);
  const pyVer = parseMajorMinor(pyRes.output);
  const pyOk = pyRes.ok && (pyVer.major > 3 || (pyVer.major === 3 && pyVer.minor >= 10));
  checks.push({
    id: 'python3',
    title: 'Python 3 引擎（>= 3.10）',
    status: pyOk ? 'pass' : 'fail',
    weight: 20,
    detail: pyRes.ok ? pyRes.output : '未检测到 python3',
    fix: pyOk ? '' : '6 个核心模块需要 Python 3.10+（macOS 可运行 brew install python@3.12）。',
  });
  if (!pyOk) score -= 20;

  // 4. DSH Runtime & Cordis Services
  const dshCli = findDshCli();
  const webOk = Boolean(dshServices.webServer);
  const sessOk = Boolean(dshServices.sessionPersistence);
  const queryOk = Boolean(dshServices.sessionQuery);
  const runtimeOk = webOk && sessOk;
  checks.push({
    id: 'dsh_runtime',
    title: 'DeepSeek Harness 宿主与插件通道',
    status: runtimeOk ? 'pass' : 'warn',
    weight: 20,
    detail: `DSH CLI：${dshCli.found ? dshCli.version : '未在默认路径找到'} · webServer=${webOk ? '在线' : '缺失'} · sessionPersistence=${sessOk ? '在线' : '缺失'} · sessionQuery=${queryOk ? '在线' : '缺失'}`,
    fix: runtimeOk ? '' : '请确保通过 DSH bundle 通道挂载 dsh-harness-studio，且 profile 启用了 webServer 与会话服务。',
  });
  if (!runtimeOk) score -= 15;

  // 5. DSH Home & Profiles
  const dshHome = env.DSH_HOME ? path.resolve(env.DSH_HOME) : path.join(os.homedir(), '.dsh');
  const dshHomeExists = fs.existsSync(dshHome);
  checks.push({
    id: 'dsh_home',
    title: 'DSH 本地配置与 Profile 目录',
    status: dshHomeExists ? 'pass' : 'warn',
    weight: 10,
    detail: dshHomeExists
      ? `已就绪（${sanitizePath(dshHome)}）`
      : `未发现 ${sanitizePath(dshHome)} 目录`,
    fix: dshHomeExists ? '' : '请先启动一次 DeepSeek Harness 或运行 dsh 初始化 profile。',
  });
  if (!dshHomeExists) score -= 10;

  // 6. Workspace & Role Harness Foundation
  const wsDir = config.workspaceDir;
  const wsExists = Boolean(wsDir && fs.existsSync(wsDir));
  const agentsDir = wsExists ? path.join(wsDir, '06_Agents') : '';
  const agentsExists = Boolean(agentsDir && fs.existsSync(agentsDir));
  let roleCount = 0;
  if (agentsExists) {
    try {
      roleCount = fs
        .readdirSync(agentsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_')).length;
    } catch {}
  }
  checks.push({
    id: 'workspace',
    title: 'Harness 角色工程工作区基座',
    status: wsExists && agentsExists ? 'pass' : 'warn',
    weight: 10,
    detail: wsExists
      ? `${sanitizePath(wsDir)}（06_Agents：${agentsExists ? `已就绪，发现 ${roleCount} 个角色` : '尚未初始化'}）`
      : `尚未创建工作区（默认路径：${sanitizePath(wsDir)}）`,
    fix: wsExists && agentsExists
      ? ''
      : '点击总控「工作区」里的「一键初始化角色基座」即可自动创建标准目录与示例角色。',
  });
  if (!wsExists || !agentsExists) score -= 8;

  // 7. Existing DSH plugin conflicts (dsh-session-hub / dsh-harness-os / dsh-tiny-mochi)
  const { conflicts, peerThemes } = detectDshPluginConflicts(env);
  const totalOverlap = conflicts.length + peerThemes.length;
  checks.push({
    id: 'dsh_conflicts',
    title: '已有独立 DSH 插件共存检测',
    status: totalOverlap === 0 ? 'pass' : 'warn',
    weight: 10,
    detail: totalOverlap === 0
      ? '无冲突（未检测到重复功能的独立 DSH 插件）'
      : `检测到 ${totalOverlap} 个独立 DSH 插件：${[...conflicts.map((c) => c.legacyDir), ...peerThemes.map((p) => p.dir)].join('、')}（已自动启用软避让与共存保护）`,
    fix: totalOverlap === 0
      ? ''
      : 'dsh-session-hub / dsh-harness-os 功能已整合进 dsh-harness-studio；如需避免双入口或皮肤叠加，可按需用 dsh plugin remove 停用独立旧包。',
  });
  if (totalOverlap > 0) score -= 5;

  // 8. 6 Module ports & backend status
  const portStatus = {};
  let enabledCount = 0;
  let runningCount = 0;
  let conflictPorts = [];
  for (const mod of catalog.modules) {
    if (!mod.port) continue;
    const listening = await probeTcpPort(mod.port, 450);
    const rt = runtimeInfo[mod.id] || {};
    const enabled = Boolean(config.enabledModules?.[mod.id]);
    if (enabled) {
      enabledCount += 1;
      if (listening || rt.running) runningCount += 1;
      if (rt.portConflict) conflictPorts.push(`${mod.name}(${mod.port})`);
    }
    portStatus[mod.id] = {
      port: mod.port,
      enabled,
      listening,
      running: Boolean(rt.running || listening),
      external: Boolean(rt.external),
      portConflict: Boolean(rt.portConflict),
    };
  }
  const portsOk = conflictPorts.length === 0 && (enabledCount === 0 || runningCount > 0);
  checks.push({
    id: 'module_ports',
    title: '6 大模块本地引擎端口状态',
    status: portsOk ? 'pass' : 'warn',
    weight: 5,
    detail: conflictPorts.length > 0
      ? `发现端口冲突：${conflictPorts.join('、')}`
      : `已启用 ${enabledCount} 个后端模块，当前在线 ${runningCount} 个`,
    fix: conflictPorts.length > 0
      ? '请检查占用对应端口的进程，或在 Harness Studio 模块选装中暂时停用冲突模块。'
      : (enabledCount > runningCount ? '部分已启用模块仍在启动中，几秒后重新体检即可。' : ''),
  });
  if (conflictPorts.length > 0) score -= 5;

  // 9. Optional ecosystem tools
  const optionalTools = {
    git: cmdVersion('git', ['--version']),
    gh: cmdVersion('gh', ['--version']),
    larkCli: cmdVersion('lark-cli', ['--version']),
    codex: cmdVersion('codex', ['--version']),
    dsh: { ok: dshCli.found, output: dshCli.version },
  };

  score = Math.max(0, Math.min(100, score));
  const grade = !nodeOk || !pyOk ? 'blocked' : score >= 85 ? 'ready' : 'partial';

  return {
    checkedAt: new Date().toISOString(),
    suiteVersion: catalog.version,
    host: 'dsh',
    score,
    grade,
    gradeLabel: grade === 'ready' ? '完全适配' : grade === 'partial' ? '基本适配（可降级或按指引补齐）' : '缺少核心依赖',
    environment: {
      host: 'dsh',
      platform,
      arch,
      osRelease: os.release(),
      nodeVersion: nodeVer,
      pythonVersion: pyRes.output || null,
      dshVersion: dshCli.version || null,
      dshHome: sanitizePath(dshHome),
      studioHome: sanitizePath(resolveStudioHome(env)),
      repoRoot: sanitizePath(REPO_ROOT),
      workspaceDir: sanitizePath(wsDir),
      webServerReady: webOk,
      sessionPersistenceReady: sessOk,
      sessionQueryReady: queryOk,
    },
    checks,
    conflicts,
    peerThemes,
    portStatus,
    optionalTools: Object.fromEntries(
      Object.entries(optionalTools).map(([k, v]) => [k, { ok: v.ok, version: v.output || null }]),
    ),
  };
}

export function formatDshDiagnosticMarkdown(report) {
  const lines = [
    '### Harness Studio (DSH) 本地环境诊断包（已自动脱敏）',
    '',
    `- **套件版本**：\`v${report.suiteVersion}\`（宿主：DeepSeek Harness）`,
    `- **适配度评分**：\`${report.score}/100\`（${report.gradeLabel}）`,
    `- **系统与架构**：\`${report.environment.platform} / ${report.environment.arch}\` (${report.environment.osRelease})`,
    `- **Node / Python / DSH**：Node \`v${report.environment.nodeVersion}\` · Python \`${report.environment.pythonVersion || '未安装'}\` · DSH \`${report.environment.dshVersion || '未知'}\``,
    `- **已有独立 DSH 插件**：${report.conflicts.length || report.peerThemes.length ? [...report.conflicts.map((c) => `\`${c.legacyDir}\``), ...report.peerThemes.map((p) => `\`${p.dir}\``)].join(', ') : '无'}`,
    '',
    '#### 逐项体检结果',
    ...report.checks.map((c) => {
      const icon = c.status === 'pass' ? '✅' : c.status === 'warn' ? '⚠️' : '❌';
      return `- ${icon} **${c.title}**：${c.detail}${c.fix ? `（建议：${c.fix}）` : ''}`;
    }),
    '',
    '<details><summary>完整脱敏 JSON（供开发者排查）</summary>',
    '',
    '```json',
    JSON.stringify(report, null, 2),
    '```',
    '</details>',
  ];
  return lines.join('\n');
}

export function formatDshFeedbackBundleMarkdown(report, opts = {}) {
  const category = String(opts.category || opts.type || '体验建议').trim() || '体验建议';
  const summary = String(opts.summary || opts.title || '').trim() || '（待补充一句话描述）';
  const detail = String(opts.detail || '').trim() || '（可补充复现步骤、截图说明或期望体验）';
  const now = new Date().toISOString();

  return [
    '# Harness Studio (DSH) 用户反馈包（免 GitHub 提交）',
    '',
    `- **反馈类型**：${category}`,
    `- **问题摘要**：${summary}`,
    `- **生成时间**：${now}`,
    '',
    '## 详细说明',
    '',
    detail,
    '',
    '---',
    '',
    formatDshDiagnosticMarkdown(report),
    '',
  ].join('\n');
}

export function exportDshFeedbackFile(report, opts = {}, env = process.env) {
  const markdown = formatDshFeedbackBundleMarkdown(report, opts);
  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const defaultFileName = `harness-studio-dsh-feedback-${ts}.md`;

  let outPath = String(opts.outPath || '').trim();
  if (outPath) {
    outPath = outPath.startsWith('~/') ? path.join(os.homedir(), outPath.slice(2)) : path.resolve(outPath);
  } else {
    const desktopDir = path.join(os.homedir(), 'Desktop');
    const baseDir = fs.existsSync(desktopDir)
      ? desktopDir
      : path.join(resolveStudioHome(env), 'feedback');
    outPath = path.join(baseDir, defaultFileName);
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, markdown, 'utf8');

  return {
    ok: true,
    filePath: outPath,
    displayPath: sanitizePath(outPath),
    markdown,
  };
}
