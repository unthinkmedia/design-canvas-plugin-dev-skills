#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────────────────────
# Theme Guard — postToolUse Hook
# ───────────────────────────────────────────────────────────────────────────────
# After src/**/*.{ts,tsx} is created or edited, checks for hardcoded single-theme
# usage in DCProvider. The theme MUST be reactive (ternary on isDark state).
#
# Catches:
#   - DCProvider with only lightTheme or only darkTheme (no ternary)
#   - Importing only one theme from @design-canvas/ui/theme
#
# Exit codes:
#   0 = no violations (or not a relevant file)
#   2 = hardcoded theme found (blocks tool call)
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

# ── Check: Does this file use DCProvider? ────────────────────────────────────

if ! grep -q "DCProvider" "$TARGET_FILE" 2>/dev/null; then
  # No DCProvider in this file — not relevant
  exit 0
fi

# ── Check: Is theme prop hardcoded? ─────────────────────────────────────────

VIOLATIONS=""

# Pattern: theme={lightTheme} or theme={darkTheme} without a ternary
# A ternary looks like: theme={something ? darkTheme : lightTheme}
THEME_PROPS=$(grep -n "theme={" "$TARGET_FILE" 2>/dev/null || true)

if [[ -n "$THEME_PROPS" ]]; then
  while IFS= read -r line; do
    # If the line contains a ternary (? ... :), it's reactive — skip
    if echo "$line" | grep -q "?.*:"; then
      continue
    fi
    # If it just has theme={lightTheme} or theme={darkTheme}, that's hardcoded
    if echo "$line" | grep -qE "theme=\{(lightTheme|darkTheme)\}"; then
      VIOLATIONS="${VIOLATIONS}  ${line}\n"
    fi
  done <<< "$THEME_PROPS"
fi

# ── Check: Is only one theme imported? ──────────────────────────────────────

THEME_IMPORT=$(grep "@design-canvas/ui/theme" "$TARGET_FILE" 2>/dev/null || true)
if [[ -n "$THEME_IMPORT" ]]; then
  HAS_LIGHT=$(echo "$THEME_IMPORT" | grep -c "lightTheme" || true)
  HAS_DARK=$(echo "$THEME_IMPORT" | grep -c "darkTheme" || true)

  if [[ "$HAS_LIGHT" -gt 0 && "$HAS_DARK" -eq 0 ]]; then
    VIOLATIONS="${VIOLATIONS}  Import: Only lightTheme imported — darkTheme is missing\n"
  elif [[ "$HAS_DARK" -gt 0 && "$HAS_LIGHT" -eq 0 ]]; then
    VIOLATIONS="${VIOLATIONS}  Import: Only darkTheme imported — lightTheme is missing\n"
  fi
fi

if [[ -z "$VIOLATIONS" ]]; then
  exit 0
fi

# ── Report violation ─────────────────────────────────────────────────────────

MSG="⚠️  Theme Guard: Hardcoded theme detected in ${REL_PATH}.

DCProvider theme MUST be reactive — driven by isDark state from the store.
A hardcoded theme won't respond when the host toggles light/dark mode.

Required pattern:
  import { lightTheme, darkTheme } from '@design-canvas/ui/theme';
  const isDark = useStore((s) => s.isDark);
  <DCProvider theme={isDark ? darkTheme : lightTheme}>

Violations:"

echo "$MSG" >&2
echo -e "$VIOLATIONS" >&2

echo "{\"permissionDecision\": \"deny\", \"reason\": \"Hardcoded theme in DCProvider. Must use reactive isDark state with ternary: theme={isDark ? darkTheme : lightTheme}\"}"
exit 2
