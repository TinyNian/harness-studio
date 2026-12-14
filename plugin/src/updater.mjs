// Harness Studio — Safe Updater & Version Checker (Node >= 22, zero dependencies)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { REPO_ROOT, loadCatalog } from './config.mjs';

function runGit(args, opts = {}) {
  const cwd = opts.cwd || REPO_ROOT;
  const timeout = opts.timeout ?? 15000;
  try {
    const stdout = execFileSync('git', args, {
      cwd,
      timeout,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { ok: true, stdout: String(stdout || '').trim(), stderr: '' };
  } catch (err) {
    return {
      ok: false,
      stdout: String(err?.stdout || '').trim(),
      stderr: String(err?.stderr || err?.message || err).trim(),
    };
  }
}

export function classifyChangedFiles(files = []) {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  let needsAppRestart = false;
  let clientChanged = false;
  const affectedModules = new Set();

  for (const file of list) {
    const norm = String(file).replace(/\\/g, '/');
    if (norm === 'plugin/src/client.js') {
      clientChanged = true;
      continue;
    }
    const modMatch = norm.match(/^modules\/([^/]+)\//);
    if (modMatch) {
      affectedModules.add(modMatch[1]);
      continue;
    }
    if (
      norm.startsWith('plugin/sidecars/') ||
      norm.startsWith('plugin/src/') ||
      norm.startsWith('config/') ||
      norm.startsWith('tools/') ||
      norm === 'install.sh'
    ) {
      needsAppRestart = true;
    }
  }

  const modules = Array.from(affectedModules);
  const clientOnlyHotReload = list.length > 0 && clientChanged && !needsAppRestart && modules.length === 0;

  let reloadHint = '当前已是最新状态，无需重启。';
  if (list.length > 0) {
    if (clientOnlyHotReload) {
      reloadHint = '本次仅更新了主界面脚本，Antigravity 主窗口将在数秒内自动热更新，无需重启。';
    } else if (needsAppRestart) {
      reloadHint = '本次更新涉及调度器或核心配置，建议重启 Antigravity 以使新代码完全生效。';
    } else if (modules.length > 0) {
      reloadHint = `本次更新涉及子模块（${modules.join('、')}），建议在设置页重新应用模块开关或重启 Antigravity 使后台进程生效。`;
    } else {
      reloadHint = '本次仅更新了文档或模板文件，无需重启 Antigravity。';
    }
  }

  return {
    files: list,
    needsAppRestart,
    clientOnlyHotReload,
    affectedModules: modules,
    reloadHint,
  };
}

export function getLocalVersionInfo(opts = {}) {
  const cwd = opts.cwd || REPO_ROOT;
  let version = '0.1.0';
  try {
    version = loadCatalog().version || version;
  } catch {}

  const isGitRepo = fs.existsSync(path.join(cwd, '.git'));
  if (!isGitRepo) {
    return {
      ok: false,
      isGitRepo: false,
      version,
      branch: '',
      localSha: '',
      dirty: false,
      dirtyFiles: [],
      error: '当前安装目录不是 Git 仓库，无法自动检测更新。',
    };
  }

  const branchRes = runGit(['rev-parse', '--abbrev-ref', 'HEAD'], { cwd });
  const shaRes = runGit(['rev-parse', '--short', 'HEAD'], { cwd });
  const statusRes = runGit(['status', '--porcelain'], { cwd });
  const dirtyFiles = statusRes.ok && statusRes.stdout
    ? statusRes.stdout.split('\n').map((l) => l.trim()).filter(Boolean)
    : [];

  return {
    ok: true,
    isGitRepo: true,
    version,
    branch: branchRes.ok ? branchRes.stdout : 'main',
    localSha: shaRes.ok ? shaRes.stdout : '',
    dirty: dirtyFiles.length > 0,
    dirtyFiles,
  };
}

export function checkUpdate(opts = {}) {
  const cwd = opts.cwd || REPO_ROOT;
  const local = getLocalVersionInfo({ cwd });
  if (!local.ok) return { ...local, hasUpdate: false, behind: 0, ahead: 0, pendingCommits: [] };

  const remote = opts.remote || 'origin';
  const branch = local.branch && local.branch !== 'HEAD' ? local.branch : 'main';
  const fetchRes = runGit(['fetch', '--quiet', remote, branch], { cwd, timeout: opts.timeout ?? 15000 });
  if (!fetchRes.ok) {
    return {
      ...local,
      ok: false,
      hasUpdate: false,
      behind: 0,
      ahead: 0,
      pendingCommits: [],
      error: `无法连接远端仓库检查更新（请检查网络或代理）：${fetchRes.stderr || 'git fetch 失败'}`,
    };
  }

  const remoteRef = `${remote}/${branch}`;
  const remoteShaRes = runGit(['rev-parse', '--short', remoteRef], { cwd });
  const countRes = runGit(['rev-list', '--left-right', '--count', `HEAD...${remoteRef}`], { cwd });
  let ahead = 0;
  let behind = 0;
  if (countRes.ok && countRes.stdout) {
    const parts = countRes.stdout.split(/\s+/);
    ahead = Number.parseInt(parts[0], 10) || 0;
    behind = Number.parseInt(parts[1], 10) || 0;
  }

  let pendingCommits = [];
  let pendingFiles = [];
  if (behind > 0) {
    const logRes = runGit(['log', '--oneline', '-n', '20', `HEAD..${remoteRef}`], { cwd });
    if (logRes.ok && logRes.stdout) {
      pendingCommits = logRes.stdout.split('\n').filter(Boolean);
    }
    const diffRes = runGit(['diff', '--name-only', `HEAD..${remoteRef}`], { cwd });
    if (diffRes.ok && diffRes.stdout) {
      pendingFiles = diffRes.stdout.split('\n').filter(Boolean);
    }
  }

  const impact = classifyChangedFiles(pendingFiles);

  return {
    ...local,
    ok: true,
    remote,
    remoteRef,
    remoteSha: remoteShaRes.ok ? remoteShaRes.stdout : '',
    ahead,
    behind,
    hasUpdate: behind > 0,
    pendingCommits,
    impact,
  };
}

export function performUpdate(opts = {}) {
  const cwd = opts.cwd || REPO_ROOT;
  const dryRun = Boolean(opts.dryRun);
  const check = checkUpdate({ cwd, remote: opts.remote, timeout: opts.timeout });
  if (!check.ok) return { ...check, updated: false, dryRun };

  if (check.dirty) {
    return {
      ...check,
      ok: false,
      updated: false,
      dryRun,
      error: `检测到本地仓库有 ${check.dirtyFiles.length} 处未提交改动，已中止更新以避免覆盖你的修改。请先提交或暂存（git stash）后再运行 harness-studio update。`,
    };
  }

  if (!check.hasUpdate) {
    return {
      ...check,
      ok: true,
      updated: false,
      dryRun,
      message: `当前已是最新版本（v${check.version} @ ${check.localSha}）。`,
    };
  }

  if (dryRun) {
    return {
      ...check,
      ok: true,
      updated: false,
      dryRun: true,
      message: `[DRY-RUN] 检测到 ${check.behind} 个新提交（${check.localSha} -> ${check.remoteSha}），未修改本地文件。`,
    };
  }

  const beforeSha = check.localSha;
  const pullRes = runGit(['pull', '--ff-only', check.remote, check.branch], { cwd, timeout: opts.timeout ?? 25000 });
  if (!pullRes.ok) {
    return {
      ...check,
      ok: false,
      updated: false,
      dryRun: false,
      error: `自动快进更新失败（可能存在分支分叉）：${pullRes.stderr || 'git pull --ff-only 失败'}`,
    };
  }

  const afterLocal = getLocalVersionInfo({ cwd });
  const diffRes = runGit(['diff', '--name-only', `${beforeSha}..HEAD`], { cwd });
  const changedFiles = diffRes.ok && diffRes.stdout ? diffRes.stdout.split('\n').filter(Boolean) : [];
  const impact = classifyChangedFiles(changedFiles);

  return {
    ...check,
    ok: true,
    updated: true,
    dryRun: false,
    beforeSha,
    localSha: afterLocal.localSha,
    version: afterLocal.version,
    changedFiles,
    impact,
    message: `更新完成：${beforeSha} -> ${afterLocal.localSha}（共拉取 ${check.behind} 个提交，当前版本 v${afterLocal.version}）。`,
  };
}
