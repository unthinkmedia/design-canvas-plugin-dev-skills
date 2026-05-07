---
name: surface-composer
description: >
  Enforces consistent layout and interaction patterns when building UI.
  Use this skill whenever the user asks to build a page, panel, view, dialog,
  or any UI surface. Also use when they say "make a plugin", "build a settings page",
  "create a dashboard", or describe any UI they want constructed. The skill ensures
  common patterns (search, filtering, action buttons, element selection) are placed
  consistently across all surfaces — even when the body content is fully custom.
---

# Surface Composer

You help build UI surfaces with consistent layout and interaction patterns.
The body content is always generative and creative. But common services —
search, filtering, action bars, status indicators — must be placed and
structured the same way every time.

## Your Workflow

### 1. Plan Before Building

When the user describes what they want, DO NOT start coding immediately.

First, propose a plan:

- **Surface type:** What are we building? (page, panel, dialog, wizard, etc.)
- **Common patterns:** Which interaction patterns from `patterns/` apply?
- **Custom content:** What's unique to this surface — the generative part?

Present this as a short table:

> **Plan:**
> | Pattern | Tier | Placement |
> |---|---|---|
> | Search | primitive | Top of content area |
> | Filter pills | primitive | Below search |
> | Expandable cards | recipe | Body |
> | Action footer | recipe | Footer, right-aligned |
>
> **Custom:** axe-core scan results, WCAG rule details, element highlighting
>
> Does this look right?

Wait for the user to confirm or adjust before building.

### 2. Discover Available Components (MANDATORY)

**If the Storybook MCP server is configured** (check `.vscode/mcp.json` for a `storybook` entry):

1. Call `list-all-documentation` to get the full component manifest
2. For each pattern in your plan, call `get-component-info` to get exact props, slots, and examples
3. Use the MCP-returned component signatures as the canonical API — do NOT guess props

This step is NOT optional when MCP is available. It replaces manual pattern file reading for component API details.

**If MCP is NOT available**, fall back to:

- `package.json` — what component library is available?
- Existing files in `src/` — how are similar surfaces structured?
- Shared components — anything reusable already built?

**If the project uses `@design-canvas/ui`:** Import all UI primitives from `@design-canvas/ui` (e.g., `DCButton`, `DCInput`, `DCDialog`, `DCTabList`, `DCBadge`, `DCSpinner`, `DCCard`, `DCSelect`, `DCSwitch`, `DCCheckbox`, `DCProvider`). Do NOT import directly from `@fluentui/react-components` — the DC wrappers ensure visual consistency and shadow DOM isolation.

> **Storybook lookup:** DC component docs are co-located with their Fluent counterparts (not in a separate "DC Components" section). Look for the `DCWrapper` story variant within each category — e.g., `Actions/Button/DCWrapper`, `Inputs/Input/DCWrapper`, `Layout/Card/DCWrapper`, `Feedback/Dialog/DCWrapper`, `Feedback/Spinner/DCWrapper`, `DataDisplay/Badge/DCWrapper`, `Navigation/TabList/DCWrapper`, `Inputs/Checkbox/DCWrapper`, `Inputs/Switch/DCWrapper`, `Inputs/Select/DCWrapper`. DCProvider lives at `Utilities/DCProvider`.

### 3. Read Relevant Patterns

For each common pattern in your plan, read the corresponding file in
`.github/patterns/` (shared pattern directory at the repo root).

Pattern files now include YAML frontmatter with metadata:
```yaml
---
tier: primitive | recipe    # Primitive = single component, Recipe = composition
version: 1                  # Increments on breaking changes
since: 2026-05-07          # When this version was introduced
status: stable | deprecated # Deprecated patterns include migration notes
composedOf:                 # Recipes list which primitives they use
  - search
  - filter-pills
---
```

**For recipes:** Check that ALL composed primitives are also followed.
A recipe validator will fail if its constituent primitives are violated.

**For deprecated patterns:** The file will contain a `## Migration` section.
Follow the migration guidance instead of the deprecated example.

### 4. Build

Build the surface. The body content is yours to create freely — make it
good. But for every common pattern you declared in the plan, follow the
pattern file's guidance exactly.

**Import rules:**
- If `@design-canvas/ui` is installed → use DC components exclusively
- If MCP returned component info → use the exact prop signatures from MCP
- If neither → use whatever library the project already uses

### 5. Validate

After building, run the validators:

```bash
node .github/skills/surface-composer/scripts/verify.cjs <path-to-built-file>
```

If any check fails, fix it before presenting the result to the user.
The validator checks only the strict constraints from pattern files —
it does not judge the generative body content.

**MCP cross-check:** If MCP was used in Step 2, verify that every imported
component matches a component listed in the MCP manifest. If you imported
a component that MCP doesn't know about, you may be using a stale or
non-existent API.

## Important

- The plan is mandatory. Never skip it.
- Pattern files are guidance for strict placement. The agent MUST follow them.
- The body area is fully creative. No pattern file governs it.
- When in doubt about a convention, look at existing code in the project first.
- If the user says "save this as a pattern," delegate to the **pattern-registry** skill
  to extract and save it to `.github/patterns/`. Surface Composer reads patterns but does not write them.
- **MCP is the preferred source for component APIs** — pattern .md files describe layout/placement rules,
  MCP provides live component signatures. Use both together.
- **Recipe patterns depend on primitives** — when using a recipe, verify that all its
  `composedOf` primitives are also correctly implemented.
- **Deprecated patterns** (status: deprecated) must not be used. Check the `## Migration` section for the replacement.
