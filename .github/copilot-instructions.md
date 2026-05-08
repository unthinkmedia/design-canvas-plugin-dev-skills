# Copilot Instructions

## HARD RULE: Use surface-composer for all UI work

When asked to build, create, or add any UI surface — including pages, panels, views, dialogs, wizards, modals, or components with layout — you MUST read and follow the **surface-composer** skill at `.github/skills/surface-composer/SKILL.md` before writing any code.

This means:
1. Read the skill file first
2. Propose a plan table and wait for confirmation
3. Check `.github/patterns/` for applicable patterns
4. Build following the plan
5. Run the validator

Never skip directly to coding UI.

## HARD RULE: @design-canvas/ui is the runtime source of truth

The `@design-canvas/ui` library owns the canonical token values and component APIs for this project.

### Token authority chain
1. **@design-canvas/ui theme** (`lightTheme` / `darkTheme`) — the runtime source of truth for all token values
2. **Storybook MCP** — the live prop API for all DC components; authoritative over inline examples in pattern files
3. **Pattern files** — reference tokens by Fluent semantic name (e.g., `tokens.colorBrandBackground`), never by hex value
4. **DESIGN.md** — documents only plugin-specific compositions; references tokens by name, never contains hex values

### Component imports
- Import ALL UI primitives from `@design-canvas/ui` — never from `@fluentui/react-components` directly
- Available DC wrappers: `DCProvider`, `DCButton`, `DCCompoundButton`, `DCToggleButton`, `DCInput`, `DCSelect`, `DCTextarea`, `DCCheckbox`, `DCSwitch`, `DCDialog`, `DCCard`, `DCBadge`, `DCCounterBadge`, `DCSpinner`, `DCTabList`, `DCTab`, `DCAccordionCard`, `DCAvatar`, `DCDivider`, `DCElementPicker`, `DCField`, `DCLink`, `DCMenu`, `DCMenuTrigger`, `DCMenuPopover`, `DCMenuList`, `DCMenuItem`, `DCMenuItemCheckbox`, `DCMenuItemRadio`, `DCMenuGroup`, `DCMenuGroupHeader`, `DCMenuDivider`, `DCTooltip`
- Available themes: `import { lightTheme, darkTheme } from "@design-canvas/ui/theme"`

### Fluent-direct allowlist (no DC wrapper exists)
These components may be imported directly from `@fluentui/react-components`:
- `Tree`, `TreeItem`, `TreeItemLayout` — hierarchical data display
- `makeStyles`, `mergeClasses`, `tokens` — styling utilities

All other Fluent imports are PROHIBITED. If you need a component not on this list, check whether a DC wrapper exists first via Storybook MCP.

### Storybook MCP integration
- If the Storybook MCP server is available (`.vscode/mcp.json`), query it for component props and examples
- **Storybook is authoritative for component API** — if a pattern file's inline example conflicts with Storybook docs, Storybook wins
- **Storybook structure:** DC components are documented as `DCWrapper` stories within their category (e.g., `Actions/Button/DCWrapper`, `Inputs/Input/DCWrapper`). There is NO separate "DC Components" section — look for the DCWrapper variant in each component's story file.

### DESIGN.md scope — plugin compositions only
- DESIGN.md documents **only** plugin-specific visual compositions (custom elements with no DC wrapper)
- It does NOT contain token values — those live in `@design-canvas/ui/theme` at runtime
- Compositions reference tokens by semantic name (e.g., `tokens.colorBrandBackground`), never hex values
- For standard DC components (buttons, cards, badges, tabs, inputs), use the DC wrapper directly — they are NOT in DESIGN.md
- Only add a composition to DESIGN.md when you create a custom visual element that combines multiple tokens in a way unique to this plugin

## HARD RULE: Every project must have a .gitignore

When scaffolding or initializing a new plugin, project, or repository, you MUST create a `.gitignore` file at the project root before committing any code.

At a minimum, the `.gitignore` must include:
```
node_modules/
dist/
*.tsbuildinfo
.env
.env.*
!.env.example
```

If the project uses additional tooling, extend the `.gitignore` with the appropriate entries (e.g., `.turbo/`, `coverage/`, `.vscode/` settings that are user-specific). Never commit `node_modules/`, build artifacts, or secret files.

## HARD RULE: Keep the README up to date with every change

Whenever you add, remove, or modify functionality — including new skills, patterns, rules, configurations, or copilot-instructions — you MUST update `README.md` at the repository root to reflect the change before considering the task complete.

This includes:
- Adding or removing sections that describe new capabilities, rules, or workflows
- Updating any referenced file paths, component lists, or configuration details that have changed
- Ensuring the README accurately describes the current state of the repository

If no `README.md` exists yet, create one that documents the purpose of the repository, its structure, and how to use it.

The README is the first thing contributors and consumers see — it must never be stale.