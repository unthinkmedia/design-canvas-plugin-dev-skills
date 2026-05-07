# Creating a Design Canvas Plugin from Scratch

> A step-by-step guide for going from an empty folder to a fully scaffolded, skill-equipped Design Canvas plugin — ready for UI implementation.

---

## Prerequisites

- Node.js 20+
- npm (authenticated if publishing)
- VS Code with GitHub Copilot
- Familiarity with TypeScript and React

---

## Phase 0: Bootstrap the Repository

Start with an empty folder:

```bash
mkdir design-canvas-plugin-<your-id>
cd design-canvas-plugin-<your-id>
git init
```

---

## Phase 1: Install the Skill Infrastructure

The Design Canvas plugin system uses a **skill-based workflow** managed by Copilot. Before writing any code, you need the scaffold skills in place.

### 1.1 Create the `.github/` Directory Structure

```
.github/
├── copilot-instructions.md    # Hard rules for Copilot (imports, tokens, workflow)
├── patterns/                  # Shared UI pattern catalog (validators + docs)
│   └── CONVENTIONS.md         # Token usage rules, component API rules
└── skills/
    ├── plan-dc-plugin/        # Guided ideation — shapes vague ideas into specs
    │   └── SKILL.md
    ├── create-dc-plugin/      # Scaffolding — generates all boilerplate files
    │   ├── SKILL.md
    │   └── references/        # Templates used during scaffold
    │       ├── package-template.json
    │       ├── tsconfig-template.json
    │       ├── tsup-template.ts
    │       ├── vite-harness-config.ts
    │       ├── dev-harness-index.html
    │       ├── dev-harness.ts
    │       ├── plugin-starter.ts
    │       ├── plugin-api.md
    │       └── verify-plugin.sh
    ├── surface-composer/      # Enforces consistent layout during UI build
    │   ├── SKILL.md
    │   └── scripts/
    │       └── verify.cjs     # Post-build validator
    ├── surface-reviewer/      # Audits existing UI against pattern catalog
    │   └── SKILL.md
    ├── pattern-registry/      # Manages the pattern catalog itself
    │   └── SKILL.md
    └── publish-dc-plugin/     # Handles npm publish workflow
        └── SKILL.md
```

### 1.2 Create `copilot-instructions.md`

This file enforces the rules Copilot must follow in your repo. Key sections:

```markdown
# Copilot Instructions

## HARD RULE: Use surface-composer for all UI work
1. Read the skill file first
2. Propose a plan table and wait for confirmation
3. Check `.github/patterns/` for applicable patterns
4. Build following the plan
5. Run the validator

## HARD RULE: @design-canvas/ui is the runtime source of truth
- Import ALL UI primitives from `@design-canvas/ui`
- Never import from `@fluentui/react-components` directly (except allowlist)
- Token authority: @design-canvas/ui theme > Storybook MCP > Pattern files > DESIGN.md
```

### 1.3 Create `CONVENTIONS.md` in `.github/patterns/`

Establishes token reference rules, component API authority, and pattern tiers:
- Always use Fluent semantic token names (`tokens.colorBrandBackground`)
- Never use hex values or pixel literals when a token exists
- Pattern tiers: **primitive** (single component) vs **recipe** (composition)
- DC wrappers are authoritative; Storybook MCP is authoritative for props

---

## Phase 2: Plan the Plugin (Skill: `plan-dc-plugin`)

Before writing code, run through the planning skill. Ask Copilot:

> "Help me plan a Design Canvas plugin"

The skill guides you through:

| Step | What Happens |
|------|-------------|
| 1. Job to Be Done | Identify the core user need and workflow moment |
| 2. Browser Affordances | Map to DOM, computed styles, Canvas, Performance API, etc. |
| 3. Shared Services | Identify which `ctx.services` apply (Copilot, elementPicker, storage, etc.) |
| 4. UI Patterns | Recommend patterns from the catalog (search, filter-pills, expandable-cards, etc.) |
| 5. Scope to v1 | Draw the line — what's the 30-second "aha moment"? |
| 6. Plugin Plan | Produce a structured spec document |

**Output:** A `PLUGIN-PLAN.md` that serves as the implementation blueprint.

---

## Phase 3: Scaffold the Plugin (Skill: `create-dc-plugin`)

Once the plan is approved, ask Copilot:

> "Create the plugin scaffold based on my plan"

The skill generates the full project structure:

