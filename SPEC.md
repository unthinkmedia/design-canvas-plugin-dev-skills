# SPEC: DESIGN.md Generator Plugin

> Generate a spec-compliant DESIGN.md in seconds — paste a URL, drop a file, or scan the live page.

## 1. Design Principles

1. **Instant value** — paste a URL, get tokens. No config, no tabs, no reading docs first.
2. **Agent-native** — a Copilot agent can drive the entire workflow via commands. The UI is optional.
3. **Progressive disclosure** — Quick Start mode for 80% of users; power-user mode behind one click.
4. **Playwright-first for remote** — full browser automation, not fetch + regex hacks.
5. **File output, not preview** — VS Code already renders markdown. We write `DESIGN.md` to disk.

---

## 2. Plugin Identity

```
id:          design-md-generator
name:        DESIGN.md Generator
description: Paste a URL or drop a file → get a complete DESIGN.md with tokens and prose
panel:       { width: 420, height: 520, showStatusBar: true }
keywords:    ["design-canvas", "plugin", "design-tokens", "design-md", "playwright"]
```

---

## 3. UX Modes

### 3.1 Quick Start (default)

The plugin opens to a **single input** — not tabs, not an empty canvas:

```
┌─────────────────────────────────────────────────┐
│  🎨 DESIGN.md Generator                        │
│                                                 │
│  ┌───────────────────────────────────────────┐  │
│  │  Paste a URL, drop a file, or scan page   │  │
│  │                                           │  │
│  │   https://stripe.com                  ⏎   │  │
│  └───────────────────────────────────────────┘  │
│                                                 │
│  ─── or ───                                     │
│                                                 │
│  ┌───────────────────────────────────────────┐  │
│  │         Drop files here                   │  │
│  │    CSS · images · PDFs · DESIGN.md        │  │
│  └───────────────────────────────────────────┘  │
│                                                 │
│  [ Scan This Page ]   [ Connect Figma ]         │
│                                                 │
│  ─────────────────────────────────────────────  │
│  Recent:                                        │
│  • stripe.com (12 tokens) — 2 min ago           │
│  • brand-guide.pdf (8 tokens) — yesterday       │
│                                                 │
│            [ Advanced Mode → ]                  │
└─────────────────────────────────────────────────┘
```

User pastes URL → spinner with live progress → results screen:

```
┌─────────────────────────────────────────────────┐
│  ✓ stripe.com — 47 tokens extracted             │
│                                                 │
│  Colors ████████████████████ 8                  │
│  ┌──────┬──────┬──────┬──────┬──────┐          │
│  │brand │dark  │light │accent│neut. │  +3 more  │
│  │#635BFF│#0A2540│#F6F9FC│#00D4AA│#425466│      │
│  └──────┴──────┴──────┴──────┴──────┘          │
│                                                 │
│  Typography ████████████ 5                      │
│  headline-lg · Public Sans 48/600               │
│  body-md · Public Sans 16/400                   │
│  label-sm · Space Grotesk 12/500                │
│                                                 │
│  Spacing: 4 · 8 · 16 · 24 · 32 · 64           │
│  Radii: 4px · 8px · 12px · 9999px              │
│                                                 │
│  [ Write DESIGN.md ✓ ]  [ Refine → ]  [ ↻ ]    │
└─────────────────────────────────────────────────┘
```

**"Write DESIGN.md"** writes directly to the workspace root. Done.  
**"Refine →"** opens Advanced Mode with full editing.

### 3.2 Advanced Mode

Only shown when user clicks "Advanced Mode" or "Refine":

```
┌─────────────────────────────────────────────────┐
│  Sources │ Tokens │ Live Preview │ Settings      │
├─────────────────────────────────────────────────┤
│  (tab content — same as before)                 │
└─────────────────────────────────────────────────┘
```

Tabs:
1. **Sources** — manage inputs, add more, re-scan
2. **Tokens** — tree view with inline editors, color pickers, conflict resolution
3. **Live Preview** — toggle CSS variable injection onto the host page (not markdown render)
4. **Settings** — naming conventions, export path, excluded selectors

The "Preview" tab **does not render markdown** — VS Code does that better. Instead it toggles live CSS custom property injection onto the host page so you can *see* your tokens applied in real-time.

---

