#!/usr/bin/env bash
# Harness Studio — 一键引导安装脚本
# 用法:
#   ./install.sh                  # 标准安装（先做环境体检，再挂载统一插件）
#   ./install.sh --dry-run        # 仅预演与环境体检，不写入本机目录
#   ./install.sh --workspace DIR  # 指定你的 Harness 角色工作区目录
set -euo pipefail

REPO="$(cd "$(dirname "$0")" && pwd)"
DRY_RUN=0
WORKSPACE_ARG=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dry-run) DRY_RUN=1; shift ;;
    --workspace) WORKSPACE_ARG="${2:-}"; shift 2 ;;
    -h|--help)
      echo "用法: ./install.sh [--dry-run] [--workspace <工作区路径>]"
      exit 0
      ;;
    *)
      echo "未知参数: $1"
      exit 1
      ;;
  esac
done

echo "=================================================="
echo "  Harness Studio · 开源角色工程化工作台安装引导"
echo "=================================================="
echo

# 1. Check Node >= 22
if ! command -v node >/dev/null 2>&1; then
  echo "[FAIL] 未检测到 Node.js。请先安装 Node.js >= 22（如 brew install node@22）。"
  exit 1
fi
NODE_MAJOR="$(node -p 'parseInt(process.versions.node.split(".")[0], 10)' 2>/dev/null || echo 0)"
if [[ "$NODE_MAJOR" -lt 22 ]]; then
  echo "[FAIL] 当前 Node.js 为 $(node -v)，Harness Studio 需要 Node.js >= 22。"
  exit 1
fi

# 2. Run built-in Environment Doctor
echo "[1/4] 正在检测你的本地 Antigravity 环境与适配度..."
node "$REPO/tools/cli.mjs" doctor || true

if [[ "$DRY_RUN" -eq 1 ]]; then
  echo "[DRY-RUN] 预演模式结束，未修改本机任何文件。"
  exit 0
fi

# 3. Install unified CLI wrapper
echo "[2/4] 安装 harness-studio 命令行工具..."
mkdir -p "$HOME/.local/bin"
cat > "$HOME/.local/bin/harness-studio" <<WRAP
#!/usr/bin/env bash
exec node "$REPO/tools/cli.mjs" "\$@"
WRAP
chmod +x "$HOME/.local/bin/harness-studio"
echo "  -> 已安装 ~/.local/bin/harness-studio"

# 4. Initialize config & starter workspace (non-destructive)
echo "[3/4] 初始化配置与 Harness 角色工程基座..."
if [[ -n "$WORKSPACE_ARG" ]]; then
  node "$REPO/tools/cli.mjs" init-workspace --dir "$WORKSPACE_ARG"
else
  node "$REPO/tools/cli.mjs" init-workspace
fi

# 5. Mount unified Antigravity plugin
echo "[4/4] 挂载统一 Antigravity 插件..."
PLUGINS_DIR="$HOME/.gemini/config/plugins"
if [[ -d "$HOME/.gemini" ]]; then
  mkdir -p "$PLUGINS_DIR"
  TARGET="$PLUGINS_DIR/harness-studio"
  if [[ -e "$TARGET" && ! -L "$TARGET" ]]; then
    echo "  [WARN] $TARGET 已存在且不是软链，已跳过挂载以保护原目录。"
  else
    ln -sfn "$REPO/plugin" "$TARGET"
    echo "  -> 已挂载到 $TARGET"
  fi
else
  echo "  [WARN] 未发现 ~/.gemini 目录，请先打开一次 Antigravity 桌面端后再重新运行 ./install.sh"
fi

echo
echo "安装完成！接下来只需 3 步："
echo "  1. 重启或刷新 Antigravity 客户端（首次启动会自动弹出 Harness Studio 引导中心）"
echo "  2. 在「选装卡片」中按需勾选 7 个模块并点击「应用勾选并热生效」"
echo "  3. 在任意对话中输入 @@角色管理 / @@任务管理 / @@系统中控 体验角色化工作流"
echo
echo "遇到环境适配问题？运行以下命令一键生成脱敏诊断报告并提交 Issue："
echo "  harness-studio diagnostic"
echo "  https://github.com/yiliqi78/harness-studio/issues/new/choose"
