#!/bin/bash
# 安装 Mind Pack（思维行囊）：独立可挂载悬浮行囊，同步 Antigravity 与 Codex。
set -euo pipefail
REPO="$(cd "$(dirname "$0")" && pwd)"
DATA="$HOME/.mind-pack"

command -v python3 >/dev/null || { echo "需要 python3（3.10 以上）"; exit 1; }
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' || { echo "python3 版本要 3.10 以上"; exit 1; }

mkdir -p "$DATA" && chmod 700 "$DATA"
python3 "$REPO/core/mind_pack.py" init-config

mkdir -p "$HOME/.local/bin"
cat > "$HOME/.local/bin/mind-pack" <<WRAP
#!/bin/bash
exec python3 "$REPO/core/mind_pack.py" "\$@"
WRAP
chmod +x "$HOME/.local/bin/mind-pack"

if [ -d "$HOME/.gemini" ]; then
  mkdir -p "$HOME/.gemini/config/plugins"
  ln -sfn "$REPO/plugin" "$HOME/.gemini/config/plugins/mind-pack"
  echo "Antigravity 独立插件已挂到 ~/.gemini/config/plugins/mind-pack（不占左侧栏，以按钮挂载到各插件中）"
fi

if [ -d "$HOME/.codex" ]; then
  mkdir -p "$HOME/.codex/skills"
  ln -sfn "$REPO/plugin/skills/mind-pack" "$HOME/.codex/skills/mind-pack"
  echo "Codex 同步 Skill 已挂到 ~/.codex/skills/mind-pack"
fi

echo
echo "安装完成。接下来运行：mind-pack install-launchd && mind-pack status"
