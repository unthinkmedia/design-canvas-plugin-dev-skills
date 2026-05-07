#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────────────────────
# Import Guard — postToolUse Hook
# ───────────────────────────────────────────────────────────────────────────────
# After a src/**/*.{ts,tsx} file is created or edited, checks for prohibited
# direct @fluentui/react-components imports (except the allowlist).
#
# Allowlist (no DC wrapper exists):
#   - Tree, TreeItem, TreeItemLayout
#   - makeStyles, mergeClasses, tokens
#
# Exit codes:
#   0 = no violations
#   2 = prohibited import found (blocks tool call)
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

# ── Only check src/**/*.{ts,tsx} files ───────────────────────────────────────

if [[ -z "$TARGET_FILE" ]]; then
  exit 0
fi

REPO_ROOT=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
REL_PATH="${TARGET_FILE#$REPO_ROOT/}"

if [[ "$REL_PATH" != src/*.ts && "$REL_PATH" != src/*.tsx ]]; then
  exit 0
fi

if [[ ! -f "$TARGET_FILE" ]]; then
  exit 0
fi

# ── Check for prohibited imports ─────────────────────────────────────────────

# Find lines importing from @fluentui/react-components
FLUENT_IMPORTS=$(grep -n "from ['\"]@fluentui/react-components['\"]" "$TARGET_FILE" 2>/dev/null || true)

if [[ -z "$FLUENT_IMPORTS" ]]; then
  exit 0
fi

# Check each import line — is it importing ONLY allowlisted items?
ALLOWLIST="Tree|TreeItem|TreeItemLayout|makeStyles|mergeClasses|tokens"
VIOLATIONS=""

while IFS= read -r line; do
  LINE_NUM=$(echo "$line" | cut -d: -f1)
  LINE_CONTENT=$(echo "$line" | cut -d: -f2-)

  # Extract imported identifiers
  IMPORTED=$(echo "$LINE_CONTENT" | sed 's/.*{//;s/}.*//' | tr ',' '\n' | sed 's/[[:space:]]//g' | sed 's/ as .*//g')

  for IDENT in $IMPORTED; do
    if [[ -z "$IDENT" ]]; then continue; fi
    if ! echo "$IDENT" | grep -qE "^($ALLOWLIST)$"; then
      VIOLATIONS="${VIOLATIONS}  Line ${LINE_NUM}: '${IDENT}' imported directly from @fluentui/react-components\n"
    fi
  done
done <<< "$FLUENT_IMPORTS"

if [[ -z "$VIOLATIONS" ]]; then
  exit 0
fi

# ── Report violation ─────────────────────────────────────────────────────────

MSG="⚠️  Import Guard: Prohibited @fluentui/react-components imports detected in ${REL_PATH}.
Use @design-canvas/ui wrappers instead (DCButton, DCCard, DCInput, etc.).

Allowed direct imports: Tree, TreeItem, TreeItemLayout, makeStyles, mergeClasses, tokens

Violations:"

echo "$MSG" >&2
echo -e "$VIOLATIONS" >&2
echo "" >&2
echo "Fix: Replace direct Fluent imports with DC wrappers from @design-canvas/ui" >&2

echo "{\"permissionDecision\": \"deny\", \"reason\": \"Prohibited @fluentui/react-components import. Use @design-canvas/ui wrappers.\"}"
exit 2
