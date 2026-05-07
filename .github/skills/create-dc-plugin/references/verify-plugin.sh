#!/usr/bin/env bash
# ───────────────────────────────────────────────────────────────────────────────
# Design Canvas Plugin — Deterministic Verification Script
# ───────────────────────────────────────────────────────────────────────────────
# Validates that a DC plugin meets all structural and runtime requirements.
# Run from the plugin root directory.
#
# Usage:
#   chmod +x .github/skills/create-dc-plugin/references/verify-plugin.sh
#   .github/skills/create-dc-plugin/references/verify-plugin.sh
#
# Exit codes:
#   0 = all checks passed
#   1 = one or more checks failed
# ───────────────────────────────────────────────────────────────────────────────

set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

PASS=0
FAIL=0
WARN=0

pass() { ((PASS++)); echo -e "  ${GREEN}✓${NC} $1"; }
fail() { ((FAIL++)); echo -e "  ${RED}✗${NC} $1"; }
warn() { ((WARN++)); echo -e "  ${YELLOW}⚠${NC} $1"; }
header() { echo -e "\n${CYAN}─── $1 ───${NC}"; }

# ═══════════════════════════════════════════════════════════════════════════════
header "1. Package Structure"
# ═══════════════════════════════════════════════════════════════════════════════

# Check required files exist
for f in package.json tsconfig.json tsup.config.ts src/index.ts; do
  if [[ -f "$f" ]]; then
    pass "$f exists"
  else
    fail "$f is missing"
  fi
done

# Check SVG type declaration
if [[ -f "src/svg.d.ts" ]]; then
  pass "src/svg.d.ts exists"
else
  warn "src/svg.d.ts missing (needed if importing .svg files)"
fi

# ═══════════════════════════════════════════════════════════════════════════════
header "2. Package.json Validation"
# ═══════════════════════════════════════════════════════════════════════════════

if ! command -v node &>/dev/null; then
  fail "Node.js not found — cannot validate package.json"
else
  # Validate required fields
  node -e "
    const pkg = require('./package.json');
    const errors = [];
    const warnings = [];

    // Name
    if (!pkg.name) errors.push('Missing \"name\"');
    else if (!pkg.name.startsWith('design-canvas-plugin-')) warnings.push('Name should start with \"design-canvas-plugin-\"');

    // Type
    if (pkg.type !== 'module') errors.push('\"type\" must be \"module\"');

    // Main
    if (!pkg.main) errors.push('Missing \"main\" (should be \"dist/index.js\")');
    else if (!pkg.main.includes('dist/')) warnings.push('\"main\" should point to dist/');

    // Keywords
    if (!pkg.keywords || !Array.isArray(pkg.keywords)) errors.push('Missing \"keywords\" array');
    else {
      if (!pkg.keywords.includes('design-canvas')) errors.push('keywords must include \"design-canvas\"');
      if (!pkg.keywords.includes('plugin')) errors.push('keywords must include \"plugin\"');
    }

    // Peer dependencies
    if (!pkg.peerDependencies || !pkg.peerDependencies['@design-canvas/toolbox']) {
      errors.push('Missing peerDependency on @design-canvas/toolbox');
    }

    // Files
    if (!pkg.files || !pkg.files.includes('dist')) {
      warnings.push('\"files\" should include \"dist\" to avoid publishing src/');
    }

    // Output
    errors.forEach(e => console.log('ERROR:' + e));
    warnings.forEach(w => console.log('WARN:' + w));
    if (errors.length === 0 && warnings.length === 0) console.log('OK');
  " 2>/dev/null | while IFS= read -r line; do
    if [[ "$line" == ERROR:* ]]; then
      fail "${line#ERROR:}"
    elif [[ "$line" == WARN:* ]]; then
      warn "${line#WARN:}"
    elif [[ "$line" == "OK" ]]; then
      pass "package.json has all required fields"
    fi
  done
fi

# ═══════════════════════════════════════════════════════════════════════════════
header "3. TypeScript Compilation"
# ═══════════════════════════════════════════════════════════════════════════════

if ! command -v npx &>/dev/null; then
  fail "npx not found"
else
  # Type check only (no emit)
  if npx tsc --noEmit 2>/dev/null; then
    pass "TypeScript compiles without errors"
  else
    fail "TypeScript compilation errors found"
    echo -e "    Run ${YELLOW}npx tsc --noEmit${NC} to see details"
  fi
fi

# ═══════════════════════════════════════════════════════════════════════════════
header "4. Build Output"
# ═══════════════════════════════════════════════════════════════════════════════

# Run build
if npm run build &>/dev/null; then
  pass "Build completed successfully"
else
  fail "Build failed"
fi

# Check output files
if [[ -f "dist/index.js" ]]; then
  pass "dist/index.js exists"
else
  fail "dist/index.js not found after build"
fi

if [[ -f "dist/index.d.ts" ]]; then
  pass "dist/index.d.ts (type declarations) exists"
else
  warn "dist/index.d.ts not found — consumers won't get type hints"
fi

# ═══════════════════════════════════════════════════════════════════════════════
header "5. Plugin Export Validation"
# ═══════════════════════════════════════════════════════════════════════════════