## 4. Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                         Quick Start UI                                │
│  Single input → auto-detect source type → run pipeline → results     │
├──────────────────────────────────────────────────────────────────────┤
│                         Agent Protocol                                │
│  Plugin ←→ Copilot Agent (commands + events)                         │
│  Agent orchestrates Playwright MCP, Figma MCP, Copilot calls         │
├──────────────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────────┐  ┌───────────┐  ┌────────────────┐  │
│  │ Sources  │  │ Token Store  │  │  Editors  │  │ File Writer    │  │
│  │ + Recipes│  │ (merge)      │  │  (inline) │  │ (YAML+prose)   │  │
│  └────┬─────┘  └──────┬───────┘  └─────┬─────┘  └──────┬─────────┘  │
│       └────────────────┴────────────────┴───────────────┘            │
│                              Zustand                                   │
├──────────────────────────────────────────────────────────────────────┤
│  ctx.services: copilot │ elementPicker │ clipboard │ notify │ storage│
│  ctx.agent: playwright │ figma │ commands                            │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 5. Agent Extraction Protocol

The plugin doesn't call Playwright directly — it communicates with the Copilot agent via a request/response protocol. This means extraction works identically whether triggered by the UI or by an agent command.

### 5.1 Message Flow

```
┌─────────┐          ┌────────────┐          ┌──────────────────┐
│  Plugin  │          │   Agent    │          │  Playwright MCP  │
│  (UI)    │          │  (Copilot) │          │  (browser)       │
└────┬─────┘          └─────┬──────┘          └────────┬─────────┘
     │                      │                          │
     │  emit('extract-url', │                          │
     │    { url, options })  │                          │
     │─────────────────────>│                          │
     │                      │  browser_navigate(url)   │
     │                      │─────────────────────────>│
     │                      │                          │
     │                      │  browser_wait_for(idle)  │
     │                      │─────────────────────────>│
     │                      │                          │
     │  progress(10%, 'loaded')                        │
     │<─────────────────────│                          │
     │                      │  browser_evaluate(       │
     │                      │    EXTRACTION_SCRIPT)    │
     │                      │─────────────────────────>│
     │                      │         { tokens }       │
     │                      │<─────────────────────────│
     │  progress(50%, 'tokens extracted')              │
     │<─────────────────────│                          │
     │                      │  browser_hover(buttons)  │
     │                      │─────────────────────────>│
     │                      │    { hover styles }      │
     │                      │<─────────────────────────│
     │                      │                          │
     │                      │  browser_evaluate(       │
     │                      │    STYLESHEET_SCRIPT)    │
     │                      │─────────────────────────>│
     │                      │    { css variables }     │
     │                      │<─────────────────────────│
     │                      │                          │
     │  result(ExtractResult)│                          │
     │<─────────────────────│                          │
     │                      │                          │
```

### 5.2 Extraction Capabilities

| Capability | Playwright Tool | What We Get |
|---|---|---|
| Navigate + render SPA | `browser_navigate` + `browser_wait_for` | Full DOM after JS execution |
| Computed token extraction | `browser_evaluate(EXTRACTION_SCRIPT)` | Colors, fonts, spacing, radii, shadows from every visible element |
| CSS source variables | `browser_evaluate(STYLESHEET_SCRIPT)` | Actual `--custom-property` definitions from loaded stylesheets |
| Hover/active states | `browser_hover` + `browser_evaluate` | Component variant tokens (button-hover, link-active) |
| Focus/keyboard states | `browser_press_key('Tab')` + `browser_evaluate` | Focus ring styles, focus-visible tokens |
| Font file detection | `browser_network_requests` | Confirm font-family names from loaded .woff2/.ttf files |
| Visual mood analysis | `browser_take_screenshot` → Copilot | Brand personality, aesthetic description for prose |
| Responsive tokens | `browser_resize` + re-extract | Breakpoint-specific values |
| Multi-page crawl | `browser_click(nav links)` + re-extract | Aggregate tokens across site sections |
| Auth-gated pages | Persistent session cookies | Access internal tools, staging, dashboards |

### 5.3 Extraction Script (runs in remote browser)

