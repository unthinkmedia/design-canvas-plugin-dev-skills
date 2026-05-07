#!/usr/bin/env node
/**
 * Design Canvas Plugin — Preflight Scaffold Check
 *
 * Detects missing scaffold files and backfills them from the reference templates
 * in .github/skills/create-dc-plugin/references/.
 *
 * Usage:
 *   node .github/skills/create-dc-plugin/references/preflight.cjs [--fix]
 *
 * Modes:
 *   (default)  Report missing files only
 *   --fix      Copy missing files from references, applying template substitutions
 *
 * Exit codes:
 *   0 = all scaffold files present (or fixed)
 *   1 = missing files detected (report mode)
 */

const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const REFS = path.resolve(__dirname);
const FIX = process.argv.includes('--fix');

// ── Colors ──────────────────────────────────────────────────────────────────
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const YELLOW = '\x1b[33m';
const CYAN = '\x1b[36m';
const NC = '\x1b[0m';

// ── Read package.json for template substitutions ────────────────────────────
let pkg = {};
try {
  pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
} catch {
  console.error(`${RED}✗${NC} No package.json found in ${ROOT}`);
  process.exit(1);
}

const pluginId = pkg.designCanvas?.id || pkg.name?.replace('design-canvas-plugin-', '') || 'my-plugin';
const pluginName = pkg.designCanvas?.name || pkg.name || 'My Plugin';

// ── Scaffold manifest: [targetPath, referenceFile, templateSubstitutions?] ──
const SCAFFOLD = [
  {
    target: 'tsup.config.ts',
    ref: 'tsup-template.ts',
    transform: null,
  },
  {
    target: 'vite.config.ts',
    ref: 'vite-harness-config.ts',
    transform: null,
  },
  {
    target: 'dev/index.html',
    ref: 'dev-harness-index.html',
    transform: (content) => content.replace(/<PLUGIN_NAME>/g, pluginName),
  },
  {
    target: 'dev/harness.ts',
    ref: 'dev-harness.ts',
    transform: null,
  },
  {
    target: 'src/svg.d.ts',
    ref: null, // inline content
    inline: `declare module '*.svg' {\n  const content: string;\n  export default content;\n}\n`,
  },
];

// ── Script checks (package.json scripts that should exist) ──────────────────
const REQUIRED_SCRIPTS = {
  'dev:ui': 'vite',
  'verify': 'bash .github/skills/create-dc-plugin/references/verify-plugin.sh',
  'preflight': 'node .github/skills/create-dc-plugin/references/preflight.cjs',
};

// ── Package.json fields that should exist ───────────────────────────────────
const REQUIRED_FIELDS = {
  files: ['dist'],
};

// ── Run checks ──────────────────────────────────────────────────────────────

let missing = 0;
let fixed = 0;

console.log(`\n${CYAN}─── Design Canvas Plugin Preflight ───${NC}\n`);
console.log(`  Plugin: ${pluginName} (${pluginId})`);
console.log(`  Mode:   ${FIX ? 'Fix (backfill missing)' : 'Report only (use --fix to backfill)'}\n`);

// Check scaffold files
console.log(`${CYAN}Files:${NC}`);
for (const item of SCAFFOLD) {
  const targetPath = path.join(ROOT, item.target);
  if (fs.existsSync(targetPath)) {
    console.log(`  ${GREEN}✓${NC} ${item.target}`);
  } else {
    missing++;
    if (FIX) {
      // Ensure directory exists
      const dir = path.dirname(targetPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      let content;
      if (item.inline) {
        content = item.inline;
      } else {
        const refPath = path.join(REFS, item.ref);
        if (!fs.existsSync(refPath)) {
          console.log(`  ${RED}✗${NC} ${item.target} — reference ${item.ref} not found!`);
          continue;
        }
        content = fs.readFileSync(refPath, 'utf8');
        if (item.transform) {
          content = item.transform(content);
        }
      }

      fs.writeFileSync(targetPath, content, 'utf8');
      fixed++;
      console.log(`  ${GREEN}+${NC} ${item.target} ${YELLOW}(created from ${item.ref || 'inline'})${NC}`);
    } else {
      console.log(`  ${RED}✗${NC} ${item.target} — missing (ref: ${item.ref || 'inline'})`);
    }
  }
}

// Check scripts
console.log(`\n${CYAN}Scripts (package.json):${NC}`);
const scripts = pkg.scripts || {};
const missingScripts = {};

for (const [name, command] of Object.entries(REQUIRED_SCRIPTS)) {
  if (scripts[name]) {
    console.log(`  ${GREEN}✓${NC} "${name}": "${scripts[name]}"`);
  } else {
    missing++;
    missingScripts[name] = command;
    if (FIX) {
      fixed++;
      console.log(`  ${GREEN}+${NC} "${name}": "${command}" ${YELLOW}(added)${NC}`);
    } else {
      console.log(`  ${RED}✗${NC} "${name}" — missing (should be: "${command}")`);
    }
  }
}

// Check required fields
console.log(`\n${CYAN}Fields (package.json):${NC}`);
const missingFields = {};

for (const [field, value] of Object.entries(REQUIRED_FIELDS)) {
  if (pkg[field] && JSON.stringify(pkg[field]) === JSON.stringify(value)) {
    console.log(`  ${GREEN}✓${NC} "${field}": ${JSON.stringify(value)}`);
  } else if (pkg[field]) {
    console.log(`  ${YELLOW}~${NC} "${field}": ${JSON.stringify(pkg[field])} (expected: ${JSON.stringify(value)})`);
  } else {
    missing++;
    missingFields[field] = value;
    if (FIX) {
      fixed++;
      console.log(`  ${GREEN}+${NC} "${field}": ${JSON.stringify(value)} ${YELLOW}(added)${NC}`);
    } else {
      console.log(`  ${RED}✗${NC} "${field}" — missing (should be: ${JSON.stringify(value)})`);
    }
  }
}

// Apply package.json fixes
if (FIX && (Object.keys(missingScripts).length > 0 || Object.keys(missingFields).length > 0)) {
  const pkgPath = path.join(ROOT, 'package.json');
  const updated = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

  if (Object.keys(missingScripts).length > 0) {
    updated.scripts = { ...updated.scripts, ...missingScripts };
  }
  for (const [field, value] of Object.entries(missingFields)) {
    if (!updated[field]) {
      updated[field] = value;
    }
  }

  fs.writeFileSync(pkgPath, JSON.stringify(updated, null, 2) + '\n', 'utf8');
}

// ── Summary ─────────────────────────────────────────────────────────────────
console.log(`\n${CYAN}─── Summary ───${NC}`);
if (FIX) {
  console.log(`  ${GREEN}Fixed:${NC} ${fixed} items backfilled from references`);
  if (missing - fixed > 0) {
    console.log(`  ${RED}Remaining:${NC} ${missing - fixed} items could not be fixed`);
  }
  console.log(`\n  ${GREEN}✓ Scaffold is ready.${NC} Run ${CYAN}npm run verify${NC} to validate the full plugin.\n`);
  process.exit(0);
} else {
  if (missing === 0) {
    console.log(`  ${GREEN}✓ All scaffold files present.${NC}\n`);
    process.exit(0);
  } else {
    console.log(`  ${RED}${missing} items missing.${NC} Run with ${CYAN}--fix${NC} to backfill:\n`);
    console.log(`    node .github/skills/create-dc-plugin/references/preflight.cjs --fix\n`);
    process.exit(1);
  }
}