if [[ -f "dist/index.js" ]]; then
  node --input-type=module -e "
    import * as mod from './dist/index.js';
    const errors = [];

    // Find the plugin export (any export that has a .meta.id property)
    const pluginExport = Object.values(mod).find(v => v && typeof v === 'object' && v.meta && v.meta.id);

    if (!pluginExport) {
      errors.push('No PluginDefinition export found (must export object with meta.id)');
    } else {
      const { meta } = pluginExport;

      // meta validation
      if (!meta.id) errors.push('meta.id is missing');
      else if (!/^[a-z][a-z0-9-]*$/.test(meta.id)) errors.push('meta.id must be kebab-case: ' + meta.id);

      if (!meta.name) errors.push('meta.name is missing');
      if (!meta.icon) errors.push('meta.icon is missing (SVG string expected)');
      if (!meta.description) errors.push('meta.description is missing');

      if (!meta.panel) errors.push('meta.panel config is missing');
      else {
        if (!meta.panel.defaultSize) errors.push('meta.panel.defaultSize is missing');
        else {
          if (!meta.panel.defaultSize.width) errors.push('meta.panel.defaultSize.width is missing');
          if (!meta.panel.defaultSize.height) errors.push('meta.panel.defaultSize.height is missing');
        }
      }

      // Lifecycle methods
      if (typeof pluginExport.activate !== 'function') errors.push('activate() method is missing');
      if (typeof pluginExport.deactivate !== 'function') errors.push('deactivate() method is missing');
    }

    if (errors.length === 0) {
      console.log('OK:Plugin export is valid');
    } else {
      errors.forEach(e => console.log('ERROR:' + e));
    }
  " 2>/dev/null | while IFS= read -r line; do
    if [[ "$line" == ERROR:* ]]; then
      fail "${line#ERROR:}"
    elif [[ "$line" == OK:* ]]; then
      pass "${line#OK:}"
    fi
  done
else
  fail "Cannot validate exports — dist/index.js not found"
fi

# ═══════════════════════════════════════════════════════════════════════════════
header "6. Anti-Pattern Detection"
# ═══════════════════════════════════════════════════════════════════════════════

# Check for document.head style injection (won't work in shadow DOM)
if grep -rn "document\.head\.\(appendChild\|insertBefore\|append\)" src/ 2>/dev/null; then
  fail "document.head style injection detected — styles won't reach shadow DOM panel"
else
  pass "No document.head style injection (shadow DOM safe)"
fi

# Check for bundled @design-canvas/toolbox
if [[ -f "dist/index.js" ]]; then
  if grep -q "design-canvas/toolbox" dist/index.js 2>/dev/null || grep -q "PluginContext" dist/index.js 2>/dev/null; then
    # Check if it's just an import reference (external) or actual bundled code
    LINECOUNT=$(wc -l < dist/index.js)
    if (( LINECOUNT > 500 )); then
      warn "dist/index.js is ${LINECOUNT} lines — verify @design-canvas/toolbox is not bundled"
    else
      pass "@design-canvas/toolbox appears to be external (not bundled)"
    fi
  else
    pass "@design-canvas/toolbox is external"
  fi
fi

# Check for data-design-canvas attribute on body-injected elements
if grep -rn "document\.body\.\(appendChild\|append\|insertBefore\)" src/ 2>/dev/null | grep -v "data-design-canvas" >/dev/null 2>&1; then
  warn "Body-injected elements should have data-design-canvas attribute"
else
  pass "Body-injected elements properly attributed (or none found)"
fi

# Check deactivate cleans up body elements
if grep -rn "document\.body\.\(appendChild\|append\)" src/ 2>/dev/null >/dev/null; then
  if grep -rn "\.remove()" src/ 2>/dev/null >/dev/null; then
    pass "DOM cleanup detected (remove() calls found)"
  else
    warn "Plugin injects into document.body but no .remove() cleanup found in deactivate()"
  fi
fi

# ═══════════════════════════════════════════════════════════════════════════════
header "7. Plugin Commands Serializability"
# ═══════════════════════════════════════════════════════════════════════════════

# Check that pluginCommands.register handlers don't return DOM elements
if grep -rn "pluginCommands\.register" src/ 2>/dev/null | grep -q "return.*element\|return.*HTMLElement\|return.*querySelector"; then
  fail "pluginCommands handler may return non-serializable data (DOM elements)"
else
  pass "pluginCommands handlers appear to return serializable data"
fi

# ═══════════════════════════════════════════════════════════════════════════════
# Summary
# ═══════════════════════════════════════════════════════════════════════════════

echo ""
echo -e "${CYAN}═══════════════════════════════════════════${NC}"
echo -e "  Results: ${GREEN}${PASS} passed${NC}  ${RED}${FAIL} failed${NC}  ${YELLOW}${WARN} warnings${NC}"
echo -e "${CYAN}═══════════════════════════════════════════${NC}"

if (( FAIL > 0 )); then
  echo -e "\n${RED}Plugin verification FAILED.${NC} Fix the errors above and re-run."
  exit 1
else
  if (( WARN > 0 )); then
    echo -e "\n${YELLOW}Plugin verification passed with warnings.${NC}"
  else
    echo -e "\n${GREEN}Plugin verification PASSED — all checks OK!${NC}"
  fi
  exit 0
fi
