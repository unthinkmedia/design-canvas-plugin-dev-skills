#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────────────────────
# Test Reminder — postToolUse Hook (non-blocking)
# ───────────────────────────────────────────────────────────────────────────────
# After src/ui/**/*.{ts,tsx} files are created or edited, outputs a reminder
# to stderr suggesting local testing. Does NOT block — just nudges.
#
# Exit codes:
#   0 = always (non-blocking)
# ───────────────────────────────────────────────────────────────────────────────

set -uo pipefail

# ── Determine the target file path ───────────────────────────────────────────

TARGET_FILE=""

if [[ -n "${TOOL_INPUT_FILE_PATH:-}" ]] && [[ -f "$TOOL_INPUT_FILE_PATH" ]]; then
  TARGET_FILE=$(cat "$TOOL_INPUT_FILE_PATH" | grep -o '"filePath"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed 's/.*"filePath"[[:space:]]*:[[:space:]]*"//;s/"$//')
fi

if [[ -z "$TARGET_FILE" ]]; then
  INPUT=$(cat 2>/dev/null || true)
  if [[ -n "$INPUT" ]]; then
    TARGET_FILE=$(echo "$INPUT" | node -e "
      const d = JSON.parse(require('fs').readFileSync(0,'utf8'));
      const args = typeof d.toolArgs === 'string' ? JSON.parse(d.toolArgs) : (d.toolArgs || d.tool_input || {});
      console.log(args.filePath || args.path || '');
    " 2>/dev/null || true)
  fi
fi

# ── Only remind for src/ui/ files ────────────────────────────────────────────

if [[ -z "$TARGET_FILE" ]]; then
  exit 0
fi

REPO_ROOT=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
REL_PATH="${TARGET_FILE#$REPO_ROOT/}"

if [[ "$REL_PATH" != src/ui/* ]]; then
  exit 0
fi

# ── Output reminder (non-blocking) ──────────────────────────────────────────

echo "💡 UI file updated: ${REL_PATH}. Remember to prompt user to test with 'npm run dev:ui' when build is complete." >&2

# Always exit 0 — this is a nudge, not a gate
exit 0
