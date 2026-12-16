#!/usr/bin/env bash
# dsh-harness-studio — DeepSeek Harness 稳定安装 / 卸载 / 状态检查脚本
# 用法:
#   ./install-dsh.sh                                 # 安装到 web profile（默认）
#   ./install-dsh.sh --profile desktop               # 安装到 desktop profile（自动检测旧插件冲突）
#   ./install-dsh.sh --profile web --dry-run         # 仅预演检查，不写入任何配置
#   ./install-dsh.sh --profile web --status          # 查看安装与冲突状态
#   ./install-dsh.sh --profile web --uninstall       # 从指定 profile 卸载
#   ./install-dsh.sh --profile harness-verify --init-from-web  # 基于默认 web 模板初始化隔离测试 profile 并安装
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
PKG_NAME="dsh-harness-studio"

PROFILE="web"
DRY_RUN=0
UNINSTALL=0
STATUS_ONLY=0
INIT_FROM_WEB=0
WORKSPACE_ARG=""
DSH_HOME="${DSH_HOME:-$HOME/.dsh}"

usage() {
  cat <<EOF
用法: ./install-dsh.sh [选项]

选项:
  --profile <name>      目标 DSH profile（默认: web；可选 desktop 或自定义隔离 profile）
  --dry-run             仅检查环境、冲突与计划动作，不修改任何文件
  --status              查看目标 profile 的安装状态与旧插件共存状态
  --uninstall           从目标 profile 卸载 $PKG_NAME
  --init-from-web       若自定义 profile 不存在，先基于官方 web 模板初始化（绝不覆盖 desktop/web）
  --workspace <dir>     可选：同时初始化 Harness 角色工作区基座
  -h, --help            显示此帮助信息
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --profile)
      PROFILE="${2:-}"
      if [[ -z "$PROFILE" ]]; then
        echo "[FAIL] --profile 需要提供名称。" >&2
        exit 1
      fi
      shift 2
      ;;
    --dry-run) DRY_RUN=1; shift ;;
    --uninstall) UNINSTALL=1; shift ;;
    --status) STATUS_ONLY=1; shift ;;
    --init-from-web) INIT_FROM_WEB=1; shift ;;
    --workspace)
      WORKSPACE_ARG="${2:-}"
      shift 2
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "[FAIL] 未知参数: $1" >&2
      usage
      exit 1
      ;;
  esac
done

# 1. 定位 dsh CLI（优先使用 DSH_BIN，其次使用 macOS App 内置最新版，最后回退到 PATH）
resolve_dsh_bin() {
  if [[ -n "${DSH_BIN:-}" && -x "$DSH_BIN" ]]; then
    echo "$DSH_BIN"
    return 0
  fi
  local app_cli="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"
  if [[ -x "$app_cli" ]]; then
    echo "$app_cli"
    return 0
  fi
  if command -v dsh >/dev/null 2>&1; then
    command -v dsh
    return 0
  fi
  return 1
}

DSH_CLI="$(resolve_dsh_bin || true)"
if [[ -z "$DSH_CLI" ]]; then
  echo "[FAIL] 未找到 dsh CLI。请先安装 DeepSeek Harness 或设置环境变量 DSH_BIN。" >&2
  exit 1
fi

DSH_VER="$("$DSH_CLI" --version 2>/dev/null || echo "unknown")"
PROFILE_DIR="$DSH_HOME/profiles/$PROFILE"

run_dsh_plugin() {
  env -u http_proxy -u https_proxy -u HTTP_PROXY -u HTTPS_PROXY -u ALL_PROXY -u all_proxy \
    "$DSH_CLI" plugin --profile "$PROFILE" "$@"
}

