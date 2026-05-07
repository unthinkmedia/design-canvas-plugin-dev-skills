#!/usr/bin/env node
/**
 * add-pattern-frontmatter.cjs
 *
 * One-time migration: adds YAML frontmatter to all pattern .md files
 * with tier classification and version metadata.
 *
 * Run: node add-pattern-frontmatter.cjs
 */

const fs = require("fs");
const path = require("path");

const PATTERNS_DIR = path.resolve(__dirname, "../.github/patterns");

// ── Tier classification ──
// Primitives: single-component patterns (composable building blocks)
// Recipes: multi-component compositions (combine primitives into layouts)
const TIER_MAP = {
  // Primitives
  "search": "primitive",
  "filter-pills": "primitive",
  "copy-action": "primitive",
  "color-swatch": "primitive",
  "severity-badges": "primitive",
  "progress-indicator": "primitive",
  "toggle-switch-row": "primitive",
  "empty-state": "primitive",
  "score-gauge": "primitive",
  "element-picker": "primitive",
  "export": "primitive",
  "toolbar-mode-switcher": "primitive",

  // Recipes
  "action-footer": "recipe",
  "comparison-view": "recipe",
  "expandable-cards": "recipe",
  "grid-gallery": "recipe",
  "key-value-table": "recipe",
  "live-data-stream": "recipe",
  "page-overlay": "recipe",
  "remediation-actions": "recipe",
  "summary-counter-bar": "recipe",
  "tab-panel": "recipe",
  "tree-view": "recipe",
  "wizard-stepper": "recipe",
};

// ── ComposedOf: for recipes, which primitives do they use? ──
const COMPOSED_OF = {
  "action-footer": ["export"],
  "comparison-view": ["toolbar-mode-switcher"],
  "expandable-cards": [],
  "grid-gallery": [],
  "key-value-table": ["copy-action", "color-swatch"],
  "live-data-stream": ["filter-pills", "copy-action"],
  "page-overlay": ["element-picker", "severity-badges"],
  "remediation-actions": ["copy-action", "progress-indicator"],
  "summary-counter-bar": ["severity-badges"],
  "tab-panel": [],
  "tree-view": [],
  "wizard-stepper": ["progress-indicator", "action-footer"],
};

const today = new Date().toISOString().split("T")[0];

const files = fs.readdirSync(PATTERNS_DIR).filter((f) => f.endsWith(".md"));

let updated = 0;

for (const file of files) {
  const filePath = path.join(PATTERNS_DIR, file);
  const content = fs.readFileSync(filePath, "utf-8");

  // Skip if already has frontmatter
  if (content.startsWith("---")) {
    console.log(`⏭  ${file} — already has frontmatter`);
    continue;
  }

  const name = file.replace(".md", "");
  const tier = TIER_MAP[name] || "primitive";
  const composedOf = COMPOSED_OF[name];

  let frontmatter = `---\ntier: ${tier}\nversion: 1\nsince: ${today}\nstatus: stable\n`;

  if (tier === "recipe" && composedOf && composedOf.length > 0) {
    frontmatter += `composedOf:\n${composedOf.map(p => `  - ${p}`).join("\n")}\n`;
  }

  frontmatter += `---\n\n`;

  fs.writeFileSync(filePath, frontmatter + content, "utf-8");
  console.log(`✓ ${file} — tier: ${tier}, version: 1`);
  updated++;
}

console.log(`\nDone. Updated ${updated} files.`);