```
design-canvas-plugin-<id>/
├── package.json          # From references/package-template.json
├── tsconfig.json         # From references/tsconfig-template.json
├── tsup.config.ts        # From references/tsup-template.ts
├── vite.config.ts        # From references/vite-harness-config.ts
├── dev/
│   ├── index.html        # Visual test harness
│   └── harness.ts        # Fake PluginContext for local dev
└── src/
    ├── index.ts          # Plugin definition + activate()
    └── svg.d.ts          # SVG module declaration
```

### Key Scaffold Decisions

| Field | Value | Why |
|-------|-------|-----|
| `type` | `"module"` | ESM-first for tree-shaking |
| `peerDependencies` | `@design-canvas/toolbox >=0.1.0` | Never bundled — host provides it |
| `keywords` | `["design-canvas", "plugin"]` | Required for discoverability |
| `files` | `["dist"]` | Only publish build output |

### The Plugin Entry Point

Every plugin exports a `PluginDefinition`:

```typescript
import type { PluginContext, PluginDefinition } from 'design-canvas/core';

export const myPlugin: PluginDefinition = {
  meta: {
    id: '<plugin-id>',
    name: '<Display Name>',
    icon: '<svg>...</svg>',        // Fluent System Icon (24x24)
    description: '<one-liner>',
    panel: { defaultSize: { width: 380, height: 480 }, showStatusBar: true },
  },
  activate(ctx: PluginContext) { /* ... */ },
  deactivate() { /* cleanup */ },
};
```

---

## Phase 4: Configure the UI Build Pipeline (Skill: `surface-composer`)

Before writing any UI code, the surface-composer skill enforces a mandatory workflow:

### Step 1: Propose a Plan Table

```
| Pattern         | Tier      | Placement            |
|-----------------|-----------|----------------------|
| Search          | primitive | Top of content area  |
| Filter pills    | primitive | Below search         |
| Expandable cards| recipe    | Body                 |
| Action footer   | recipe    | Footer, right-aligned|
```

**Wait for user confirmation before proceeding.**

### Step 2: Discover Available Components

Check if Storybook MCP is available (`.vscode/mcp.json`):
- **Yes** → Call `list-all-documentation` → `get-documentation` for each pattern
- **No** → Fall back to `package.json` and existing `src/` code

### Step 3: Read Relevant Patterns

For each pattern in the plan, read `.github/patterns/<pattern-name>.md`.
Pattern files define:
- Placement rules and ARIA attributes
- Anti-patterns to avoid
- Storybook story IDs for cross-reference
- Validator constraints (enforced in Step 5)

### Step 4: Build the Surface

- Import from `@design-canvas/ui` (DCButton, DCCard, DCInput, etc.)
- Use `tokens.colorXxx` — never hex values
- Render into `ctx.mountPoint` (shadow DOM)
- Wrap React tree in `<DCProvider theme={...} shadowRoot={...}>`

### Step 5: Validate

```bash
node .github/skills/surface-composer/scripts/verify.cjs src/App.tsx
```

Checks pattern compliance only — doesn't judge creative body content.

---

## Phase 5: Add Patterns to the Catalog (Skill: `pattern-registry`)

If your plugin introduces a reusable interaction:

> "Save the token-tree component as a pattern"

The pattern-registry skill:
1. Extracts the pattern from your code
2. Creates `.github/patterns/<name>.md` with YAML frontmatter
3. Generates `.github/patterns/<name>.validator.cjs`
4. Registers it for future `surface-composer` runs

---

## Phase 6: Develop Locally (Dev Harness)

```bash
npm run dev:ui
```

Opens a browser with:
- Your plugin panel in a simulated Design Canvas shell
- **Light/Dark toggle** — verify both themes
- **Sample Data toggle** — inject test elements
- **Panel open/close** — test lifecycle
- **HMR** — instant feedback on code changes

---

## Phase 7: Build & Verify

```bash
npm run build
chmod +x .github/skills/create-dc-plugin/references/verify-plugin.sh
.github/skills/create-dc-plugin/references/verify-plugin.sh
```

The verification script checks:
- ✅ package.json has required fields
- ✅ TypeScript compiles without errors
- ✅ Build produces expected output files
- ✅ Export structure is correct
- ✅ Plugin meta has all required fields
- ✅ No `document.head` style injection (shadow DOM violation)
- ✅ Plugin commands are JSON-serializable

