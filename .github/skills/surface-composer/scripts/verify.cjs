#!/usr/bin/env node
/**
 * verify.cjs — Surface Composer pattern validator (thin runner)
 *
 * Auto-discovers *.validator.cjs files in .github/patterns/ and runs
 * each one against the target TSX/JSX files.
 *
 * Run: node verify.cjs <file-or-directory>
 *
 * To add a new pattern check, create <pattern-name>.validator.cjs next
 * to its <pattern-name>.md in .github/patterns/. The validator must
 * export a single function: (sourceFile, filePath, { pass, fail }) => void
 */

const { Project } = require("ts-morph");
const path = require("path");
const fs = require("fs");

const target = process.argv[2];
if (!target) {
  console.error("Usage: node verify.cjs <file-or-directory>");
  process.exit(1);
}

const results = [];

function fail(check, message, file) {
  results.push({ status: "FAIL", check, message, file });
}

function pass(check, file) {
  results.push({ status: "PASS", check, file });
}

// ── Discover validators ──
const patternsDir = path.resolve(__dirname, "../../../patterns");
const validators = [];

if (fs.existsSync(patternsDir)) {
  for (const entry of fs.readdirSync(patternsDir)) {
    if (entry.endsWith(".validator.cjs")) {
      const checkFn = require(path.join(patternsDir, entry));
      if (typeof checkFn === "function") {
        validators.push({ name: entry.replace(".validator.cjs", ""), fn: checkFn });
      }
    }
  }
}

if (validators.length === 0) {
  console.log("No pattern validators found in .github/patterns/");
  process.exit(0);
}

// ── Collect target files ──
const resolvedTarget = path.resolve(target);
const stat = fs.statSync(resolvedTarget);
const files = [];

if (stat.isDirectory()) {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name !== "node_modules") {
        walk(path.join(dir, entry.name));
      } else if (/\.(tsx|jsx)$/.test(entry.name)) {
        files.push(path.join(dir, entry.name));
      }
    }
  };
  walk(resolvedTarget);
} else {
  files.push(resolvedTarget);
}

if (files.length === 0) {
  console.log("No TSX/JSX files found.");
  process.exit(0);
}

// ── Run validators ──
const project = new Project({ useInMemoryFileSystem: false });

for (const filePath of files) {
  const sourceFile = project.addSourceFileAtPath(filePath);
  for (const { fn } of validators) {
    fn(sourceFile, filePath, { pass, fail });
  }
}

// ── Recipe composition check ──
// For recipes, verify that composedOf primitives are also validated
for (const entry of fs.readdirSync(patternsDir)) {
  if (!entry.endsWith(".md")) continue;
  const mdContent = fs.readFileSync(path.join(patternsDir, entry), "utf-8");
  const frontmatterMatch = mdContent.match(/^---\n([\s\S]*?)\n---/);
  if (!frontmatterMatch) continue;
  const fm = frontmatterMatch[1];
  if (!fm.includes("tier: recipe")) continue;
  const composedMatch = fm.match(/composedOf:\n((?:\s+-\s+.+\n?)+)/);
  if (!composedMatch) continue;
  const primitives = composedMatch[1].match(/- (.+)/g)?.map(l => l.replace("- ", "").trim()) || [];
  const recipeName = entry.replace(".md", "");

  // Check if recipe validator fired — if so, ensure primitive validators also exist
  const recipeFired = results.some(r => r.check === recipeName);
  if (recipeFired) {
    for (const prim of primitives) {
      const primValidator = validators.find(v => v.name === prim);
      if (!primValidator) {
        fail(recipeName, `Recipe "${recipeName}" uses primitive "${prim}" but no validator found for it`, "");
      }
    }
  }
}

// ── Token lint check (no hardcoded hex in style contexts) ──
const HEX_IN_STYLE = /#[0-9a-fA-F]{3,8}\b/g;
for (const filePath of files) {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("//") || line.trim().startsWith("*") || line.trim().startsWith("import ")) continue;
    const hexMatches = line.match(HEX_IN_STYLE);
    if (hexMatches) {
      const isStyleContext = /style|color|background|border|fill|stroke|shadow/i.test(line)
        || /makeStyles|mergeClasses/.test(line);
      if (isStyleContext) {
        fail("token-no-hex", `Hardcoded hex ${hexMatches[0]} — use tokens.colorXxx`, filePath);
      }
    }
  }
}

// ── Fluent-direct import check ──
const ALLOWED_FLUENT_IMPORTS = ["Tree", "TreeItem", "TreeItemLayout", "makeStyles", "mergeClasses", "tokens"];
for (const filePath of files) {
  const sourceFile = project.getSourceFile(filePath);
  if (!sourceFile) continue;
  for (const imp of sourceFile.getImportDeclarations()) {
    const module = imp.getModuleSpecifierValue();
    if (module === "@fluentui/react-components") {
      for (const named of imp.getNamedImports()) {
        const name = named.getName();
        if (!ALLOWED_FLUENT_IMPORTS.includes(name)) {
          fail("import-dc-wrapper", `"${name}" imported from @fluentui/react-components — use DC wrapper from @design-canvas/ui`, filePath);
        }
      }
    }
  }
}

// ── Report ──
const failures = results.filter((r) => r.status === "FAIL");
const passes = results.filter((r) => r.status === "PASS");

if (results.length === 0) {
  console.log("No patterns detected — nothing to validate.");
  process.exit(0);
}

console.log(`\n✓ ${passes.length} passed`);
if (failures.length > 0) {
  console.log(`✗ ${failures.length} failed\n`);
  for (const f of failures) {
    console.log(`  FAIL [${f.check}] ${f.message}`);
    console.log(`       ${f.file}\n`);
  }
  process.exit(1);
} else {
  console.log("\nAll pattern checks passed.");
  process.exit(0);
}
