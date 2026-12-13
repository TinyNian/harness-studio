#!/bin/bash
set -euo pipefail
REPO="$(cd "$(dirname "$0")" && pwd)"
DATA="$HOME/.system-control"

command -v python3 >/dev/null || { echo "需要 python3"; exit 1; }
mkdir -p "$DATA" && chmod 700 "$DATA"
chmod +x "$REPO/core/system_control.py"

mkdir -p "$HOME/.local/bin"
cat > "$HOME/.local/bin/system-control" <<WRAP
#!/bin/bash
exec python3 "$REPO/core/system_control.py" "\$@"
WRAP
chmod +x "$HOME/.local/bin/system-control"

PLUGINS="$HOME/.gemini/config/plugins"
mkdir -p "$PLUGINS"
ln -sfn "$REPO/plugin" "$PLUGINS/system-control"
echo "Antigravity 插件已软链到 $PLUGINS/system-control"

python3 "$REPO/core/system_control.py" install-launchd --port 18769
echo "系统中控安装并启动完成。"
