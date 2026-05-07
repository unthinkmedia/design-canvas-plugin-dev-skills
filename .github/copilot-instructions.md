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

## HARD RULE: Use @design-canvas/ui for all component primitives

When the project has `@design-canvas/ui` installed (check `package.json`):
- Import ALL UI primitives from `@design-canvas/ui` — never from `@fluentui/react-components` directly
- Available components: `DCProvider`, `DCButton`, `DCInput`, `DCSelect`, `DCTextarea`, `DCCheckbox`, `DCSwitch`, `DCDialog`, `DCCard`, `DCBadge`, `DCCounterBadge`, `DCSpinner`, `DCTabList`, `DCTab`
- Available themes: `import { lightTheme, darkTheme } from "@design-canvas/ui/theme"`
- The DC components ensure shadow DOM isolation and visual consistency for Design Canvas plugins
- If the Storybook MCP server is available (`.vscode/mcp.json`), query it for component props and examples
- **Storybook structure:** DC components are documented as `DCWrapper` stories within their category (e.g., `Actions/Button/DCWrapper`, `Inputs/Input/DCWrapper`). There is NO separate "DC Components" section — look for the DCWrapper variant in each component's story file.