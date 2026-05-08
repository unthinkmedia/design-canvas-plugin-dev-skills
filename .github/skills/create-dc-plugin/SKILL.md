# Create Design Canvas Plugin

## Description

Step-by-step guidance for creating a custom Design Canvas plugin from scratch. Identifies opportunities to leverage shared services (Copilot, element picker, notifications, clipboard, storage, commands) and ensures the plugin meets all structural and runtime requirements through a deterministic verification script.

## Important Rules

- **NO REDUNDANT TITLE:** The DC panel shell already renders the plugin's `meta.name` in its header bar. NEVER add an `<h1>`, `<h2>`, title banner, or heading inside the plugin body that repeats the plugin name. Start the plugin UI directly with content — a subtitle/description is fine, but not the name.
- **DESIGN.md IS MANDATORY:** Every plugin MUST have a `DESIGN.md` at the repo root that documents all custom visual compositions (elements with no DC wrapper). This is NOT the same as the plugin's output — it documents the plugin's own UI. Create it after implementing the UI (Phase 4) and before verification (Phase 7). Each custom composition gets: a name, the tokens it uses (by semantic name), and its visual states.

## When to Use

- User asks to create a new Design Canvas plugin
- User wants to extend Design Canvas with custom panel functionality
- User asks how DC plugins work or how to scaffold one
- User wants to add a tool/inspector/visualizer to Design Canvas

## Workflow

### Phase 0: Preflight — Detect & Backfill Missing Scaffold

**ALWAYS run preflight before any UI work.** This catches missing scaffold files and backfills them from the reference templates in this skill's `references/` directory.

```bash
node .github/skills/create-dc-plugin/references/preflight.cjs
```

The preflight script checks for:
- `tsup.config.ts` — build config with DC import rewriting
- `vite.config.ts` — dev harness server config
- `dev/index.html` — visual test harness HTML
- `dev/harness.ts` — fake PluginContext for local development
- `src/svg.d.ts` — SVG module declaration
- `package.json` scripts: `dev:ui`, `verify`, `preflight`
- `package.json` fields: `files: ["dist"]`

**To auto-fix all missing items:**

```bash
node .github/skills/create-dc-plugin/references/preflight.cjs --fix
```

