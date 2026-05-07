#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────────────────────
# Shadow DOM Guard — postToolUse Hook
# ───────────────────────────────────────────────────────────────────────────────
# After a src/**/*.{ts,tsx} file is created or edited, checks for patterns that
# inject styles into document.head — which won't cross the shadow DOM boundary.
#
# Prohibited patterns:
#   - document.head.appendChild
#   - document.head.insertBefore
#   - document.head.append
#   - document.head.prepend
#   - document.querySelector('head')
#   - document.getElementsByTagName('head')
#
# Exit codes:
#   0 = no violations
#   2 = shadow DOM violation found (blocks tool call)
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

# ── Check for shadow DOM violations ──────────────────────────────────────────

VIOLATIONS=""

# Pattern 1: document.head.appendChild / insertBefore / append / prepend
MATCHES=$(grep -n "document\.head\.\(appendChild\|insertBefore\|append\|prepend\)" "$TARGET_FILE" 2>/dev/null || true)
if [[ -n "$MATCHES" ]]; then
  while IFS= read -r line; do
    VIOLATIONS="${VIOLATIONS}  ${line}\n"
  done <<< "$MATCHES"
fi

# Pattern 2: document.querySelector('head') or document.getElementsByTagName('head')
MATCHES=$(grep -n "document\.\(querySelector\|getElementsByTagName\).*['\"]head['\"]" "$TARGET_FILE" 2>/dev/null || true)
if [[ -n "$MATCHES" ]]; then
  while IFS= read -r line; do
    VIOLATIONS="${VIOLATIONS}  ${line}\n"
  done <<< "$MATCHES"
fi

# Pattern 3: Assigning to document.head.innerHTML
MATCHES=$(grep -n "document\.head\.innerHTML" "$TARGET_FILE" 2>/dev/null || true)
if [[ -n "$MATCHES" ]]; then
  while IFS= read -r line; do
    VIOLATIONS="${VIOLATIONS}  ${line}\n"
  done <<< "$MATCHES"
fi

if [[ -z "$VIOLATIONS" ]]; then
  exit 0
fi

# ── Report violation ─────────────────────────────────────────────────────────

MSG="⚠️  Shadow DOM Guard: Style injection into document.head detected in ${REL_PATH}.

DC plugins render inside a shadow DOM panel. Styles added to document.head will NOT
reach the plugin's mount point. They are silently invisible.

Fix: Inject styles into ctx.mountPoint directly, or use inline styles / makeStyles()."

echo "$MSG" >&2
echo "" >&2
echo "Violations:" >&2
echo -e "$VIOLATIONS" >&2

echo "{\"permissionDecision\": \"deny\", \"reason\": \"Shadow DOM violation: styles injected into document.head won't reach plugin panel. Use ctx.mountPoint or makeStyles().\"}"
exit 2
