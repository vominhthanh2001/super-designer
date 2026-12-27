#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$SCRIPT_DIR/skill"

if [[ ! -f "$SKILL_ROOT/super-designer/SKILL.md" ]]; then
  echo "Canonical skill not found at $SKILL_ROOT/super-designer" >&2
  exit 1
fi

DEPRECATED=(super-designer-verify super-designer-bench super-designer-score super-designer-humanize)

AGENT_ROOTS=(
  "Claude Code|$HOME/.claude/skills"
  "OpenAI Codex|$HOME/.codex/skills"
  "Universal (.agents)|$HOME/.agents/skills"
  "Gemini/Antigravity|$HOME/.gemini/config/skills"
)

for entry in "${AGENT_ROOTS[@]}"; do
  agent="${entry%%|*}"
  root="${entry##*|}"
  for old in "${DEPRECATED[@]}"; do
    rm -rf "$root/$old"
  done
  count=0
  for skill_dir in "$SKILL_ROOT"/*/; do
    [[ -f "${skill_dir}SKILL.md" ]] || continue
    name="$(basename "$skill_dir")"
    dest="$root/$name"
    rm -rf "$dest"
    mkdir -p "$dest"
    cp -R "${skill_dir}." "$dest/"
    count=$((count + 1))
  done
  echo "[OK] Installed $count skills (super-designer + build/renew/critique/review/fix) -> $agent: $root"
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
echo "[NEXT] Once per computer: sd setup   (WebKit, the engine of Safari and iPhones)"

if [[ "${1:-}" == "--verify" ]]; then
  SCRIPTS_DIR="$HOME/.agents/skills/super-designer/scripts"
  python3 "$SCRIPTS_DIR/audit_ui.py" --self-test
  python3 "$SCRIPTS_DIR/benchmark_ui.py" --self-test
  python3 "$SCRIPTS_DIR/sd.py" --self-test
  python3 "$SCRIPTS_DIR/fingerprint.py" --self-test
  python3 "$SCRIPTS_DIR/evidence.py" --self-test
  if python3 -c "import playwright" 2>/dev/null; then
    python3 "$SCRIPTS_DIR/shots.py" --self-test
    python3 "$SCRIPTS_DIR/probe.py" --self-test
    python3 "$SCRIPTS_DIR/kit_test.py"
  else
    echo "[SKIP] shots.py, probe.py and kit_test.py need Playwright: pip install playwright"
  fi
fi
