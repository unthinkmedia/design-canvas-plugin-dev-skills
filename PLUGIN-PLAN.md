# Plugin Plan: DESIGN.md Generator (Interactive Workbench)

## Job to Be Done

A developer or designer wants to build a complete, spec-valid [DESIGN.md](https://github.com/google-labs-code/design.md) by combining multiple input sources — the live page, dropped documents, Figma files, remote URLs via Playwright, and existing configs — then interactively refine tokens with visual pickers and live preview before committing to their repo.

## Core Interaction (v1)

User opens the plugin → sees an empty DESIGN.md canvas with a **drop zone** and source buttons → they add sources (live page extraction, drag images/PDFs/CSS files, paste URLs for Playwright crawl, connect Figma via MCP) → tokens flow into a unified store with inline conflict resolution → user refines values with color pickers, font selectors, and spacing sliders → live preview applies changes to the page → when satisfied, user exports the final DESIGN.md to their repo root.

## Input Sources

| Source | How It Works | What It Extracts |
|---|---|---|
| **Live page** | Click "Scan Page" or pick element to scope | Colors, fonts, spacing, radii, shadows, components from computed styles |
| **Remote URL (Playwright)** | Paste any URL → Playwright navigates, executes JS, captures styles | Full computed style extraction including SPA content, auth-gated pages, hover/focus states |
| **Figma (via MCP)** | Connect via `mcp_figma_dev_mod_*` tools | Design variables, color styles, text styles, spacing, components |
| **Drag & drop images** | Brand boards, screenshots, mood boards | Dominant colors via Canvas pixel analysis, font identification via Copilot vision |
| **Drag & drop PDFs/docs** | Brand guidelines, style guides | Token values, naming conventions, rationale prose via Copilot document analysis |
| **Drag & drop CSS/SCSS/Tailwind** | Existing stylesheets or configs | Parse variables/tokens directly into the token schema |
| **Drag & drop existing DESIGN.md** | Baseline file to fill gaps for | Import as starting point, highlight missing/incomplete sections |

## Browser Affordances

- **DOM access** — crawl all elements for token extraction from live page
- **Computed styles** — `getComputedStyle()` on every relevant element to get resolved values
- **Canvas / OffscreenCanvas** — pixel-sample dropped images and page screenshots for dominant colors
- **Drag & Drop API** — accept files dropped into the panel (images, PDFs, CSS, .md files)
- **File Reader API** — read dropped file contents for parsing
- **Selection API** — let users select text on page to pull specific values
- **CSS Custom Properties** — inject live preview overrides via `style.setProperty()`

## Playwright Integration (Remote URL Source)

When a user pastes a URL, the plugin uses Playwright MCP tools for full-fidelity remote page analysis:

| Playwright Tool | Purpose |
|---|---|
| `mcp_microsoft_pla_browser_navigate` | Load any URL including SPAs that require JS execution |
| `mcp_microsoft_pla_browser_take_screenshot` | Full-page screenshot → feed to Copilot for aesthetic/mood analysis |
| `mcp_microsoft_pla_browser_snapshot` | Accessibility tree + element structure for component detection |
| `mcp_microsoft_pla_browser_evaluate` | Run extraction scripts remotely — `getComputedStyle()` across all elements |
| `mcp_microsoft_pla_browser_hover` | Capture `:hover` state styles for component variant tokens |
| `mcp_microsoft_pla_browser_click` | Expand menus, reveal hidden states, trigger `:active`/`:focus` styles |
| `mcp_microsoft_pla_browser_wait_for` | Wait for lazy-loaded content, SPA route transitions, animations to settle |
| `mcp_microsoft_pla_browser_press_key` | Trigger `:focus-visible` states for accessibility token extraction |
| `mcp_microsoft_pla_browser_network_requests` | Detect loaded font files, CSS resources |

### Playwright URL Workflow

```
User pastes URL
       │
       ▼
mcp_microsoft_pla_browser_navigate → wait for network idle
       │
       ▼
mcp_microsoft_pla_browser_take_screenshot
  → Send to Copilot: "Describe the mood, aesthetic, and brand personality"
       │
       ▼
mcp_microsoft_pla_browser_evaluate (extraction script):
  - document.querySelectorAll('*')
  - getComputedStyle() on each visible element
  - Extract: colors, font families/sizes/weights, spacing, radii, shadows
  - Identify semantic components by tag/role/aria/class patterns
  - Detect grid/flex layout structure
       │
       ▼
mcp_microsoft_pla_browser_hover (interactive elements):
  - Buttons, links, inputs, cards
  - Capture :hover state colors/shadows/transforms
  - Build component variant tokens (button-primary-hover, etc.)
       │
       ▼
mcp_microsoft_pla_browser_press_key (Tab through elements):
  - Capture :focus / :focus-visible styles
  - Extract focus ring color, offset, outline styles
       │
       ▼
mcp_microsoft_pla_browser_network_requests:
  - Identify loaded @font-face files → confirm font family names
  - Detect CSS custom property definitions from loaded stylesheets
       │
       ▼
Results → Source Normalizer → Token Store (tagged as "URL: <url>")
```

### Why Playwright Over Iframe/Fetch

- **CORS** — most sites block cross-origin iframe embedding
- **Authentication** — Playwright session persists cookies/auth (Azure Portal, internal tools, staging environments)
- **SPA content** — requires JavaScript execution to render actual DOM
- **Interactive states** — `:hover`, `:focus`, `:active` are inaccessible without real user interaction simulation
- **Lazy content** — below-fold elements that require scroll/intersection to load
- **Full fidelity** — identical rendering to what the user sees in their browser

## Figma Integration (via MCP)

- `mcp_figma_dev_mod_get_variable_defs` — pull Figma variables (color, spacing, radius tokens)
- `mcp_figma_dev_mod_get_design_context` — extract text styles, component structure
- `mcp_figma_dev_mod_get_screenshot` — visual reference for Copilot analysis
- `mcp_figma_dev_mod_get_metadata` — file name, page names for context

User provides Figma file/frame URL → plugin calls MCP tools → maps Figma variables to DESIGN.md token schema.

## Shared Services

- **Copilot** (`ctx.services.copilot`)
  - Generate prose sections from tokens
  - Analyze dropped images (describe colors, fonts, mood)
  - Parse PDF/doc content into structured token data
  - Suggest token names based on usage context
  - Resolve conflicts ("These two sources disagree on primary — here's my recommendation")
  - Analyze Playwright screenshots for aesthetic context
- **Element Picker** (`ctx.services.elementPicker`) — scope live-page extraction to a specific container
- **Clipboard** (`ctx.services.clipboard`) — copy full DESIGN.md or individual token values
- **Notifications** (`ctx.services.notify`) — source import progress, conflict alerts, export confirmation
- **Badge** (`ctx.badge.set()`) — total token count / unresolved conflicts count
- **Storage** (`ctx.services.storage`) — persist draft DESIGN.md state, user preferences, source history
- **Commands** (`ctx.pluginCommands`) — `generate-design-md`, `extract-tokens`, `import-source`
- **Status bar** (`ctx.panel.setStatus()`) — "4 sources loaded · 2 conflicts remaining"

## UI Structure

- **Panel size:** 480 × 600
- **Tabs:**
  1. **Sources** — drop zone, source list with status indicators, "+ Add Source" buttons (Scan Page, Paste URL, Connect Figma)
  2. **Tokens** — unified token tree with inline editing, color pickers, font selectors, spacing sliders; conflict badges on disputed values
  3. **Preview** — live-rendered DESIGN.md with syntax highlighting; live page overlay toggle
  4. **Settings** — design system name, export preferences, naming conventions

- **Patterns:**
  - `tab-panel` — main navigation
  - `progress-indicator` — during source imports, Playwright crawl, and Copilot analysis
  - `color-swatch` — visual palette with interactive picker on click
  - `key-value-table` — token name/value pairs with inline edit
  - `tree-view` — hierarchical token display with source provenance tags
  - `element-picker` — scope extraction or sample element
  - `action-footer` — **Export DESIGN.md** (primary), **Copy** (secondary), **Reset** (destructive)
  - `export` — download as file
  - `filter-pills` — filter tokens by source (Page / URL / Figma / Document / Manual)
  - `comparison-view` — side-by-side when conflicts exist
  - `severity-badges` — conflict/warning indicators on tokens
  - `empty-state` — drop zone when no sources added yet

## Interactive Editing

### Inline Token Editing

- Click any token value → edit directly in the tree
- Color values → open a color picker (eyedropper included for sampling from page)
- Font family → searchable dropdown of available fonts
- Spacing/radius → slider with px/rem toggle
- Typography → compound editor (family, size, weight, height, spacing in one row)

### Conflict Resolution

- When two sources provide different values for the same semantic token:
  - Token row shows a ⚠️ badge with source indicators
  - Click to expand: side-by-side values with source labels (e.g., "Figma: #1A1C1E" vs "URL: #222222")
  - User picks one, or enters a manual override
  - Copilot suggestion appears: "Based on WCAG contrast and usage frequency, I recommend #1A1C1E"

### Live Preview

- Toggle "Preview on page" → injects CSS custom properties onto the live page
- Changing a token value instantly updates the page appearance
- Preview overlay shows which elements are affected by each token
- Non-destructive — removed when toggle is off or panel closes

## Copilot Integration

- **Source analysis:** "Analyze this dropped image and extract: dominant color palette, font families if visible, overall mood/aesthetic"
- **URL screenshot analysis:** "Based on this page screenshot, describe the design language: brand personality, color strategy, typography approach, spacing philosophy"
- **Prose generation:** "Given these tokens [JSON], write the DESIGN.md prose sections following Google Labs spec. Section order: Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts."
- **Conflict resolution:** "Source A says primary is #1A1C1E (from Figma), Source B says #222222 (from URL crawl). Given the design context [mood board description], which is more intentional?"
- **Gap detection:** "These tokens are defined [list]. The DESIGN.md spec recommends these sections [list]. What's missing? Suggest values based on what exists."
- **Results:** Appear inline in the Preview tab and as suggestions in conflict UI

## Plugin Commands (External API)

- `generate-design-md` — full pipeline: extract + merge + prose generation → returns DESIGN.md string
- `extract-tokens` — extraction only from current page, returns structured JSON
- `import-source` — accepts `{ type: 'url' | 'figma' | 'file', data: string }`, adds to source list
- `get-conflicts` — returns unresolved conflicts list
- `resolve-conflict` — accepts `{ token: string, value: string }`, resolves a specific conflict
- `crawl-url` — Playwright-powered extraction from a remote URL, returns token JSON

## Source Pipeline Architecture

```
┌─────────────┐  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐
│  Drop Zone  │  │  Scan Page   │  │ Paste URL   │  │ Figma MCP    │
│  (files)    │  │  (+ picker)  │  │ (Playwright)│  │              │
└──────┬──────┘  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘
       │                 │                 │                 │
       │                 │                 │                 │
       ▼                 ▼                 ▼                 ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      Source Normalizer                                │
│  - Images → Copilot vision → color/font data                        │
│  - PDFs → Copilot document analysis → tokens                        │
│  - CSS/SCSS → AST parse → variable extraction                        │
│  - Live page → getComputedStyle() crawl                              │
│  - URL → Playwright evaluate() + hover/focus state capture           │
│  - Figma → MCP variable_defs + design_context → token mapping        │
│  - Existing DESIGN.md → YAML front matter parse                      │
│                                                                      │
│  Output: Unified token schema per source                             │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      Token Store (merge layer)                        │
│  - Deduplicates identical values across sources                      │
│  - Detects conflicts (same semantic slot, different values)           │
│  - Tracks provenance (which source provided what)                    │
│  - Assigns confidence scores (Figma > Page > Image inference)        │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      Interactive Editor                               │
│  - Color pickers, font selectors, spacing sliders                    │
│  - Conflict resolution UI (side-by-side + Copilot suggestion)        │
│  - Live preview injection onto page                                  │
│  - Manual overrides tracked as "Manual" source                       │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      Copilot (gap analysis + prose)                   │
│  - Identifies missing spec sections                                  │
│  - Generates human-readable design rationale                         │
│  - Suggests conflict resolutions with reasoning                      │
│  - Names tokens semantically based on usage context                  │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      DESIGN.md Output                                 │
│  - YAML front matter (version: alpha, tokens)                        │
│  - Markdown prose (spec-ordered sections)                            │
│  - Validated against @google/design.md lint                          │
│  - Optional provenance comments                                      │
└──────────────────────────────────────────────────────────────────────┘
```

## Output Format

Fully compliant with the [DESIGN.md spec](https://github.com/google-labs-code/design.md/blob/main/docs/spec.md):

```yaml
---
version: alpha
name: <user-configured>
description: <optional>
colors:
  primary: "#1A1C1E"
  secondary: "#6C7278"
  tertiary: "#B8422E"
  neutral: "#F7F5F2"
typography:
  headline-lg:
    fontFamily: Public Sans
    fontSize: 48px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
  body-md:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  label-sm:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.1em
rounded:
  sm: 4px
  md: 8px
  lg: 12px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 64px
components:
  button-primary:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.sm}"
    padding: 12px
  button-primary-hover:
    backgroundColor: "{colors.primary}"
---

## Overview

<Copilot-generated brand & style description based on all sources>

## Colors

<Copilot-generated palette rationale>

## Typography

<Copilot-generated type strategy>

## Layout

<Copilot-generated layout/spacing description>

## Elevation & Depth

<Copilot-generated depth strategy>

## Shapes

<Copilot-generated shape language>

## Components

<Copilot-generated component guidance>

## Do's and Don'ts

<Copilot-generated guardrails>
```

Optional provenance comments (toggled in Settings):
```yaml
colors:
  primary: "#1A1C1E"     # from: Figma
  secondary: "#6C7278"   # from: URL (https://example.com)
  tertiary: "#B8422E"    # from: brand-guide.pdf
  neutral: "#F7F5F2"     # from: Manual override
```

## Validation

- Run `@google/design.md` lint programmatically against output
- Show findings inline in Preview tab
- Auto-fix broken token references
- Warn on WCAG contrast failures between component token pairs
- Validate section order matches spec

## Out of Scope (v2+)

- **Version diffing** — track changes over time, run `diff` against previous versions
- **Multi-page Playwright crawl** — navigate a sitemap to build comprehensive system
- **Tailwind/DTCG export** — use CLI `export` for format conversion
- **Collaborative editing** — multiple users editing same DESIGN.md
- **Git integration** — auto-commit to repo (for now: copy/download)
- **Design token sync-back** — push resolved tokens back to Figma
- **Animation tokens** — extract `transition` / `animation` values
- **Dark mode detection** — identify light/dark theme variants from prefers-color-scheme

## Success Criteria

- Generated DESIGN.md passes `npx @google/design.md lint` with 0 errors
- User can combine ≥3 sources (including Playwright URL) into a single coherent DESIGN.md
- Playwright extraction captures interactive states (hover, focus) that static analysis misses
- Conflicts are surfaced clearly and resolvable in <2 clicks
- Live preview accurately reflects token changes on page
- End-to-end workflow (sources → edited → exported) takes under 3 minutes
- Copilot prose reads as authored design documentation, not AI slop
