#!/usr/bin/env node
/**
 * Harness Studio for DeepSeek Harness — 零依赖确定性客户端打包脚本
 * 将 shared/design + shared/themes + shared/runtime + dsh-plugin/client/src/*
 * + dsh-plugin/client/themes/* + dsh-plugin/client/modules/* 打包成单个干净的
 * `dsh-plugin/client/client.js`（符合 DSH window.__ModuleLoader__.load 规范）。
 *
 * 用法：
 *   node dsh-plugin/scripts/build-client.mjs          # 生成 dsh-plugin/client/client.js
 *   node dsh-plugin/scripts/build-client.mjs --check  # 校验产物是否与源码一致
 *   node dsh-plugin/scripts/build-client.mjs --strict # 要求 7 个模块适配器全部就位
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(PLUGIN_ROOT, '..');
const CLIENT_DIR = path.join(PLUGIN_ROOT, 'client');
const SRC_DIR = path.join(CLIENT_DIR, 'src');
const THEMES_DIR = path.join(CLIENT_DIR, 'themes');
const MODULES_DIR = path.join(CLIENT_DIR, 'modules');
const OUT_FILE = path.join(CLIENT_DIR, 'client.js');

const DESIGN_CSS_FILES = [
  'shared/design/tokens.css',
  'shared/design/layout.css',
  'shared/design/base.css',
  'shared/design/patterns.css',
];

const THEME_CSS_FILES = [
  'shared/themes/suite/tokens.css',
  'shared/themes/archive/tokens.css',
  'shared/themes/mochi/tokens.css',
];

const SHARED_JS_FILES = [
  'shared/design/icons.js',
  'shared/design/knot.js',
  'shared/design/lively.js',
  'shared/design/ui-kit.js',
  'shared/themes/registry.js',
  'shared/runtime/layout-manager.js',
  'shared/runtime/theme-bus.js',
];

const CORE_SRC_FILES = [
  'bridge.js',
  'popover-manager.js',
  'sidebar-rail.js',
  'studio-settings.js',
  'entry.js',
];

const MODULE_ORDER = [
  'harness-theme.js',
  'mind-pack.js',
  'praise-me.js',
  'role-manager.js',
  'daily-session-hub.js',
  'system-control.js',
  'tiny-inbox.js',
];

function readUtf8(absPath) {
  return fs.readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
}

function listDirSorted(dirPath, ext) {
  if (!fs.existsSync(dirPath)) return [];
  return fs.readdirSync(dirPath)
    .filter((name) => name.endsWith(ext) && !name.startsWith('.'))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

function wrapSection(label, code) {
  return [
    `/* ===== [SECTION] ${label} ===== */`,
    `;(function () {`,
    code.trimEnd(),
    `})();`,
  ].join('\n');
}

export function buildClientBundle({ strict = false } = {}) {
  const designCssParts = [];
  for (const rel of DESIGN_CSS_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`缺少共享设计样式文件: ${rel}`);
    }
    designCssParts.push(`/* ${rel} */\n${readUtf8(abs)}`);
  }

  const themeCssParts = [];
  for (const rel of THEME_CSS_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`缺少共享主题样式文件: ${rel}`);
    }
    themeCssParts.push(`/* ${rel} */\n${readUtf8(abs)}`);
  }

  const sharedCssPayload = {
    designCss: designCssParts.join('\n\n'),
    themeCss: themeCssParts.join('\n\n'),
  };

  // 收集 dsh-plugin/client/themes/*.css 供 harness-theme.js 同步读取
  const bundledThemeCssMap = {};
  for (const cssName of listDirSorted(THEMES_DIR, '.css')) {
    bundledThemeCssMap[cssName] = readUtf8(path.join(THEMES_DIR, cssName));
  }

  const sections = [];

  // 1. 注入共享 CSS 与内联主题 CSS 常量
  sections.push([
    '/* ===== [DATA] shared-css & bundled-theme-css ===== */',
    `window.__DSH_HARNESS_STUDIO_SHARED_CSS__ = ${JSON.stringify(sharedCssPayload)};`,
    `window.__DSH_HARNESS_STUDIO_BUNDLED_THEMES__ = ${JSON.stringify(bundledThemeCssMap)};`,
  ].join('\n'));

  // 2. 注入共享运行时 JS（icons / knot / lively / ui-kit / registry / layout-manager / theme-bus）
  for (const rel of SHARED_JS_FILES) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`缺少共享运行时脚本: ${rel}`);
    }
    sections.push(wrapSection(rel, readUtf8(abs)));
  }

  // 3. 注入客户端壳层核心源码（bridge -> popover-manager -> sidebar-rail -> studio-settings -> entry）
  for (const name of CORE_SRC_FILES) {
    const abs = path.join(SRC_DIR, name);
    if (!fs.existsSync(abs)) {
      throw new Error(`缺少客户端核心文件: dsh-plugin/client/src/${name}`);
    }
    sections.push(wrapSection(`client/src/${name}`, readUtf8(abs)));
  }

  // 4. 注入 themes/*.js 辅助脚本（如归档/麻薯/套件引擎适配）
  const themeJsFiles = listDirSorted(THEMES_DIR, '.js');
  for (const name of themeJsFiles) {
    sections.push(wrapSection(`client/themes/${name}`, readUtf8(path.join(THEMES_DIR, name))));
  }

  // 5. 注入 7 个模块适配器（按确定性顺序；缺失时记录占位警告而不阻断早期联调）
  const presentModules = [];
  const missingModules = [];
  const extraModuleJs = listDirSorted(MODULES_DIR, '.js').filter((f) => !MODULE_ORDER.includes(f));
  const moduleList = [...MODULE_ORDER, ...extraModuleJs];

  for (const name of moduleList) {
    const abs = path.join(MODULES_DIR, name);
    if (fs.existsSync(abs)) {
      presentModules.push(name);
      sections.push(wrapSection(`client/modules/${name}`, readUtf8(abs)));
    } else {
      missingModules.push(name);
      sections.push(`/* [PENDING] client/modules/${name} 尚未就绪 */`);
    }
  }

  if (strict && missingModules.length > 0) {
    throw new Error(`严格模式下发现缺失模块适配器: ${missingModules.join(', ')}`);
  }

  const body = sections.join('\n\n');
  const hash = crypto.createHash('sha1').update(body).digest('hex').slice(0, 12);

  const output = [
    '/**',
    ' * dsh-harness-studio — DeepSeek Harness Client Bundle',
    ' * 由 dsh-plugin/scripts/build-client.mjs 自动生成，请勿手改！',
    ` * buildHash: ${hash}`,
    ` * modules(${presentModules.length}/${MODULE_ORDER.length}): ${presentModules.join(', ') || '(none)'}`,
    missingModules.length > 0 ? ` * pending: ${missingModules.join(', ')}` : ' * pending: (none)',
    ' */',
    'window.__ModuleLoader__.load({',
    "  id: 'dsh-harness-studio',",
    '  factory: function (require) {',
    "    'use strict';",
    '',
    body,
    '',
    '    if (typeof window.__DSH_HARNESS_STUDIO_CREATE_PLUGIN__ !== "function") {',
    '      throw new Error("dsh-harness-studio: entry factory 未初始化");',
    '    }',
    '    var plugin = window.__DSH_HARNESS_STUDIO_CREATE_PLUGIN__(require);',
    '    if (window.__DSH_HARNESS_STUDIO__) {',
    `      window.__DSH_HARNESS_STUDIO__.buildHash = ${JSON.stringify(hash)};`,
    '    }',
    '    return plugin;',
    '  },',
    '});',
    '',
  ].join('\n');

  return {
    output,
    hash,
    presentModules,
    missingModules,
    themeCssCount: Object.keys(bundledThemeCssMap).length,
    themeJsCount: themeJsFiles.length,
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  const checkMode = args.has('--check');
  const strictMode = args.has('--strict');

  const result = buildClientBundle({ strict: strictMode });

  if (checkMode) {
    if (!fs.existsSync(OUT_FILE)) {
      console.error(`[build-client] 产物不存在: ${OUT_FILE}`);
      process.exit(1);
    }
    const existing = readUtf8(OUT_FILE);
    if (existing !== result.output) {
      console.error('[build-client] dsh-plugin/client/client.js 已过期，请重新运行 node dsh-plugin/scripts/build-client.mjs');
      process.exit(1);
    }
    console.log(`[build-client] OK (hash=${result.hash}, modules=${result.presentModules.length}/${MODULE_ORDER.length})`);
    return;
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, result.output, 'utf8');
  const sizeKb = (Buffer.byteLength(result.output, 'utf8') / 1024).toFixed(1);
  console.log(
    `[build-client] 已生成 ${path.relative(REPO_ROOT, OUT_FILE)} (${sizeKb} KB, hash=${result.hash}, ` +
    `modules=${result.presentModules.length}/${MODULE_ORDER.length}, themes=${result.themeCssCount}css/${result.themeJsCount}js)`
  );
  if (result.missingModules.length > 0) {
    console.log(`[build-client] 尚待就绪的模块适配器: ${result.missingModules.join(', ')}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
