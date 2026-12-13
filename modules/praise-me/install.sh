#!/bin/bash
# 安装 Praise Me（我厉害吧）：独立可挂载插件成果夸夸时间线。
set -euo pipefail
REPO="$(cd "$(dirname "$0")" && pwd)"
DATA="$HOME/.praise-me"

command -v python3 >/dev/null || { echo "需要 python3（3.10 以上）"; exit 1; }
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' || { echo "python3 版本要 3.10 以上"; exit 1; }

mkdir -p "$DATA" && chmod 700 "$DATA"
python3 "$REPO/core/praise_me.py" init-config

mkdir -p "$HOME/.local/bin"
cat > "$HOME/.local/bin/praise-me" <<WRAP
#!/bin/bash
exec python3 "$REPO/core/praise_me.py" "\$@"
WRAP
chmod +x "$HOME/.local/bin/praise-me"

if [ -d "$HOME/.gemini" ]; then
  mkdir -p "$HOME/.gemini/config/plugins"
  ln -sfn "$REPO/plugin" "$HOME/.gemini/config/plugins/praise-me"
  echo "Antigravity 独立插件已挂到 ~/.gemini/config/plugins/praise-me（不占左侧栏，以小团子按钮挂载到各插件中）"
fi

echo
echo "安装完成。接下来运行：praise-me install-launchd && praise-me status"
