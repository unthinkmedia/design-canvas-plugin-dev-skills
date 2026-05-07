---
tier: recipe
version: 1
since: 2026-05-07
status: stable
---

# Expandable Cards

## Placement
In the scrollable body area, as a list. Each card is one item in a
vertical stack.

## Requirements
- Collapsed state shows: status icon + summary text + trailing chevron
- Expanded state shows: full detail content below the summary row
- Chevron points right when collapsed, down when expanded
- Click anywhere on the collapsed row to expand (not just the chevron)
- `aria-expanded` on the clickable row element
- Keyboard accessible: Enter and Space toggle expand/collapse
- Animation on expand/collapse (150ms ease, height transition or similar)

## Preferred Component

If `@design-canvas/ui` is available, use `DCAccordionCard` instead of building custom expandable card markup.

**Storybook:** `datadisplay-accordioncard`

```tsx
import { DCAccordionCard, DCBadge } from "@design-canvas/ui";

<DCAccordionCard
  title="Colors"
  count={12}
  headerExtra={<DCBadge color="warning" size="small">2 conflicts</DCBadge>}
  defaultExpanded
>
  {/* Expanded content */}
</DCAccordionCard>
```

Props: `title`, `count`, `headerExtra`, `expanded`, `defaultExpanded`, `onToggle`, `className`.
Handles chevron rotation, `aria-expanded`, keyboard toggle, and card chrome automatically.
Fall back to the manual example below only if the pattern component is unavailable.

See also: [Accordion vs Accordion Card](accordion-vs-accordion-card.md) for when to use this vs plain accordion.

## Anti-patterns
- Don't nest expandable cards inside other expandable cards
- Don't auto-expand cards on load — all start collapsed
- Don't put interactive elements (buttons, links) in the collapsed summary row
  that would conflict with the expand click target
- Don't use accordion behavior (expanding one collapses others) unless explicitly requested

## Example (fallback)
```tsx
<div
  role="button"
  tabIndex={0}
  aria-expanded={isOpen}
  onClick={() => setIsOpen(!isOpen)}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") setIsOpen(!isOpen);
  }}
  className="card-header"
>
  <StatusBadge severity={item.severity} />
  <span className="card-summary">{item.title}</span>
  <ChevronIcon direction={isOpen ? "down" : "right"} />
</div>
{isOpen && (
  <div className="card-detail">
    {/* detail content */}
  </div>
)}
```
