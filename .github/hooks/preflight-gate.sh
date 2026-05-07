#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────────────────────
# Preflight Gate — preToolUse Hook
# ───────────────────────────────────────────────────────────────────────────────
# Blocks file creation/editing in src/ if the scaffold preflight check fails.
# This ensures the agent backfills missing scaffold files before writing UI code.
#
# Works with:
#   - VS Code Copilot hooks (.github/hooks/)
#   - GitHub cloud agent hooks
#
# Input: $TOOL_INPUT_FILE_PATH (VS Code) or stdin JSON (GitHub cloud agent)
# ───────────────────────────────────────────────────────────────────────────────

set -uo pipefail

# ── Determine the target file path ───────────────────────────────────────────

TARGET_FILE=""

# VS Code Copilot passes tool input as a temp file via env var
if [[ -n "${TOOL_INPUT_FILE_PATH:-}" ]] && [[ -f "$TOOL_INPUT_FILE_PATH" ]]; then
  TARGET_FILE=$(cat "$TOOL_INPUT_FILE_PATH" | grep -o '"filePath"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed 's/.*"filePath"[[:space:]]*:[[:space:]]*"//;s/"$//')
fi

# GitHub cloud agent passes JSON on stdin
if [[ -z "$TARGET_FILE" ]]; then
  INPUT=$(cat 2>/dev/null || true)
  if [[ -n "$INPUT" ]]; then
    # toolArgs is a JSON string that needs double-parsing
    TARGET_FILE=$(echo "$INPUT" | node -e "
      const d = JSON.parse(require('fs').readFileSync(0,'utf8'));
      const args = typeof d.toolArgs === 'string' ? JSON.parse(d.toolArgs) : (d.toolArgs || d.tool_input || {});
      console.log(args.filePath || args.path || '');
    " 2>/dev/null || true)
  fi
fi

# ── Only gate files in src/ ──────────────────────────────────────────────────

# If we can't determine the file, or it's not in src/, allow it through
if [[ -z "$TARGET_FILE" ]]; then
  exit 0
fi

# Normalize to relative path
REPO_ROOT=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
REL_PATH="${TARGET_FILE#$REPO_ROOT/}"

# Only gate src/ directory edits
if [[ "$REL_PATH" != src/* ]]; then
  exit 0
fi

# ── Run preflight check ─────────────────────────────────────────────────────

PREFLIGHT_SCRIPT="$REPO_ROOT/.github/skills/create-dc-plugin/references/preflight.cjs"

if [[ ! -f "$PREFLIGHT_SCRIPT" ]]; then
  # No preflight script available — allow through
  exit 0
fi

# Run preflight in report mode (no --fix, just check)
PREFLIGHT_OUTPUT=$(node "$PREFLIGHT_SCRIPT" 2>&1)
PREFLIGHT_EXIT=$?

if [[ $PREFLIGHT_EXIT -eq 0 ]]; then
  # Scaffold is complete — allow the edit
  exit 0
fi

# ── Block the tool call ──────────────────────────────────────────────────────

# Message for the agent/user
MSG="⚠️  Preflight check failed — scaffold is incomplete. Run 'node .github/skills/create-dc-plugin/references/preflight.cjs --fix' before editing src/ files."

# Stderr message (shown in VS Code hook output channel)
echo "$MSG" >&2
echo "" >&2
echo "$PREFLIGHT_OUTPUT" >&2

# Stdout: permissionDecision JSON (blocks GitHub cloud agent)
echo "{\"permissionDecision\": \"deny\", \"reason\": \"$MSG\"}"

# Exit 2 = block (VS Code Copilot + Claude Code convention)
exit 2
