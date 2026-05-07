#!/usr/bin/env node
/**
 * Token Guard — postToolUse Hook
 *
 * After a src/**\/*.{ts,tsx} file is created or edited, scans for hardcoded
 * color hex values and raw pixel literals where Fluent semantic tokens exist.
 *
 * Detections:
 *   - Hex colors (#xxx, #xxxxxx, #xxxxxxxx) in style objects or template literals
 *   - rgb()/rgba()/hsl()/hsla() color functions in style contexts
 *   - Common hardcoded px values (8px, 12px, 16px, 24px, etc.) that match spacing tokens
 *
 * Does NOT flag:
 *   - Hex values inside comments
 *   - Token references (tokens.colorXxx, var(--colorXxx))
 *   - SVG path data or icon strings
 *   - Test files
 *
 * Exit codes:
 *   0 = no violations (or not a src/ TS file)
 *   2 = hardcoded values found (blocks tool call)
 */

const fs = require('fs');
const path = require('path');

// ── Determine target file ───────────────────────────────────────────────────

let targetFile = '';

// VS Code Copilot: TOOL_INPUT_FILE_PATH env var
if (process.env.TOOL_INPUT_FILE_PATH && fs.existsSync(process.env.TOOL_INPUT_FILE_PATH)) {
  const raw = fs.readFileSync(process.env.TOOL_INPUT_FILE_PATH, 'utf8');
  const match = raw.match(/"filePath"\s*:\s*"([^"]+)"/);
  if (match) targetFile = match[1];
}

// GitHub cloud agent: stdin JSON
if (!targetFile) {
  try {
    const stdin = fs.readFileSync(0, 'utf8');
    if (stdin.trim()) {
      const d = JSON.parse(stdin);
      const args = typeof d.toolArgs === 'string' ? JSON.parse(d.toolArgs) : (d.toolArgs || d.tool_input || {});
      targetFile = args.filePath || args.path || '';
    }
  } catch { /* no stdin */ }
}

// ── Only check src/**/*.{ts,tsx} ────────────────────────────────────────────

if (!targetFile) process.exit(0);

const repoRoot = process.cwd();
const relPath = targetFile.startsWith(repoRoot) ? targetFile.slice(repoRoot.length + 1) : targetFile;

if (!relPath.startsWith('src/')) process.exit(0);
if (!/\.(ts|tsx)$/.test(relPath)) process.exit(0);
if (/\.(test|spec|stories)\.(ts|tsx)$/.test(relPath)) process.exit(0);

if (!fs.existsSync(targetFile)) process.exit(0);

// ── Scan for hardcoded values ───────────────────────────────────────────────

const content = fs.readFileSync(targetFile, 'utf8');
const lines = content.split('\n');
const violations = [];

// Regex patterns
const HEX_COLOR = /#([0-9a-fA-F]{3,8})\b/g;
const RGB_HSL = /\b(rgba?|hsla?)\s*\(/g;
const HARDCODED_PX = /\b(4|8|12|16|20|24|32|48|64)px\b/g;

// Context patterns that indicate this is a style/token context (not SVG paths, etc.)
const STYLE_CONTEXT = /(?:color|background|border|shadow|fill|stroke|padding|margin|gap|radius)/i;
const SVG_PATH_CONTEXT = /(?:d=|path|viewBox|xmlns|svg)/i;
const COMMENT_LINE = /^\s*(?:\/\/|\/\*|\*)/;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const lineNum = i + 1;

  // Skip comments
  if (COMMENT_LINE.test(line)) continue;

  // Skip lines that are clearly SVG icon content
  if (SVG_PATH_CONTEXT.test(line)) continue;

  // Skip lines that already use tokens
  if (/tokens\.\w+/.test(line) || /var\(--\w+/.test(line)) continue;

  // Check for hex colors in style-like contexts
  let match;
  HEX_COLOR.lastIndex = 0;
  while ((match = HEX_COLOR.exec(line)) !== null) {
    // Skip if it looks like an SVG path coordinate or non-color hex
    const hex = match[1];
    if (hex.length === 3 || hex.length === 6 || hex.length === 8) {
      // Check surrounding context — is this in a style property?
      if (STYLE_CONTEXT.test(line) || /['"`]#/.test(line) || /:\s*['"]?#/.test(line)) {
        violations.push({ line: lineNum, text: line.trim(), reason: `Hardcoded hex color: #${hex}` });
      }
    }
  }

  // Check for rgb/rgba/hsl/hsla in style contexts
  RGB_HSL.lastIndex = 0;
  if (RGB_HSL.test(line) && STYLE_CONTEXT.test(line)) {
    violations.push({ line: lineNum, text: line.trim(), reason: 'Hardcoded color function (rgb/hsl)' });
  }

  // Check for hardcoded spacing px values in style contexts
  HARDCODED_PX.lastIndex = 0;
  while ((match = HARDCODED_PX.exec(line)) !== null) {
    if (STYLE_CONTEXT.test(line) || /gap|spacing/i.test(line)) {
      violations.push({ line: lineNum, text: line.trim(), reason: `Hardcoded spacing: ${match[0]} (use tokens.spacingXxx)` });
      break; // One per line is enough
    }
  }
}

// ── Report ──────────────────────────────────────────────────────────────────

if (violations.length === 0) {
  process.exit(0);
}

// Deduplicate by line number
const seen = new Set();
const unique = violations.filter(v => {
  if (seen.has(v.line)) return false;
  seen.add(v.line);
  return true;
});

const msg = `⚠️  Token Guard: ${unique.length} hardcoded value(s) in ${relPath}.
Use Fluent semantic tokens (tokens.colorXxx, tokens.spacingXxx) instead of raw values.
The runtime theme adapts to light/dark mode — hardcoded values will drift.`;

process.stderr.write(msg + '\n\nViolations:\n');
for (const v of unique.slice(0, 10)) {
  process.stderr.write(`  Line ${v.line}: ${v.reason}\n    ${v.text}\n`);
}
if (unique.length > 10) {
  process.stderr.write(`  ... and ${unique.length - 10} more\n`);
}
process.stderr.write('\n');

// Block
const reason = `Hardcoded color/spacing values detected. Use tokens.colorXxx / tokens.spacingXxx instead of hex/#rgb/px literals.`;
process.stdout.write(JSON.stringify({ permissionDecision: 'deny', reason }));
process.exit(2);