This copies templates from `references/`, applies plugin-specific substitutions (plugin name, ID from `package.json`'s `designCanvas` field), and adds missing scripts/fields to package.json.

**When the agent invokes this skill:**
1. Run preflight in report mode first
2. If anything is missing, run with `--fix` before proceeding to build
3. After fix, run `npm run verify` to validate the full plugin structure

> **Why Phase 0 exists:** Projects that went from planning directly to UI implementation (skipping scaffold) end up with no dev harness, no verification script, and missing build config. Preflight catches this and backfills non-destructively — it never overwrites existing files.

---

### Phase 1: Scaffold the Plugin

1. **Create the repository/folder** with the standard structure:
   ```
   design-canvas-plugin-<id>/
   ├── package.json
   ├── tsconfig.json
   ├── tsup.config.ts
   ├── vite.config.ts
   ├── dev/
   │   ├── index.html
   │   └── harness.ts
   └── src/
       ├── index.ts      # Plugin definition + activate()
       ├── icon.svg      # Plugin icon (24x24 Fluent System Icon) — replace to customize
       └── svg.d.ts      # SVG module declaration
   ```

2. **Generate `package.json`** using the template in `references/package-template.json`:
   - `name`: `design-canvas-plugin-<id>`
   - `keywords`: must include `"design-canvas"` and `"plugin"`
   - `peerDependencies`: `"@design-canvas/toolbox": ">=0.1.0"`
   - `type`: `"module"`

3. **Generate `tsconfig.json`** from `references/tsconfig-template.json`

4. **Generate `tsup.config.ts`** from `references/tsup-template.ts`

5. **Generate `src/svg.d.ts`** (standard SVG module declaration)

6. **Generate `src/icon.svg`** — pick a contextually appropriate Fluent System Icon based on the plugin's purpose, then fetch and verify it:
   - Look at the plugin name and description and choose the most semantically relevant icon from the `@fluentui/svg-icons` set (e.g., `search` for a search plugin, `color_24_regular` for a color tool, `accessibility_24_regular` for an a11y checker, `data_trending_24_regular` for analytics).
   - If no clearly fitting icon exists, default to `puzzle_piece_24_regular`.
   ```bash
   # Replace <chosen-icon-name> with the best match, e.g. "accessibility" or "color"
   curl -sL "https://unpkg.com/@fluentui/svg-icons/icons/<chosen-icon-name>_24_regular.svg" -o src/icon.svg
   ```
   **After downloading, verify the file is a valid SVG:**
   ```bash
   # Must be non-empty and start with a valid SVG tag
   [ -s src/icon.svg ] && grep -q "<svg" src/icon.svg \
     && echo "✅ icon.svg OK" \
     || { echo "❌ icon.svg invalid or empty — falling back to puzzle_piece"; \
          curl -sL "https://unpkg.com/@fluentui/svg-icons/icons/puzzle_piece_24_regular.svg" -o src/icon.svg; }
   ```
   If the fallback is used, inform the developer which icon was chosen and suggest a better one from [fluenticons.co](https://fluenticons.co).
   > 💡 **Customize your icon:** Replace `src/icon.svg` with any 24×24 Fluent System Icon SVG. Browse the full set at [fluenticons.co](https://fluenticons.co) and fetch with:
   > ```bash
   > curl -sL "https://unpkg.com/@fluentui/svg-icons/icons/<name>_24_regular.svg" -o src/icon.svg
   > ```

### Phase 2: Define the Plugin

Every plugin exports a `PluginDefinition` object with:

```typescript
import type { PluginContext, PluginDefinition } from 'design-canvas/core';
import iconSvg from './icon.svg?raw';  // Default icon from src/icon.svg — replace the file to customize

export const myPlugin: PluginDefinition = {
  meta: {
    id: '<plugin-id>',           // kebab-case, unique
    name: '<Display Name>',      // Human-readable
    icon: iconSvg,               // Loaded from src/icon.svg — always a valid Fluent System Icon
    description: '<one-liner>',
    panel: {
      defaultSize: { width: 380, height: 480 },
      showStatusBar: true,       // optional status bar at bottom
    },
  },
  activate(ctx: PluginContext) { /* ... */ },
  deactivate() { /* cleanup */ },
  getHandoffContext() { /* optional: for cross-plugin data */ },
};
```

> 💡 **Custom icon:** Replace `src/icon.svg` with any 24×24 Fluent System Icon — no code changes needed. The `icon` field always resolves from the file, so there is no risk of a missing icon.

### Phase 3: Identify Shared Service Opportunities

**ALWAYS** check which `ctx.services` the plugin can leverage before writing custom implementations:

| Service | Access | Use When |
|---------|--------|----------|
| `ctx.services.copilot` | `.available`, `.suggest(prompt)` | Plugin can benefit from AI-generated suggestions, explanations, or fixes |
| `ctx.services.elementPicker` | `.pick(opts)`, `.onPick(cb)` | Plugin needs user to select a DOM element on the page |
| `ctx.services.notify` | `.toast(msg, level)` | Any user feedback (success, warning, info) |
| `ctx.services.clipboard` | `.copy(text)` | Any "copy to clipboard" action |
| `ctx.services.storage` | `.get(key)`, `.set(key, val)` | Persist user preferences or plugin state across sessions |
| `ctx.services.commands` | `.register(id, shortcut, fn)` | Add keyboard shortcuts for plugin actions |
| `ctx.isDark` | boolean | Adapt colors/theme to user's current theme |
| `ctx.emit(event, payload)` | — | Broadcast events other plugins or the host can listen to |
| `ctx.badge.set(count)` | — | Show a count badge on the plugin's panel tab |
| `ctx.panel.setStatus(text)` | — | Set the status bar text |
| `ctx.pluginCommands.register(name, handler)` | — | Expose commands for external invocation (postMessage / MCP) |
| `ctx.mountPoint` | HTMLElement | The container element for rendering plugin UI |

**Copilot Integration Opportunity:** If the plugin analyzes anything (performance, SEO, design, security), add an "Ask Copilot" button that sends context + findings to `ctx.services.copilot.suggest()` for AI-powered recommendations.

**Copilot Onboarding:** Always call `showCopilotOnboarding()` at the top of `activate()` to ensure users know about Copilot features:
```typescript
import { showCopilotOnboarding } from 'design-canvas/core';

showCopilotOnboarding(ctx.services.copilot, ctx.services.storage, {
  pluginName: 'My Plugin',
  isDark: ctx.isDark,
  features: ['Feature 1 description', 'Feature 2 description'],
});
```

**Plugin Commands Opportunity:** If the plugin performs any audit/analysis, expose it as a `pluginCommands` entry so MCP agents and the postMessage bridge can invoke it programmatically.

### Phase 4: Implement the UI

Plugins render into `ctx.mountPoint` (an HTMLElement inside a shadow DOM panel). Key patterns:

> **⚠️ NO PLUGIN HEADER/TITLE:** The DC panel modal already renders the plugin's `meta.name` as the panel title. NEVER render a heading (`<h1>`, `<h2>`, `<Title>`, etc.) that repeats the plugin name inside the plugin body — it is always redundant. Start your UI directly with content (tabs, cards, controls, etc.).

1. **Theme-aware rendering (MANDATORY)** — `ctx.isDark` MUST be stored in reactive state (e.g., zustand store) and used to switch themes dynamically. Never hardcode a single theme.
2. **Tab-based navigation** — use `<button>` elements with data attributes and re-render on tab switch
3. **Stateful re-render** — store state in closure variables, call a `render()` function that sets `ctx.mountPoint.innerHTML` and then calls `bindEvents()`
4. **Event delegation** — after each `innerHTML` render, query-select interactive elements and attach listeners

> **Shadow DOM constraint:** Styles injected into `document.head` won't reach the panel. All styles must be inline or injected into `ctx.mountPoint` directly.

#### Using @design-canvas/ui (React-based plugins)

For React-based plugins, install `@design-canvas/ui` as a dependency. It provides shadow-DOM-aware components:

**⚠️ CRITICAL: Theme must be reactive, not static.**

```tsx
// ❌ WRONG — hardcoded theme, won't respond to host theme changes
import { lightTheme } from "@design-canvas/ui/theme";
<DCProvider theme={lightTheme}>

// ✅ CORRECT — reactive theme from state store
import { lightTheme, darkTheme } from "@design-canvas/ui/theme";
const isDark = useStore((s) => s.isDark);
<DCProvider theme={isDark ? darkTheme : lightTheme}>
```

**Required wiring pattern (React + zustand):**

1. Add `isDark: boolean` to your state interface and store
2. Add `setIsDark(isDark: boolean): void` action
3. In `activate()`, call `useStore.getState().setIsDark(ctx.isDark ?? true)` BEFORE mounting React
4. In your root `App` component, read `useStore((s) => s.isDark)` and pass to `DCProvider`
5. Always import BOTH `lightTheme` and `darkTheme` — never just one

```tsx
// In activate():
useStore.getState().setIsDark(ctx.isDark ?? true);
root = createRoot(mountPoint);
root.render(<App />);

// In App.tsx:
import { DCProvider } from "@design-canvas/ui";
import { lightTheme, darkTheme } from "@design-canvas/ui/theme";

export const App = () => {
  const isDark = useStore((s) => s.isDark);
  return (
    <DCProvider theme={isDark ? darkTheme : lightTheme} shadowRoot={ctx.mountPoint.getRootNode() as ShadowRoot}>
      {/* ... */}
    </DCProvider>
  );
};
```

The DC components handle Fluent UI version isolation — plugins don't conflict with each other or the host page even if different Fluent versions are in use.

> **Storybook reference:** DC component docs live as `DCWrapper` stories within their Fluent counterparts (e.g., `Actions/Button/DCWrapper`, `Inputs/Input/DCWrapper`, `Layout/Card/DCWrapper`). Query MCP with the category name, not "DC Components".

### Phase 5: Register External Commands

For MCP/postMessage access, register commands:

```typescript
ctx.pluginCommands.register('my-action', async (args: unknown) => {
  const { param } = (args ?? {}) as { param?: string };
  // ... perform action ...
  return { result: 'data' };  // JSON-serializable return
});
```

### Phase 6: Dev Harness (Visual Testing)

**ALWAYS** scaffold the dev harness so the developer can visually test their plugin without publishing.

1. **Create `dev/` folder** with two files:
   - `dev/index.html` — from `references/dev-harness-index.html` (replace `<PLUGIN_NAME>` with the plugin's display name)
   - `dev/harness.ts` — from `references/dev-harness.ts` (adjust the import path if plugin entry differs from `../src/index.js`)

2. **Create `vite.config.ts`** in the project root from `references/vite-harness-config.ts`

3. **Ensure `dev:ui` script** exists in package.json (already in `references/package-template.json`)

4. **Prompt the developer to test:**

> 🧪 **Test your plugin visually!** Run `npm run dev:ui` to open the dev harness in your browser. You'll see your plugin panel rendered in a simulated Design Canvas shell with:
> - **Light/Dark toggle** — verify both themes
> - **Sample Data toggle** — inject token-styled elements into the canvas
> - **Panel open/close** — test panel lifecycle
> - **HMR** — edit source files and see changes instantly
>
> Try interacting with your plugin panel now. Once you're happy with how it looks and behaves, proceed to Build & Verify.

**The dev harness is for local development only.** The `dev/` folder and `vite.config.ts` are not included in the published `dist/` output (the `"files"` field in package.json restricts it to `dist`).

### Phase 7: Build & Verify

Run the verification script (see `references/verify-plugin.sh`) to ensure:
- Package.json has required fields
- TypeScript compiles without errors
- Build produces expected output files
- Export structure is correct
- Plugin meta has all required fields
- No accidental `document.head` style injection (shadow DOM issue)
- Plugin commands are JSON-serializable

```bash
chmod +x .github/skills/create-dc-plugin/references/verify-plugin.sh
.github/skills/create-dc-plugin/references/verify-plugin.sh
```

> 📦 **Ready to publish?** When you want to release your plugin to npm, use the `publish-dc-plugin` skill — it handles registry setup, versioning, and optional CI.

## Important Rules

- **ALWAYS** scaffold `src/icon.svg` during Phase 1 by selecting the most semantically appropriate Fluent System Icon for the plugin's purpose (e.g., `accessibility_24_regular` for a11y, `search_24_regular` for search tools). Fall back to `puzzle_piece_24_regular` if no good match exists. Import it via `import iconSvg from './icon.svg?raw'` and use it as `meta.icon`. This guarantees the plugin always has a valid icon and developers can customize it by simply replacing the file.
- **NEVER** hand-draw or invent SVG icon paths — use official **Fluent System Icons** from `@fluentui/svg-icons`. Fetch the SVG source from `https://unpkg.com/@fluentui/svg-icons/icons/<name>_<size>_regular.svg` (follow redirects with `curl -sL`). Hand-drawn stroke-based icons render distorted at small sizes and look inconsistent with the Fluent design language.
- **NEVER** use `document.head.appendChild(style)` — styles won't cross the shadow boundary
- **ALWAYS** render into `ctx.mountPoint` — this is the only reliable render target
- **ALWAYS** scaffold the `dev/` harness and prompt the developer to run `npm run dev:ui` to visually test their plugin before proceeding to build & verify
- **ALWAYS** add `data-design-canvas` attribute to any elements injected into the page body (outside the panel) so other plugins can exclude them from analysis
- **ALWAYS** clean up page-level DOM in `deactivate()`
- **ALWAYS** use the `rewriteImports` esbuild plugin in tsup to convert `design-canvas/core` → `@design-canvas/toolbox/core` (external)
- **NEVER** bundle `@design-canvas/toolbox` — it must remain external (peer dependency)
- **ALWAYS** check `ctx.services.copilot.available` before showing Copilot buttons
- **ALWAYS** make `pluginCommands` handlers return JSON-serializable data (no HTMLElements, no circular refs)
- Plugin IDs must be kebab-case and unique across the Design Canvas ecosystem
- The `keywords` array in package.json MUST include `"design-canvas"` and `"plugin"` for discoverability

## File References

- `references/package-template.json` — package.json template
- `references/tsconfig-template.json` — tsconfig.json template  
- `references/tsup-template.ts` — tsup build configuration
- `references/plugin-starter.ts` — Minimal working plugin with all services wired up
- `references/plugin-api.md` — Full PluginContext API documentation
- `references/dev-harness-index.html` — Dev harness HTML page template
- `references/dev-harness.ts` — Dev harness TypeScript entry (fake context + toolbar)
- `references/vite-harness-config.ts` — Vite config for the dev server
- `references/verify-plugin.sh` — Deterministic verification script
