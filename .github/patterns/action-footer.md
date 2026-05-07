---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - export
---

# Action Footer

## Placement
Pinned to the bottom of the surface. Never scrolls with content.
Always full-width within the panel/page.

## Requirements
- Primary action button is right-aligned
- Secondary actions are left-aligned
- Use the project's Button component
- Primary action uses `appearance="primary"`
- Destructive actions use `appearance="primary"` with danger/red color — never place them on the left
- There is always visual separation (border-top or shadow) between footer and scrollable content

## Layout
```
[ Secondary actions ...         ]  [ Primary action ]
```

If there's only one action, it goes right-aligned.

## Anti-patterns
- Don't put the primary action on the left
- Don't mix footer actions with body content (the footer is its own container)
- Don't use links for primary actions — always buttons
- Don't have more than 3 buttons in the footer without grouping
- Don't omit `flex-direction: row` — parent containers (e.g. Fluent `DialogActions`) may impose column layout
- Don't put a custom `<footer>` inside `DialogContent` — Fluent's `DialogBody` grid layout will force it into a column. Use `DialogActions` instead.
- Don't use `height: '100%'` on the panel root when the parent (`DialogContent`, generic `<div>`) has no fixed height — the footer will overflow off-screen. Use `maxHeight` (e.g. `60vh`) or ensure the parent provides a constrained height context so `flex-shrink: 0` on the footer can actually pin it.

## Fluent Dialog Exception

When the surface is a Fluent `Dialog`, **do not** build a custom `<footer>`
inside the component. Instead, place action buttons in the `<DialogActions>` slot,
which Fluent renders as a horizontal row pinned at the bottom.

- Lift action state (run, reset, loading) into a custom hook or parent so
  `DialogActions` can wire the buttons directly.
- Order: secondary actions first, then `Close` (via `DialogTrigger`), then primary action last (right-most).

```tsx
<DialogActions>
  <Button appearance="subtle" icon={<ResetIcon />} onClick={reset}>Reset</Button>
  <DialogTrigger disableButtonEnhancement>
    <Button appearance="secondary">Close</Button>
  </DialogTrigger>
  <Button appearance="primary" icon={<PlayIcon />} onClick={run}>Run All</Button>
</DialogActions>
```

## Example (with @design-canvas/ui)
```tsx
import { DCButton } from "@design-canvas/ui";

<footer className="action-footer">
  <div className="footer-secondary">
    <DCButton appearance="subtle" icon={<ExportIcon />}>Export MD</DCButton>
  </div>
  <div className="footer-primary">
    <DCButton appearance="primary" icon={<PlayIcon />}>Run All</DCButton>
  </div>
</footer>
```

## Example (vanilla)
```tsx
<footer className="action-footer">
  <div className="footer-secondary">
    <Button appearance="subtle" icon={<ExportIcon />}>Export MD</Button>
  </div>
  <div className="footer-primary">
    <Button appearance="primary" icon={<PlayIcon />}>Run All</Button>
  </div>
</footer>
```

```css
.action-footer {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  border-top: 1px solid var(--colorNeutralStroke1);
  flex-shrink: 0;
}
.footer-secondary,
.footer-primary {
  display: flex;
  flex-direction: row;
  gap: 8px;
  align-items: center;
}
```
