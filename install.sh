#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE="$SCRIPT_DIR/skill/super-designer"

if [[ ! -f "$SOURCE/SKILL.md" ]]; then
  echo "Canonical skill not found at $SOURCE" >&2
  exit 1
fi

TARGETS=(
  "Claude Code|$HOME/.claude/skills/super-designer"
  "OpenAI Codex|$HOME/.codex/skills/super-designer"
  "Universal (.agents)|$HOME/.agents/skills/super-designer"
  "Gemini/Antigravity|$HOME/.gemini/config/skills/super-designer"
)

for entry in "${TARGETS[@]}"; do
  agent="${entry%%|*}"
  dest="${entry##*|}"
  mkdir -p "$dest"
  cp -R "$SOURCE/." "$dest/"
  echo "[OK] Installed Super-Designer -> $agent: $dest"
done

# Install `sd` CLI shim into $HOME/.local/bin
BIN_DIR="$HOME/.local/bin"
mkdir -p "$BIN_DIR"
SD_SCRIPT="$HOME/.agents/skills/super-designer/scripts/sd.py"
cat > "$BIN_DIR/sd" <<EOF
#!/usr/bin/env bash
exec python3 "$SD_SCRIPT" "\$@"
EOF
chmod +x "$BIN_DIR/sd"
echo "[OK] Installed CLI command 'sd' -> $BIN_DIR/sd"

if [[ "${1:-}" == "--verify" ]]; then
  SCRIPTS_DIR="$HOME/.agents/skills/super-designer/scripts"
  python3 "$SCRIPTS_DIR/audit_ui.py" --self-test
  python3 "$SCRIPTS_DIR/benchmark_ui.py" --self-test
  python3 "$SCRIPTS_DIR/sd.py" --self-test
fi
