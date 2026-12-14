#!/usr/bin/env node
// Harness Studio Unified CLI (Node >= 22, zero dependencies)
import fs from 'node:fs';
import path from 'node:path';
import {
  initStarterWorkspace,
  loadCatalog,
  loadConfig,
  saveConfig,
  resolveConfigPath,
} from '../plugin/src/config.mjs';
import {
  exportFeedbackFile,
  formatDiagnosticMarkdown,
  runDoctor,
} from '../plugin/src/doctor.mjs';
import { checkUpdate, performUpdate } from '../plugin/src/updater.mjs';

const args = process.argv.slice(2);
const cmd = args[0] || 'help';

function flagValue(name) {
  const idx = args.indexOf(name);
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1];
  return '';
}

function hasFlag(name) {
  return args.includes(name);
}

async function main() {
  if (cmd === 'doctor') {
    const report = await runDoctor();
    if (hasFlag('--json')) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    console.log(`\nHarness Studio 本地环境体检 · 适配度 ${report.score}/100（${report.gradeLabel}）\n`);
    for (const c of report.checks) {
      const icon = c.status === 'pass' ? '[OK]' : c.status === 'warn' ? '[WARN]' : '[FAIL]';
      console.log(`  ${icon} ${c.title}: ${c.detail}`);
      if (c.fix) console.log(`       -> ${c.fix}`);
    }
    console.log('');
    return;
  }

  if (cmd === 'diagnostic') {
    const report = await runDoctor();
    if (hasFlag('--json')) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(formatDiagnosticMarkdown(report));
    }
    return;
  }

  if (cmd === 'feedback') {
    const report = await runDoctor();
    const res = exportFeedbackFile(report, {
      category: flagValue('--type') || '体验建议',
      summary: flagValue('--title') || '',
      detail: flagValue('--detail') || '',
      outPath: flagValue('--out') || '',
    });
    if (hasFlag('--json')) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`\n已生成脱敏反馈包（无需 GitHub 账号）：${res.displayPath}`);
      console.log('可直接将该文件拖进飞书/微信群发给维护者，或复制内容提交 Issue。\n');
    }
    return;
  }

  if (cmd === 'update') {
    const checkOnly = hasFlag('--check');
    const dryRun = hasFlag('--dry-run');
    const res = checkOnly ? checkUpdate() : performUpdate({ dryRun });
    if (hasFlag('--json')) {
      console.log(JSON.stringify(res, null, 2));
      if (!res.ok) process.exit(1);
      return;
    }
    if (!res.ok) {
      console.error(`\n[更新未执行] ${res.error}\n`);
      process.exit(1);
    }
    if (checkOnly) {
      if (!res.hasUpdate) {
        console.log(`\nHarness Studio 已是最新版本（v${res.version} @ ${res.localSha}）。\n`);
      } else {
        console.log(`\n发现新版本：当前 ${res.localSha} -> 远端 ${res.remoteSha}（落后 ${res.behind} 个提交）`);
        if (res.pendingCommits?.length) {
          console.log('\n待更新内容：');
          for (const line of res.pendingCommits.slice(0, 10)) console.log(`  - ${line}`);
        }
        console.log(`\n生效预判：${res.impact?.reloadHint || ''}`);
        console.log('运行 harness-studio update 即可一键安全升级。\n');
      }
      return;
    }
    console.log(`\n${res.message}`);
    if (res.pendingCommits?.length) {
      console.log('\n包含提交：');
      for (const line of res.pendingCommits.slice(0, 10)) console.log(`  - ${line}`);
    }
    if (res.impact?.reloadHint) {
      console.log(`\n生效提示：${res.impact.reloadHint}`);
    }
    console.log('');
    return;
  }

  if (cmd === 'status') {
    const catalog = loadCatalog();
    const cfg = loadConfig();
    const report = await runDoctor();
    console.log(`\nHarness Studio v${catalog.version}`);
    console.log(`配置文件: ${resolveConfigPath()}`);
    console.log(`工作区:   ${cfg.workspaceDir}`);
    console.log(`用户称呼: ${cfg.userName} · 助手称呼: ${cfg.assistantName}`);
    console.log(`适配评分: ${report.score}/100 (${report.gradeLabel})\n`);
    console.log('模块状态:');
    for (const mod of catalog.modules) {
      const on = Boolean(cfg.enabledModules[mod.id]);
      const pInfo = report.portStatus[mod.id];
      const portStr = mod.port ? `:${mod.port} (${pInfo?.listening ? '在线' : '未监听'})` : '(纯前端联动)';
      const conflict = report.conflicts.find((c) => c.moduleId === mod.id);
      const conflictStr = conflict ? ' [检测到独立旧插件]' : '';
      console.log(`  [${on ? 'ON ' : 'OFF'}] ${mod.id.padEnd(18)} ${mod.name.padEnd(6)} ${portStr}${conflictStr}`);
    }
    console.log('');
    return;
  }

  if (cmd === 'enable' || cmd === 'disable') {
    const target = args[1];
    const catalog = loadCatalog();
    const valid = catalog.modules.map((m) => m.id);
    if (!target || !valid.includes(target)) {
      console.error(`请指定有效模块 ID：${valid.join(', ')}`);
      process.exit(1);
    }
    const enabled = cmd === 'enable';
    const next = saveConfig({ enabledModules: { [target]: enabled }, onboardingCompleted: true });
    console.log(`已${enabled ? '启用' : '停用'}模块 ${target}（配置已写入 ${resolveConfigPath()}）`);
    if (hasFlag('--json')) console.log(JSON.stringify(next, null, 2));
    return;
  }

  if (cmd === 'init-workspace') {
    const dir = flagValue('--dir') || loadConfig().workspaceDir;
    const res = initStarterWorkspace(dir);
    console.log(`工作区基座已就绪：${res.workspaceDir}（新建 ${res.createdCount} 个模板文件）`);
    return;
  }

  if (cmd === 'config') {
    const cfg = loadConfig();
    const updates = {};
    const ws = flagValue('--workspace');
    const user = flagValue('--user-name');
    const asst = flagValue('--assistant-name');
    if (ws) updates.workspaceDir = ws;
    if (user) updates.userName = user;
    if (asst) updates.assistantName = asst;
    if (Object.keys(updates).length > 0) {
      const next = saveConfig(updates);
      console.log(JSON.stringify(next, null, 2));
    } else {
      console.log(JSON.stringify(cfg, null, 2));
    }
    return;
  }

  console.log(`Harness Studio CLI

用法:
  harness-studio doctor [--json]               检测本地 Antigravity 环境与适配度
  harness-studio status                        查看当前配置与 7 个模块状态
  harness-studio update [--check] [--dry-run]  检查或一键更新 Harness Studio 到最新版
  harness-studio enable <module-id>            启用指定模块
  harness-studio disable <module-id>           停用指定模块
  harness-studio init-workspace [--dir PATH]   初始化 Harness 角色工程工作区基座
  harness-studio diagnostic [--json]           生成脱敏诊断包（用于提 GitHub Issue）
  harness-studio feedback [--title T] [--out]  导出脱敏反馈文件（免 GitHub 账号发群用）
  harness-studio config [--workspace PATH] [--user-name NAME] [--assistant-name NAME]
`);
}

main().catch((err) => {
  console.error('[harness-studio] error:', err?.message || err);
  process.exit(1);
});
