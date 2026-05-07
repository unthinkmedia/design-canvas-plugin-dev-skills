---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Element Picker

## Placement
Trigger button lives in the header action area, before window controls.
Never in the body, footer, or toolbar.

## Requirements
- A toggle button that enters/exits "pick mode"
- Active state is visually obvious (filled background, colored border, or indicator dot)
- When active, hovering over the target page highlights elements with an overlay box
- Clicking an element selects it and exits pick mode
- Selected element is displayed as a breadcrumb DOM path (`div > ul.list > li > span.label`)
- The breadcrumb appears below the header or at the top of the body area
- Button must have `aria-label="Pick element"` and `aria-pressed` reflecting the toggle state

## Preferred Component

Use `DCElementPicker` from `@design-canvas/ui`.

**Storybook:** `patterns-elementpicker` — query Storybook MCP for current props and usage examples.

Handles toggle state, overlay highlighting, auto-exit on selection, and breadcrumb display.
Fall back to the manual example below only if the DC component is unavailable.

## Anti-patterns
- Don't leave pick mode active after selection — always auto-exit
- Don't use a dropdown or menu for element selection — it's a direct page interaction
- Don't place the pick button in the body or footer
- Don't show the full DOM path with IDs and classes by default — keep it short, expand on hover/click

## Example (fallback)
```tsx
<Button
  appearance={isPicking ? "primary" : "subtle"}
  aria-label="Pick element"
  aria-pressed={isPicking}
  icon={<CursorClickIcon />}
  onClick={() => setIsPicking(!isPicking)}
>
  Pick
</Button>

{selectedElement && (
  <div className="element-breadcrumb">
    <code>{selectedElement.path}</code>
  </div>
)}
```
