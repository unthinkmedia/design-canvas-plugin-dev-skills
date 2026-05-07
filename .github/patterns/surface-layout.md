---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - action-footer
---

# Surface Layout

## Purpose
Defines the fixed-header, scrollable-body, fixed-footer scaffold that ALL
plugin surfaces must follow. This is the outermost structural contract —
individual patterns (tabs, search, footers) nest inside these zones.

## Zones

```
┌─────────────────────────────────┐
│  HEADER (fixed, never scrolls)  │  ← flex-shrink: 0
├─────────────────────────────────┤
│                                 │
│  BODY (scrollable)              │  ← flex: 1; overflow-y: auto
│                                 │
├─────────────────────────────────┤
│  FOOTER (fixed, never scrolls)  │  ← flex-shrink: 0
└─────────────────────────────────┘
```

## Requirements

### Container
- The surface root must be `display: flex; flex-direction: column`
- Height must be constrained (e.g., `height: 100%` with a parent that provides bounds, or `max-height: <value>`)
- Never rely on content height to determine the root — the root constrains the content

### Header
- `flex-shrink: 0` — header never collapses when body overflows
- Header does NOT scroll — it is always visible regardless of body content length
- Contains: plugin title (if not provided by the host modal), toolbar/mode-switcher, tabs, summary-counter-bar
- The DC panel shell already renders the plugin name — do NOT add a redundant `<h1>` title (see create-dc-plugin SKILL Phase 4)

### Body
- `flex: 1; overflow-y: auto` — takes remaining space and scrolls internally
- All scrollable content (cards, lists, trees, forms) lives here
- Never set `overflow: hidden` on the body — content must be reachable

### Footer
- `flex-shrink: 0` — footer never collapses
- Footer does NOT scroll — it is always pinned at the bottom
- Contains: action buttons per the `action-footer` pattern
- Visual separation from body (border-top or shadow) is mandatory
- If no footer actions exist, omit the footer entirely — do not render an empty container

## Anti-patterns
- Don't put `overflow-y: auto` on the root — only the body scrolls
- Don't use `position: fixed` or `position: absolute` for the footer inside a flex column — `flex-shrink: 0` handles pinning naturally
- Don't nest a scrollable body inside another scrollable container (double scroll)
- Don't set `height: 100%` on the root when the parent has no height constraint — the footer will overflow off-screen
- Don't place action buttons in the header — they belong in the footer (exception: a single contextual icon-button like element picker)
- Don't render a plugin-name heading inside the body — the panel modal provides the title

## Implementation

### React + makeStyles
```tsx
const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  header: {
    flexShrink: 0,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
  },
  body: {
    flex: 1,
    overflowY: 'auto',
    padding: tokens.spacingHorizontalM,
  },
  footer: {
    flexShrink: 0,
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
    display: 'flex',
    justifyContent: 'flex-end',
    gap: tokens.spacingHorizontalS,
  },
});
```

### Vanilla (non-React plugins)
```css
.plugin-root {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.plugin-header {
  flex-shrink: 0;
  border-bottom: 1px solid var(--colorNeutralStroke2);
  padding: var(--spacingVerticalS) var(--spacingHorizontalM);
}
.plugin-body {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacingHorizontalM);
}
.plugin-footer {
  flex-shrink: 0;
  border-top: 1px solid var(--colorNeutralStroke2);
  padding: var(--spacingVerticalS) var(--spacingHorizontalM);
  display: flex;
  justify-content: flex-end;
  gap: var(--spacingHorizontalS);
}
```

## Fluent Dialog Exception

When the surface is a Fluent `Dialog`, the scaffold is provided by
`DialogSurface` → `DialogBody` → `DialogContent` + `DialogActions`.
Do NOT create your own flex column — Fluent's grid layout handles header/body/footer.
The footer becomes `<DialogActions>` (see `action-footer` pattern).
