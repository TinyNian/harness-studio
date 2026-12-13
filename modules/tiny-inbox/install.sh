#!/bin/bash
# 把这个仓库接到本机：生成配置、放好示例文件、挂上 Antigravity 插件、装一个 tiny-inbox 命令。
# 不启动后台、不改任何已有的配置文件，可以重复运行。
set -euo pipefail
REPO="$(cd "$(dirname "$0")" && pwd)"
DATA="$HOME/.agent-inbox"

command -v python3 >/dev/null || { echo "需要 python3（3.10 以上），可用 brew install python@3.12 安装"; exit 1; }
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' || { echo "python3 版本要 3.10 以上（当前 $(python3 --version 2>&1)），建议 brew install python@3.12"; exit 1; }

mkdir -p "$DATA" && chmod 700 "$DATA"
[ -f "$DATA/config.json" ] || python3 "$REPO/core/agent_inbox.py" init-config
[ -f "$DATA/rules.json" ] || cp "$REPO/config/rules.example.json" "$DATA/rules.json"
[ -f "$DATA/persona.md" ] || cp "$REPO/config/persona.example.md" "$DATA/persona.md"

mkdir -p "$HOME/.local/bin"
cat > "$HOME/.local/bin/tiny-inbox" <<WRAP
#!/bin/bash
exec python3 "$REPO/core/agent_inbox.py" "\$@"
WRAP
chmod +x "$HOME/.local/bin/tiny-inbox"

PLUGINS="$HOME/.gemini/config/plugins"
if [ -d "$HOME/.gemini" ]; then
  mkdir -p "$PLUGINS"
  if [ -e "$PLUGINS/tiny-inbox" ] && [ ! -L "$PLUGINS/tiny-inbox" ]; then
    echo "插件目录 $PLUGINS/tiny-inbox 已经存在且不是软链，没有动它"
  else
    ln -sfn "$REPO/plugin" "$PLUGINS/tiny-inbox"
    echo "Antigravity 插件已挂到 $PLUGINS/tiny-inbox，重启 Antigravity 后生效"
  fi
else
  echo "没找到 ~/.gemini，跳过 Antigravity 插件（独立网页端不受影响）"
fi

echo
echo "环境自检："
if command -v node >/dev/null; then
  NODE_MAJOR="$(node -p 'parseInt(process.versions.node.split(".")[0], 10)' 2>/dev/null || echo 0)"
  if [ "$NODE_MAJOR" -ge 22 ]; then
    echo "  [通过] Node.js $(node -v)"
  else
    echo "  [提示] Node.js 当前为 $(node -v)，Antigravity 侧边栏插件需要 Node 22 以上（独立网页端不受影响）"
  fi
else
  echo "  [提示] 未找到 node，Antigravity 侧边栏插件需要 Node 22 以上（独立网页端不受影响）"
fi

if command -v lark-cli >/dev/null; then
  echo "  [通过] 已找到 lark-cli（运行 tiny-inbox discover 可列出自己的飞书 ID 与群列表）"
else
  echo "  [提示] 未找到 lark-cli（不用飞书时无影响，邮箱与订阅条目流照常可用）"
fi

if command -v agy >/dev/null; then
  echo "  [通过] 已找到 agy（可启用助手自动值守）"
else
  echo "  [提示] 未找到 agy（收件箱界面与邮箱照常可用，自动值守需先装 Antigravity CLI）"
fi

case ":$PATH:" in
  *":$HOME/.local/bin:"*) ;;
  *)
    echo "  [提示] ~/.local/bin 不在当前 PATH 里，建议执行："
    echo "         echo 'export PATH=\"\$HOME/.local/bin:\$PATH\"' >> ~/.zshrc && source ~/.zshrc"
    ;;
esac

echo
echo "装好了。接下来："
echo "  1. 先看演示：python3 $REPO/tools/sandbox.py"
echo "  2. 配身份与通道：见 SETUP.md（飞书用户可先跑 tiny-inbox discover 查 ID）"
echo "  3. tiny-inbox install-launchd   启动后台"
echo "  4. tiny-inbox status            核对状态"
echo "  5. tiny-inbox open-ui           打开独立网页端"