```javascript
(() => {
  const rgbToHex = (rgb) => {
    const m = rgb.match(/\d+/g);
    if (!m || m.length < 3) return null;
    return '#' + [m[0], m[1], m[2]].map(x => (+x).toString(16).padStart(2, '0')).join('');
  };

  const colors = new Map();
  const fonts = new Map();
  const spacings = new Set();
  const radii = new Set();
  const shadows = new Set();
  const components = [];

  for (const el of document.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);

    // Colors (foreground, background, border)
    for (const prop of ['color', 'backgroundColor', 'borderColor']) {
      const val = cs[prop];
      if (val && val !== 'rgba(0, 0, 0, 0)' && val !== 'transparent') {
        const hex = rgbToHex(val);
        if (hex) colors.set(hex, (colors.get(hex) || 0) + 1);
      }
    }

    // Typography combos
    const fontKey = [cs.fontFamily, cs.fontSize, cs.fontWeight, cs.lineHeight, cs.letterSpacing].join('|');
    fonts.set(fontKey, (fonts.get(fontKey) || 0) + 1);

    // Spacing (margin, padding, gap)
    for (const prop of ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'gap']) {
      const px = parseFloat(cs[prop]);
      if (px > 0 && px < 200) spacings.add(Math.round(px));
    }

    // Border radius
    const radius = parseFloat(cs.borderRadius);
    if (radius > 0) radii.add(Math.round(radius));

    // Box shadows
    if (cs.boxShadow && cs.boxShadow !== 'none') shadows.add(cs.boxShadow);

    // Interactive components
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute('role') || tag;
    if (['button', 'a', 'input', 'select'].includes(tag) || ['button', 'link', 'tab'].includes(role)) {
      components.push({
        tag, role,
        styles: { bg: rgbToHex(cs.backgroundColor), fg: rgbToHex(cs.color),
                  fontSize: cs.fontSize, fontWeight: cs.fontWeight,
                  radius: cs.borderRadius, padding: cs.padding, shadow: cs.boxShadow }
      });
    }
  }

  return {
    colors: Object.fromEntries(colors),
    fonts: Object.fromEntries(fonts),
    spacings: [...spacings].sort((a, b) => a - b),
    radii: [...radii].sort((a, b) => a - b),
    shadows: [...shadows],
    components: components.slice(0, 20)
  };
})()
```

### 5.4 Stylesheet Source Parsing Script

Goes beyond computed styles — extracts the actual CSS custom properties defined in stylesheets:

```javascript
(() => {
  const vars = new Map();
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) {
        if (rule.style) {
          for (let i = 0; i < rule.style.length; i++) {
            const prop = rule.style[i];
            if (prop.startsWith('--')) {
              vars.set(prop, rule.style.getPropertyValue(prop).trim());
            }
          }
        }
      }
    } catch (e) { /* cross-origin stylesheet, skip */ }
  }
  return Object.fromEntries(vars);
})()
```

### 5.5 Multi-Page Crawl Protocol

For sites where design tokens span multiple pages (marketing site with different section styles):

```typescript
interface CrawlOptions {
  url: string;
  /** Follow internal links up to this depth (default: 1 = homepage only) */
  depth?: number;
  /** Max pages to visit (default: 5) */
  maxPages?: number;
  /** CSS selector for nav links to follow (default: 'nav a[href]') */
  navSelector?: string;
  /** Capture hover/focus states (default: true) */
  interactive?: boolean;
  /** Viewport widths to test (default: [1440]) */
  viewports?: number[];
}
```

Agent workflow:
1. Navigate to root URL, extract tokens
2. Collect internal nav links matching `navSelector`
3. Visit up to `maxPages` links, extract tokens from each
4. Merge all page results (same token store merge strategy)
5. Optionally resize viewport and re-extract for responsive tokens

### 5.6 Recipe System

Saved extraction configs for popular sites and design systems:

```typescript
interface ExtractionRecipe {
  id: string;
  name: string;
  /** URL pattern this recipe applies to (glob or regex) */
  urlPattern: string;
  /** Custom extraction hints */
  hints: {
    /** CSS selectors that contain color swatches */
    colorSwatchSelector?: string;
    /** CSS selectors that contain typography samples */
    typeSampleSelector?: string;
    /** Elements to expand before extraction (collapsed menus, accordions) */
    expandSelectors?: string[];
    /** Elements to ignore (ads, cookie banners, nav chrome) */
    ignoreSelectors?: string[];
    /** Wait for this selector before extracting (lazy-loaded content) */
    waitForSelector?: string;
    /** Custom JS to run before extraction (e.g., toggle dark mode) */
    preExtractScript?: string;
  };
}

// Built-in recipes:
const RECIPES: ExtractionRecipe[] = [
  {
    id: 'material-design',
    name: 'Material Design',
    urlPattern: 'm3.material.io/**',
    hints: {
      colorSwatchSelector: '.color-swatch, [class*="color-"]',
      typeSampleSelector: '.type-sample',
      expandSelectors: ['[aria-expanded="false"]'],
      ignoreSelectors: ['.site-nav', '.cookie-banner', 'footer'],
    }
  },
  {
    id: 'tailwind-docs',
    name: 'Tailwind CSS',
    urlPattern: 'tailwindcss.com/docs/**',
    hints: {
      colorSwatchSelector: '.color-palette td',
      ignoreSelectors: ['nav', '.banner'],
    }
  },
  // Users can save their own recipes via Settings
];
```

