#!/usr/bin/env bash
# Harness Studio — 安全卸载脚本（保留你的工作区与本地数据库）
set -euo pipefail

PLUGINS_LINK="$HOME/.gemini/config/plugins/harness-studio"
CLI_BIN="$HOME/.local/bin/harness-studio"

if [[ -L "$PLUGINS_LINK" ]]; then
  rm -f "$PLUGINS_LINK"
  echo "已移除插件软链: $PLUGINS_LINK"
else
  echo "未发现插件软链: $PLUGINS_LINK（跳过）"
fi

if [[ -f "$CLI_BIN" ]]; then
  rm -f "$CLI_BIN"
  echo "已移除 CLI 命令: $CLI_BIN"
fi

echo
echo "卸载完成。你的工作区与本地数据目录（~/.harness-studio/ 等）均已完整保留。"
echo "请重启 Antigravity 使侧栏变化生效。"