---

## Phase 8: Publish (Skill: `publish-dc-plugin`)

```bash
# Pre-flight
npm run verify
npm whoami

# Version bump
npm version patch|minor|major

# Publish
npm publish

# Push tags
git push && git push --tags
```

---

## Skill Invocation Summary

| When You Say... | Skill Activated | What It Does |
|-----------------|-----------------|--------------|
| "I want to build a plugin" | `plan-dc-plugin` | Guided ideation → Plugin Plan doc |
| "Create the plugin" | `create-dc-plugin` | Scaffolds all files from templates |
| "Build the settings page" | `surface-composer` | Plan table → pattern check → build → validate |
| "Review my UI" | `surface-reviewer` | Audits against pattern catalog |
| "Save this as a pattern" | `pattern-registry` | Extracts + registers reusable pattern |
| "Publish my plugin" | `publish-dc-plugin` | npm version + publish + optional CI |

---

## Critical Rules (Enforced by `copilot-instructions.md`)

1. **Never skip the plan** — surface-composer requires a confirmed plan table before coding
2. **Never import from `@fluentui/react-components`** — use `@design-canvas/ui` wrappers (except: `Tree`, `TreeItem`, `TreeItemLayout`, `makeStyles`, `mergeClasses`, `tokens`)
3. **Never use hex colors** — always `tokens.colorXxx` or CSS variables
4. **Never inject styles into `document.head`** — shadow DOM boundary blocks them
5. **Never hand-draw SVG icons** — use Fluent System Icons from `@fluentui/svg-icons`
6. **Never bundle `@design-canvas/toolbox`** — it's a peer dependency (external)
7. **Always render into `ctx.mountPoint`** — the only reliable target
8. **Always clean up in `deactivate()`** — remove page-level DOM injections
9. **Always check `ctx.services.copilot.available`** before showing AI buttons
10. **Always run the validator** before presenting results

---

## Available UI Patterns (`.github/patterns/`)

| Pattern | Tier | Use Case |
|---------|------|----------|
| `search` | primitive | Filterable content |
| `filter-pills` | primitive | Category/tag filtering |
| `expandable-cards` | recipe | Collapsible detail sections |
| `action-footer` | recipe | Confirm/cancel/export actions |
| `color-swatch` | primitive | Color token display |
| `tree-view` | primitive | Hierarchical data |
| `tab-panel` | primitive | Multi-view navigation |
| `wizard-stepper` | recipe | Multi-step flows |
| `element-picker` | primitive | DOM element selection |
| `empty-state` | primitive | No-data placeholder |
| `progress-indicator` | primitive | Async operation feedback |
| `severity-badges` | primitive | Issue severity display |
| `score-gauge` | primitive | Numeric score visualization |
| `key-value-table` | primitive | Structured data display |
| `grid-gallery` | primitive | Visual grid layout |
| `copy-action` | primitive | Copy-to-clipboard |
| `export` | primitive | File export actions |
| `comparison-view` | recipe | Side-by-side diff |
| `toggle-switch-row` | primitive | Settings toggles |
| `toolbar-mode-switcher` | recipe | Mode/view switching |
| `live-data-stream` | recipe | Real-time updates |
| `page-overlay` | primitive | Full-page annotations |
| `summary-counter-bar` | primitive | Aggregate counts |
| `remediation-actions` | recipe | Fix-it suggestions |

---

## Shared Services Available at Runtime

| Service | API | When to Use |
|---------|-----|-------------|
| Copilot | `ctx.services.copilot.suggest(prompt)` | AI recommendations |
| Element Picker | `ctx.services.elementPicker.pick(opts)` | User targets DOM element |
| Notifications | `ctx.services.notify.toast(msg, level)` | Success/warning feedback |
| Clipboard | `ctx.services.clipboard.copy(text)` | Copy actions |
| Storage | `ctx.services.storage.get/set(key, val)` | Persist preferences |
| Commands | `ctx.services.commands.register(id, shortcut, fn)` | Keyboard shortcuts |
| Badge | `ctx.badge.set(count)` | Tab count indicator |
| Status Bar | `ctx.panel.setStatus(text)` | Running state display |
| Plugin Commands | `ctx.pluginCommands.register(name, handler)` | MCP/postMessage access |
| Events | `ctx.emit(event, payload)` | Cross-plugin communication |
| Theme | `ctx.isDark` | Adapt to light/dark mode |
