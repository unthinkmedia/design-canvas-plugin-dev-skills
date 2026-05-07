---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Filter Pills

## Placement
Directly below search (if search exists). Otherwise, first child of the
scrollable content area.

Always a horizontal row. Never vertical. Never inside a dropdown.

## Requirements
- An "All" pill is always present and selected by default
- Selecting "All" clears any active category filter
- Only one pill active at a time (single-select) unless explicitly multi-select
- Active pill has a visually distinct style (filled vs. outline, or highlight color)
- If pills overflow the container width, use horizontal scroll — not wrapping

## Anti-patterns
- Don't use a dropdown/select for category filtering when there are fewer than 8 categories
- Don't hide the "All" option — it must always be visible and first
- Don't use pills for actions (that's a toolbar) — pills are for filtering only

## Example (with @design-canvas/ui)

**Storybook:** `actions-button--dcwrapper` — query Storybook MCP for full `DCButton` props.

```tsx
import { DCButton } from "@design-canvas/ui";

<div role="group" aria-label="Filter by category" className="filter-pills">
  {["All", ...categories].map(cat => (
    <DCButton
      key={cat}
      appearance={active === cat ? "primary" : "outline"}
      size="small"
      aria-pressed={active === cat}
      onClick={() => setActive(cat)}
    >
      {cat}
    </DCButton>
  ))}
</div>
```

## Example (vanilla)
```tsx
<div role="group" aria-label="Filter by category" className="filter-pills">
  {["All", ...categories].map(cat => (
    <Button
      key={cat}
      appearance={active === cat ? "primary" : "outline"}
      aria-pressed={active === cat}
      onClick={() => setActive(cat)}
      size="small"
    >
      {cat}
    </Button>
  ))}
</div>
```