# 2. 检查指定 profile 内的已装插件与潜在冲突（只读扫描，绝不静默修改）
inspect_profile() {
  local pdir="$1"
  local pkg_json="$pdir/package.json"
  local patch_yml="$pdir/cordis.patch.yml"

  if [[ ! -d "$pdir" ]]; then
    echo "  profile 目录: ${pdir}（尚未初始化）"
    return 0
  fi

  echo "  profile 目录: $pdir"

  node - "$pkg_json" "$patch_yml" "$pdir" "$PKG_NAME" <<'NODE'
const fs = require('node:fs');
const path = require('node:path');

const [pkgPath, patchPath, pdir, pkgName] = process.argv.slice(2);
let pkg = null;
if (fs.existsSync(pkgPath)) {
  try {
    pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  } catch (e) {
    console.log(`  [WARN] 无法解析 ${pkgPath}: ${e.message}`);
  }
}

const deps = pkg?.dependencies || {};
const bundles = pkg?.dsh?.profile?.bundles || [];
const patchText = fs.existsSync(patchPath) ? fs.readFileSync(patchPath, 'utf8') : '';
const nmDir = path.join(pdir, 'node_modules');

const installed = Boolean(deps[pkgName] || bundles.includes(pkgName) || fs.existsSync(path.join(nmDir, pkgName)));
console.log(`  ${pkgName} 状态: ${installed ? '已安装' : '未安装'}${deps[pkgName] ? ` (${deps[pkgName]})` : ''}`);
if (bundles.includes(pkgName)) {
  console.log('  bundle 层栈: 已注册');
}

const legacyCandidates = [
  { id: 'dsh-session-hub', desc: '旧版独立任务总管（功能已被 Harness Studio 的 daily-session-hub + mind-pack + tiny-inbox 完整覆盖）' },
  { id: 'dsh-harness-os', desc: '旧版独立 Harness OS 皮肤（Harness Studio 内置主题框架已含档案/麻薯/套件三大家族并支持共存避让）' },
];

const foundLegacy = [];
for (const item of legacyCandidates) {
  const inDeps = Boolean(deps[item.id]);
  const inBundles = bundles.includes(item.id);
  const inPatch = patchText.includes(item.id);
  const inNm = fs.existsSync(path.join(nmDir, item.id));
  if (inDeps || inBundles || inPatch || inNm) {
    foundLegacy.push({ ...item, sources: [inDeps && 'package.json', inBundles && 'bundles', inPatch && 'cordis.patch.yml', inNm && 'node_modules'].filter(Boolean) });
  }
}

if (foundLegacy.length > 0) {
  console.log('  [NOTICE] 检测到已有同源旧插件（脚本不会自动删除它们，保持原配置不受破坏）：');
  for (const leg of foundLegacy) {
    console.log(`    - ${leg.id}（位置: ${leg.sources.join(', ')}）`);
    console.log(`      说明: ${leg.desc}`);
    console.log(`      若希望避免重复入口，可手动卸载: dsh plugin --profile ${path.basename(pdir)} remove ${leg.id}`);
  }
} else {
  console.log('  旧插件冲突检测: 未发现 dsh-session-hub / dsh-harness-os 冲突');
}
NODE
}

echo "=================================================="
echo "  Harness Studio · DeepSeek Harness 插件管理器"
echo "=================================================="
echo "  DSH CLI : $DSH_CLI ($DSH_VER)"
echo "  目标配置: --profile $PROFILE"
echo "  插件目录: $SCRIPT_DIR"
echo

# 状态检查模式
if [[ "$STATUS_ONLY" -eq 1 ]]; then
  inspect_profile "$PROFILE_DIR"
  exit 0
fi

# 卸载模式
if [[ "$UNINSTALL" -eq 1 ]]; then
  inspect_profile "$PROFILE_DIR"
  echo
  if [[ ! -d "$PROFILE_DIR" ]]; then
    echo "[WARN] profile 目录不存在: ${PROFILE_DIR}，无需卸载。"
    exit 0
  fi
  if [[ "$DRY_RUN" -eq 1 ]]; then
    echo "[DRY-RUN] 计划执行: dsh plugin --profile $PROFILE remove $PKG_NAME"
    exit 0
  fi
  echo "[1/1] 正在从 profile '$PROFILE' 卸载 $PKG_NAME..."
  run_dsh_plugin remove "$PKG_NAME"
  echo
  echo "卸载完成。请重启对应的 DSH $PROFILE 实例生效。"
  exit 0
fi

# 安装前基础环境检查（Node >= 22, Python >= 3.10）
NODE_OK=1
if ! command -v node >/dev/null 2>&1; then
  NODE_OK=0
  echo "[FAIL] 未检测到 Node.js（需要 >= 22）。"
else
  NODE_MAJOR="$(node -p 'parseInt(process.versions.node.split(".")[0], 10)' 2>/dev/null || echo 0)"
  if [[ "$NODE_MAJOR" -lt 22 ]]; then
    NODE_OK=0
    echo "[FAIL] 当前 Node.js 为 $(node -v)，Harness Studio 需要 >= 22。"
  else
    echo "  Node.js : $(node -v) [OK]"
  fi
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "  Python  : [WARN] 未检测到 python3（6 个业务模块后台引擎需要 Python >= 3.10）"
else
  PY_VER="$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")' 2>/dev/null || echo "0.0")"
  PY_MAJOR="${PY_VER%%.*}"
  PY_MINOR="${PY_VER#*.}"
  if [[ "${PY_MAJOR:-0}" -lt 3 || ( "${PY_MAJOR:-0}" -eq 3 && "${PY_MINOR:-0}" -lt 10 ) ]]; then
    echo "  Python  : [WARN] $(python3 --version 2>&1)（需要 >= 3.10）"
  else
    echo "  Python  : $(python3 --version 2>&1) [OK]"
  fi
