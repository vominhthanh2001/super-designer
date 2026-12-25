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

if [[ "${1:-}" == "--verify" ]]; then
  python3 "$HOME/.gemini/config/skills/super-designer/scripts/audit_ui.py" --self-test
fi