Recipes auto-apply when a URL matches, or users pick one manually.

---

## 6. Data Models

### 6.1 Token Schema

```typescript
interface DesignTokens {
  version: 'alpha';
  name: string;
  description?: string;
  colors: Record<string, ColorToken>;
  typography: Record<string, TypographyToken>;
  rounded: Record<string, DimensionToken>;
  spacing: Record<string, DimensionToken | number>;
  components: Record<string, ComponentToken>;
}

interface ColorToken { value: string } // "#RRGGBB"

interface TypographyToken {
  fontFamily: string;
  fontSize: string;
  fontWeight?: number;
  lineHeight?: string | number;
  letterSpacing?: string;
}

type DimensionToken = string; // "8px", "1rem"

interface ComponentToken {
  backgroundColor?: string;
  textColor?: string;
  typography?: string;      // "{typography.body-md}"
  rounded?: string;
  padding?: string;
  [key: string]: string | undefined;
}
```

### 6.2 Source & Provenance

```typescript
type SourceType = 'live-page' | 'url' | 'figma' | 'image' | 'document' | 'css' | 'design-md' | 'manual';

interface Source {
  id: string;
  type: SourceType;
  label: string;
  status: 'pending' | 'extracting' | 'ready' | 'error';
  timestamp: number;
  error?: string;
  metadata?: Record<string, unknown>;
}

interface TokenEntry {
  value: string | TypographyToken | ComponentToken;
  provenance: ProvenanceEntry[];
  conflict: boolean;
  overridden: boolean;
}

interface ProvenanceEntry {
  sourceId: string;
  value: string | TypographyToken | ComponentToken;
  confidence: number; // 0–1
}
```

### 6.3 Confidence Scoring

| Source | Confidence | Why |
|---|---|---|
| `manual` | 1.00 | User said so — always wins |
| `figma` | 0.95 | Intentional design decisions |
| `design-md` | 0.90 | Existing spec baseline |
| `css` | 0.85 | Explicit dev-authored values |
| `url` (CSS vars) | 0.80 | Actual authored custom properties from stylesheets |
| `url` (computed) | 0.70 | May include framework/browser defaults |
| `live-page` | 0.70 | Same as URL computed |
| `document` | 0.60 | Copilot interpretation of prose |
| `image` | 0.50 | Pixel inference |

---

## 7. Store Shape

```typescript
interface PluginState {
  // --- Data ---
  sources: Source[];
  tokens: {
    colors: Record<string, TokenEntry>;
    typography: Record<string, TokenEntry>;
    rounded: Record<string, TokenEntry>;
    spacing: Record<string, TokenEntry>;
    components: Record<string, TokenEntry>;
  };
  prose: Record<string, string>; // section name → markdown content

  // --- UI ---
  mode: 'quick-start' | 'advanced';
  quickStart: {
    input: string;
    status: 'idle' | 'extracting' | 'done' | 'error';
    progress: { message: string; pct: number };
    error?: string;
  };
  advanced: {
    activeTab: 'sources' | 'tokens' | 'live-preview' | 'settings';
    livePreviewEnabled: boolean;
    tokenFilter: SourceType | 'all';
  };

  // --- Settings ---
  settings: {
    name: string;
    description: string;
    outputPath: string;          // default: 'DESIGN.md'
    includeProvenance: boolean;
    namingConvention: 'semantic' | 'scale' | 'custom';
    excludedSelectors: string[];
    recipes: ExtractionRecipe[];
  };
}
```

---

## 8. Source Adapters