fi

if [[ "$NODE_OK" -eq 0 ]]; then
  exit 1
fi

# 检查插件包产物完整
for required in "package.json" "cordis.patch.yml" "index.mjs" "client/client.js"; do
  if [[ ! -f "$SCRIPT_DIR/$required" ]]; then
    echo "[FAIL] 缺少插件必需文件: $SCRIPT_DIR/$required" >&2
    if [[ "$required" == "client/client.js" && -f "$SCRIPT_DIR/scripts/build-client.mjs" ]]; then
      echo "       请先运行: node \"$SCRIPT_DIR/scripts/build-client.mjs\"" >&2
    fi
    exit 1
  fi
done

echo
echo "[1/3] 扫描目标 profile 与旧插件冲突..."
inspect_profile "$PROFILE_DIR"

if [[ "$PROFILE" == "desktop" ]]; then
  echo
  echo "  [SAFE] 你正在操作 desktop profile：本脚本仅通过官方 \`dsh plugin --profile desktop add\` 注册 ${PKG_NAME}，绝不修改或删除你现有的其他插件与 cordis.patch.yml。"
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo
  echo "[DRY-RUN] 预演计划："
  if [[ "$INIT_FROM_WEB" -eq 1 && ! -d "$PROFILE_DIR" ]]; then
    echo "  - 初始化隔离 profile: \"$DSH_CLI\" --profile \"$PROFILE\" --from-default-profile web --dump-config"
  fi
  if [[ -n "$WORKSPACE_ARG" ]]; then
    echo "  - 初始化工作区: node \"$REPO_ROOT/tools/cli.mjs\" init-workspace --dir \"$WORKSPACE_ARG\""
  fi
  echo "  - 挂载插件包: dsh plugin --profile \"$PROFILE\" add \"link:$SCRIPT_DIR\""
  echo "[DRY-RUN] 预演结束，未修改本机任何文件。"
  exit 0
fi

# 如需初始化隔离测试 profile
if [[ "$INIT_FROM_WEB" -eq 1 && ! -d "$PROFILE_DIR" ]]; then
  if [[ "$PROFILE" == "desktop" || "$PROFILE" == "web" ]]; then
    echo "[FAIL] 出于安全考虑，--init-from-web 禁止覆盖内置 desktop / web profile。" >&2
    exit 1
  fi
  echo
  echo "[1.5/3] 基于默认 web 模板初始化隔离 profile '$PROFILE'..."
  "$DSH_CLI" --profile "$PROFILE" --from-default-profile web --dump-config >/dev/null
fi

# 可选初始化角色工作区
if [[ -n "$WORKSPACE_ARG" && -f "$REPO_ROOT/tools/cli.mjs" ]]; then
  echo
  echo "[2/3] 初始化 Harness 角色工作区基座 ($WORKSPACE_ARG)..."
  node "$REPO_ROOT/tools/cli.mjs" init-workspace --dir "$WORKSPACE_ARG"
else
  echo
  echo "[2/3] 跳过工作区重建（未传 --workspace；保留本机已有 ~/.harness-studio/config.json）"
fi

echo
echo "[3/3] 安装并挂载 $PKG_NAME 到 profile '$PROFILE'..."
run_dsh_plugin add "link:$SCRIPT_DIR"

echo
echo "=================================================="
echo "  安装完成！($PKG_NAME -> profile: $PROFILE)"
echo "=================================================="
if [[ "$PROFILE" == "desktop" ]]; then
  echo "  1. 完全退出并重新打开 DeepSeek Harness 桌面端（bundle 层栈在重启后生效）。"
  echo "  2. 打开后左侧栏会出现「角色管理 / 任务管理 / 系统中控 / 团队通讯」与 Harness Studio 入口，顶栏出现思维行囊与超级小熊挂件。"
else
  echo "  启动验证命令："
  echo "    \"$DSH_CLI\" --profile \"$PROFILE\" --no-open --port 0"
fi
echo "  状态检查：./install-dsh.sh --profile $PROFILE --status"
echo "  干净卸载：./install-dsh.sh --profile $PROFILE --uninstall"
