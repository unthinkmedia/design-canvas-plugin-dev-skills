# Pattern Conventions

These conventions apply to ALL pattern files in this directory.

## Token References

- **Always** use Fluent semantic token names: `tokens.colorBrandBackground`, `tokens.spacingHorizontalM`
- **Never** use hex values (`#0078d4`) or pixel literals (`16px`) when a token exists
- When writing CSS variables in examples, use the Fluent CSS variable form: `var(--colorBrandBackground)`
- The runtime theme is provided by `@design-canvas/ui` and adapts to the host environment (VS Code theme, light/dark mode)
- For plugin-specific compositions (drop-zone, filter-pill, token-swatch, etc.), check DESIGN.md for the canonical token combination

## DESIGN.md Role

DESIGN.md documents **only custom visual compositions** unique to this plugin — elements that combine
multiple tokens in ways not covered by a DC wrapper component. It does NOT contain token value definitions.

- Standard DC components (buttons, cards, badges) are NOT in DESIGN.md — use the wrapper directly
- If you create a new custom visual element, add it to DESIGN.md's `components:` section
- Reference tokens by semantic name (`tokens.colorBrandBackground`), never by hex value

## Component API in Patterns

Pattern files define **placement, structure, and constraints** — not component API details.

For DC components:
- Reference the component by name and its Storybook story ID
- Do NOT enumerate props inline — Storybook MCP is authoritative for props
- Include a minimal usage snippet showing placement context only
- Add "See Storybook: `<story-id>`" so the agent fetches live docs at build time

For custom compositions (no DC wrapper):
- Include a full example since there's no Storybook doc to defer to
- Use `tokens.xxx` references, never hardcoded values

## Fluent-Direct Allowlist

These Fluent components have no DC wrapper and may be imported directly:
- `Tree`, `TreeItem`, `TreeItemLayout` — hierarchical data
- `makeStyles`, `mergeClasses`, `tokens` — styling utilities

Pattern examples using these components should import from `@fluentui/react-components`.
All other Fluent components MUST use the `DC*` wrapper from `@design-canvas/ui`.

## Pattern Tiers

- **primitive** — A single interaction or component with strict placement rules
- **recipe** — A composition of multiple primitives (must list `composedOf` in frontmatter)

## Storybook Story IDs

Every pattern that maps to a DC component MUST include a `**Storybook:**` reference
with the story ID. This enables automated cross-checking between pattern constraints
and the live component API.