```typescript
interface SourceAdapter {
  readonly type: SourceType;
  validate(input: unknown): Promise<{ valid: boolean; error?: string }>;
  extract(input: unknown, ctx: ExtractContext): Promise<ExtractResult>;
}

interface ExtractContext {
  copilot: CopilotService;
  agent: AgentBridge;         // Sends requests to Copilot agent for Playwright/Figma
  elementPicker: ElementPickerService;
  onProgress: (message: string, pct: number) => void;
}

interface ExtractResult {
  colors: Record<string, string>;
  typography: Record<string, TypographyToken>;
  rounded: Record<string, string>;
  spacing: Record<string, string | number>;
  components: Record<string, ComponentToken>;
  cssVariables?: Record<string, string>;  // Raw --custom-property definitions found
  metadata?: {
    mood?: string;
    fontFiles?: string[];
    layoutModel?: string;
    pagesVisited?: string[];
  };
}
```

### 8.1 Live Page Adapter

Runs in page context — direct DOM access, no agent needed:

```typescript
async extract(scope: HTMLElement | undefined, ctx: ExtractContext): Promise<ExtractResult> {
  const root = scope ?? document.body;
  // 1. querySelectorAll('*') + getComputedStyle
  // 2. Cluster colors by frequency
  // 3. Group typography combos → semantic names
  // 4. Derive spacing scale
  // 5. Collect radii, shadows
  // 6. Identify components by tag/role
}
```

### 8.2 Playwright URL Adapter

Delegates to agent — plugin sends a request, agent drives Playwright:

```typescript
async extract(url: string, ctx: ExtractContext): Promise<ExtractResult> {
  // Check for matching recipe
  const recipe = ctx.settings.recipes.find(r => matchUrl(url, r.urlPattern));

  // Send extraction request to agent
  const result = await ctx.agent.request('extract-url', {
    url,
    recipe: recipe?.hints,
    interactive: true,
    parseStylesheets: true,
  });

  // Agent returns fully-processed ExtractResult
  return result;
}
```

The agent handles the full Playwright sequence:
1. Navigate + wait for network idle
2. Apply recipe pre-extract steps (expand collapsed sections, dismiss modals)
3. Run extraction script (computed styles)
4. Run stylesheet script (CSS custom properties)
5. Capture hover/focus states on interactive elements
6. Detect font files from network requests
7. Take screenshot → Copilot mood analysis
8. Return merged result

### 8.3 Figma Adapter

```typescript
async extract(figmaUrl: string, ctx: ExtractContext): Promise<ExtractResult> {
  const result = await ctx.agent.request('extract-figma', { url: figmaUrl });
  return result;
}
```

### 8.4 Image / Document / CSS Adapters

These run client-side (no agent needed):
- **Image:** Canvas pixel sampling + k-means clustering + optional Copilot vision
- **Document (PDF):** Copilot document analysis → structured tokens
- **CSS/SCSS/Tailwind:** Regex/AST parse of variables and custom properties
- **Existing DESIGN.md:** YAML front matter parse → import as baseline

---

## 9. Output: File Writer (not Preview)

No markdown preview tab. Output goes directly to disk:

```typescript
interface FileWriterOptions {
  /** Where to write (default: workspace root DESIGN.md) */
  path: string;
  /** Overwrite or merge with existing file */
  mode: 'overwrite' | 'merge';
  /** Include provenance comments */
  provenance: boolean;
  /** Generate prose sections via Copilot */
  generateProse: boolean;
}

async function writeDesignMd(tokens: DesignTokens, options: FileWriterOptions): Promise<void> {
  // 1. Serialize tokens → YAML front matter
  const yaml = serializeYAML(tokens);

  // 2. Generate prose (if enabled)
  let prose = '';
  if (options.generateProse) {
    prose = await generateProse(tokens, metadata);
  }

  // 3. Validate
  const lint = validate(yaml + prose);
  if (lint.errors.length) {
    // Show findings in status bar, but still write (user can fix)
    ctx.notify.toast(`${lint.errors.length} issues found`, 'warning');
  }

  // 4. Write file
  await ctx.services.writeFile(options.path, `${yaml}\n\n${prose}`);
  ctx.notify.toast(`Written to ${options.path}`, 'success');

  // 5. Open file in editor (VS Code renders it beautifully)
  await ctx.services.openFile(options.path);
}
```

### 9.1 Merge Mode

