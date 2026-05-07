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
> | Pattern | Placement |
> |---|---|
> | Search | Top of content area |
> | Filter pills | Below search |
> | Expandable cards | Body |
> | Bulk action (Re-scan) | Footer, right-aligned |
>
> **Custom:** axe-core scan results, WCAG rule details, element highlighting
>
> Does this look right?

Wait for the user to confirm or adjust before building.

### 2. Check the Codebase

Before building, look at:

- `package.json` — what component library is available? (Fluent, MUI, Radix, native, custom)
- Existing files in `src/` — how are similar surfaces structured in this project?
- Existing components — are there shared components you should reuse?

Match the project's existing conventions. Don't introduce new libraries or patterns that conflict with what's already there.

### 3. Read Relevant Patterns

For each common pattern in your plan, read the corresponding file in
`.github/patterns/` (shared pattern directory at the repo root). Follow the guidance there.

Pattern files describe:
- Where the pattern goes (placement)
- What it must have (requirements)
- What it must NOT do (anti-patterns)
- A code example from this project

If no pattern file exists for something, build it using your best judgment
and the project's existing conventions.

### 4. Build

Build the surface. The body content is yours to create freely — make it
good. But for every common pattern you declared in the plan, follow the
pattern file's guidance exactly.

### 5. Validate

After building, run the validators:

```bash
node .github/skills/surface-composer/scripts/verify.cjs <path-to-built-file>
```

If any check fails, fix it before presenting the result to the user.
The validator checks only the strict constraints from pattern files —
it does not judge the generative body content.

## Important

- The plan is mandatory. Never skip it.
- Pattern files are guidance for strict placement. The agent MUST follow them.
- The body area is fully creative. No pattern file governs it.
- When in doubt about a convention, look at existing code in the project first.
- If the user says "save this as a pattern," delegate to the **pattern-registry** skill
  to extract and save it to `.github/patterns/`. Surface Composer reads patterns but does not write them.
