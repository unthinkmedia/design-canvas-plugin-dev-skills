#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────────────────────
# Plan Gate — preToolUse Hook
# ───────────────────────────────────────────────────────────────────────────────
# Blocks file creation/editing in src/ui/ unless a surface-composer plan has
# been confirmed (indicated by the existence of .dc-plan-confirmed).
#
# The surface-composer workflow requires:
#   1. Agent proposes a plan table
#   2. User confirms
#   3. Agent creates .dc-plan-confirmed (with plan summary)
#   4. Only THEN can src/ui/ files be created/edited
#
# Files outside src/ui/ (state, sources, output, merge, etc.) are not gated.
#
# Exit codes:
#   0 = plan confirmed (or file is not in src/ui/)
#   2 = no plan confirmed (blocks tool call)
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

# ── Only gate src/ui/ files ──────────────────────────────────────────────────

if [[ -z "$TARGET_FILE" ]]; then
  exit 0
fi

REPO_ROOT=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
REL_PATH="${TARGET_FILE#$REPO_ROOT/}"

# Only gate UI surface files
if [[ "$REL_PATH" != src/ui/* ]]; then
  exit 0
fi

# ── Check for plan confirmation ──────────────────────────────────────────────

PLAN_FILE="$REPO_ROOT/.dc-plan-confirmed"

if [[ -f "$PLAN_FILE" ]]; then
  # Plan exists — allow the edit
  exit 0
fi

# ── Block the tool call ──────────────────────────────────────────────────────

MSG="⚠️  Plan Gate: No surface-composer plan confirmed for this session.

The surface-composer skill requires a confirmed plan table before writing UI code.
Follow this workflow:
  1. Propose a plan table (patterns, placement, custom content)
  2. Get user confirmation
  3. Create .dc-plan-confirmed with the plan summary
  4. Then proceed with UI implementation

Create .dc-plan-confirmed by running:
  echo '<plan summary>' > .dc-plan-confirmed"

echo "$MSG" >&2

echo "{\"permissionDecision\": \"deny\", \"reason\": \"No surface-composer plan confirmed. Propose a plan table and get user confirmation before editing src/ui/ files.\"}"
exit 2