When a DESIGN.md already exists:
- Parse existing YAML front matter
- Merge new tokens (new keys added, existing keys updated only if higher confidence)
- Preserve user-edited prose sections (only regenerate sections with changed tokens)
- Show diff before writing (via VS Code's built-in diff)

---

## 10. Plugin Commands (Agent API)

These commands make the plugin fully driveable by an agent without any UI interaction:

```typescript
interface PluginCommands {
  /** One-shot: URL → DESIGN.md written to disk */
  'quick-generate': (args: {
    url?: string;
    figmaUrl?: string;
    scope?: string;
    outputPath?: string;
    generateProse?: boolean;
  }) => Promise<{ path: string; tokenCount: number; findings: Finding[] }>;

  /** Playwright extraction — returns raw tokens (agent drives the browser) */
  'crawl-url': (args: {
    url: string;
    depth?: number;
    maxPages?: number;
    navSelector?: string;
    interactive?: boolean;
    viewports?: number[];
    recipe?: string;        // Recipe ID to apply
  }) => Promise<ExtractResult>;

  /** Feed extraction results back into the plugin store */
  'ingest-result': (args: {
    source: { type: SourceType; label: string };
    result: ExtractResult;
  }) => Promise<{ sourceId: string; conflicts: number }>;

  /** Extract from current page */
  'extract-page': (args?: { scope?: string }) => Promise<ExtractResult>;

  /** Get/resolve conflicts */
  'get-conflicts': () => Promise<{ conflicts: ConflictInfo[]; count: number }>;
  'resolve-conflict': (args: { group: string; key: string; value: string }) => Promise<void>;

  /** Write current state to file */
  'export': (args?: { path?: string; mode?: 'overwrite' | 'merge' }) => Promise<{ path: string }>;

  /** Manage recipes */
  'save-recipe': (args: ExtractionRecipe) => Promise<void>;
  'list-recipes': () => Promise<ExtractionRecipe[]>;
}
```

### Agent-Driven Workflow Example

A Copilot agent can build a full DESIGN.md without the user touching the UI:

```
User: "Create a DESIGN.md based on stripe.com and our Figma file"

Agent:
  1. call plugin command 'crawl-url' { url: 'https://stripe.com', depth: 2, maxPages: 5 }
     → drives Playwright, returns tokens
  2. call plugin command 'ingest-result' with URL tokens
  3. call plugin command 'crawl-url' { url: figmaUrl } (via Figma MCP)
  4. call plugin command 'ingest-result' with Figma tokens
  5. call plugin command 'get-conflicts' → auto-resolve via Copilot
  6. call plugin command 'export' { mode: 'overwrite', path: 'DESIGN.md' }
  → File written, opened in editor
```

---

## 11. Live Preview (CSS Injection, not Markdown)

The "Live Preview" tab injects CSS custom properties onto the host page:

```typescript
class LivePreview {
  private styleEl: HTMLStyleElement | null = null;

  enable(tokens: DesignTokens): void {
    this.styleEl = document.createElement('style');
    this.styleEl.setAttribute('data-design-canvas', 'live-preview');
    this.styleEl.textContent = this.tokensToCSS(tokens);
    document.head.appendChild(this.styleEl);
  }

  update(tokens: DesignTokens): void {
    if (this.styleEl) this.styleEl.textContent = this.tokensToCSS(tokens);
  }

  disable(): void {
    this.styleEl?.remove();
    this.styleEl = null;
  }

  private tokensToCSS(tokens: DesignTokens): string {
    const vars: string[] = [];
    for (const [name, token] of Object.entries(tokens.colors)) {
      vars.push(`--design-md-${name}: ${token.value};`);
    }
    // + typography, spacing, radii as CSS custom properties
    return `:root { ${vars.join(' ')} }`;
  }
}
```

User edits a color swatch in Tokens tab → page updates instantly. This is for visual validation, not for rendering markdown.

---

## 12. Module Structure

```
src/
├── index.tsx                 # activate/deactivate, command registration
├── state/
│   ├── store.ts              # Zustand store
│   └── types.ts              # All interfaces
├── sources/
│   ├── index.ts              # Auto-detect source type from input
│   ├── live-page.ts          # DOM crawl
│   ├── playwright-url.ts     # Agent bridge for Playwright
│   ├── figma.ts              # Agent bridge for Figma MCP
│   ├── image.ts              # Canvas pixel analysis
│   ├── document.ts           # PDF/doc → Copilot
│   ├── css-parser.ts         # CSS/SCSS/Tailwind variable parse
│   └── design-md-parser.ts   # Existing DESIGN.md import
├── normalizer/
│   ├── index.ts              # Raw → semantic tokens
│   ├── color-clusterer.ts    # Dedupe/cluster colors
│   ├── typography-mapper.ts  # Group fonts → type scale
│   └── spacing-scale.ts     # Derive spacing scale
├── merge/
│   ├── token-store.ts        # Dedup, conflict detect, provenance
│   └── conflict-resolver.ts  # Confidence scoring + Copilot
├── editor/
│   └── live-preview.ts       # CSS custom property injection
├── output/
│   ├── yaml-serializer.ts    # Tokens → YAML
│   ├── prose-generator.ts    # Copilot prose
│   ├── validator.ts          # Lint rules
│   └── exporter.ts           # File writer + merge logic
├── recipes/
│   ├── index.ts              # Recipe matcher + built-ins
│   └── built-in.ts           # Material, Tailwind, etc.
├── ui/
│   ├── App.tsx               # Mode switch (quick-start vs advanced)
│   ├── QuickStart.tsx        # Single-input → results flow
│   ├── Results.tsx           # Token summary + action buttons
│   ├── tabs/
│   │   ├── SourcesTab.tsx
│   │   ├── TokensTab.tsx
│   │   ├── LivePreviewTab.tsx  # Toggle + affected elements list
│   │   └── SettingsTab.tsx
│   └── components/
│       ├── DropZone.tsx
│       ├── SourceCard.tsx
│       ├── TokenTree.tsx
│       ├── ColorSwatch.tsx   # Click to edit, eyedropper
│       ├── ConflictBanner.tsx
│       └── RecipeEditor.tsx
└── svg.d.ts
```

---

## 13. Event Emissions

```typescript
interface PluginEvents {
  'design-md:extraction-started': { type: SourceType; label: string };
  'design-md:extraction-progress': { pct: number; message: string };
  'design-md:extraction-complete': { sourceId: string; tokenCount: number };
  'design-md:conflict-found': { group: string; key: string; sources: string[] };
  'design-md:conflict-resolved': { group: string; key: string };
  'design-md:file-written': { path: string; tokenCount: number };
}
```

---

## 14. Error Handling

| Scenario | Behavior |
|---|---|
| Playwright timeout / 404 | Error state in Quick Start, toast with retry button |
| Agent not available | Fall back to `fetch()` + DOM parse for public URLs (limited) |
| Figma MCP not connected | Hide Figma button, tooltip explains |
| Copilot unavailable | Skip prose generation, tokens-only mode |
| Dropped file too large (>50MB) | Reject with toast |
| CORS blocks stylesheet parsing | Note in metadata, still extract computed styles |
| No tokens extracted | "This page might need a recipe — try Advanced Mode" |

---

## 15. Security

| Concern | Mitigation |
|---|---|
| Arbitrary URL navigation | User-initiated only; URL displayed before crawl; no auto-redirects |
| Playwright session data | Separate browser context; cookies not shared with plugin |
| CSS injection via preview | Scoped to CSS custom properties; no script injection possible |
| Copilot prompt injection from extracted content | Token values sanitized (hex/numeric only) before prompt insertion |
| Dropped file execution | Files read as text/pixels only; never eval'd |
| Recipe preExtractScript | Sandboxed in Playwright context; cannot access plugin internals |

---

## 16. Performance

| Operation | Target | Strategy |
|---|---|---|
| Quick Start → results | <8s | Parallel: screenshot analysis + extraction script + stylesheet parse |
| Live page scan | <2s | Skip invisible elements, batch getComputedStyle |
| Multi-page crawl (5 pages) | <30s | Sequential navigate but parallel post-processing |
| Token merge | <100ms | In-memory Maps |
| Live preview update | <16ms | Single textContent swap |
| File write | <50ms | String assembly + single writeFile call |

---

## 17. Dependencies

```json
{
  "peerDependencies": { "@design-canvas/toolbox": ">=0.1.0" },
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "@design-canvas/ui": "^0.1.0",
    "zustand": "^4.0.0",
    "yaml": "^2.0.0"
  }
}
```

No Playwright dependency in the plugin itself — all browser automation is delegated to the agent via MCP.
