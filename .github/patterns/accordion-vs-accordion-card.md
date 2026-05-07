---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Accordion vs Accordion Card

## When to Choose

| Criterion | Accordion | Accordion Card |
|---|---|---|
| Visual containment | No border/card chrome — sections separated by dividers only | Each section wrapped in a card with border and background |
| Content density | High — many items stacked tightly (10+ sections, nav menus, FAQ lists) | Low to medium — 3–8 grouped content chunks |
| Hierarchy level | Top-level page structure or deeply nested sub-sections | Mid-level grouping (e.g., token categories, settings groups) |
| Standalone meaning | Sections are part of a single list/flow | Each section is a self-contained unit (can be reordered, removed) |
| Mutual exclusion | Optional — accordion behavior (one open at a time) is more common | Rare — cards are independently expandable |

**Rule of thumb:** If the expanded section "belongs to a card" visually (has a distinct boundary, could be dragged/moved, or sits in a grid), use **Accordion Card**. If sections are just stacked rows in a continuous list, use **Accordion**.

## Placement

- **Accordion:** Inside scrollable content areas as a flat list. Each header is a full-width clickable row separated by 1px dividers.
- **Accordion Card:** Inside scrollable content areas as a vertical stack with gap spacing between cards. Each card has its own border/background.

## Requirements

### Both
- `aria-expanded` on the trigger element
- Keyboard accessible: Enter and Space toggle
- Chevron or disclosure indicator showing open/closed state
- Smooth transition (150–200ms) on expand/collapse

### Accordion (plain)
- No outer card wrapper — headers sit flush in the parent container
- Divider line (`1px solid colorNeutralStroke2`) between items
- Headers use transparent background; hover shows `colorNeutralBackground1Hover`
- Supports mutual exclusion mode (expanding one collapses siblings)

### Accordion Card
- Outer `Card` component provides border, border-radius, and background
- Header has distinct background (`colorNeutralBackground3`)
- Expanded body separated from header by a subtle top border
- Each card is independently expandable (no mutual exclusion by default)
- Supports `count`, `headerExtra` (badges, actions) in the header row

## Anti-patterns
- Don't use Accordion Card for 10+ sections — the card chrome creates too much visual weight; use plain Accordion
- Don't use plain Accordion when sections need individual actions (delete, reorder) in the header — use Accordion Card which has `headerExtra` slot
- Don't mix both styles in the same content area
- Don't nest Accordions inside Accordion Cards (or vice versa) beyond one level
- Don't put Accordion Cards inside a parent Card — results in double-border nesting

## Example (with @design-canvas/ui)

### Accordion Card (grouped content with card chrome)
```tsx
import { DCAccordionCard } from "@design-canvas/ui";

<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
  <DCAccordionCard title="Colors" count={12} defaultExpanded>
    {/* Token list content */}
  </DCAccordionCard>
  <DCAccordionCard title="Typography" count={5}>
    {/* Token list content */}
  </DCAccordionCard>
</div>
```

### Accordion (flat collapsible list, no card chrome)
```tsx
<div role="list" style={{ borderTop: "1px solid var(--colorNeutralStroke2)" }}>
  {sections.map((section) => (
    <div key={section.id} role="listitem">
      <button
        aria-expanded={openId === section.id}
        onClick={() => toggle(section.id)}
        style={{
          width: "100%",
          padding: "10px 12px",
          border: "none",
          borderBottom: "1px solid var(--colorNeutralStroke2)",
          background: "transparent",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <ChevronIcon expanded={openId === section.id} />
        <span>{section.title}</span>
      </button>
      {openId === section.id && (
        <div style={{ padding: "8px 12px 12px" }}>{section.content}</div>
      )}
    </div>
  ))}
</div>
```

## Example (vanilla)

### Accordion Card
```tsx
<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
  <div style={{ border: "1px solid #e0e0e0", borderRadius: "4px", overflow: "hidden" }}>
    <button
      aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}
      style={{ width: "100%", padding: "10px 12px", background: "#f5f5f5", border: "none", cursor: "pointer" }}
    >
      ▶ Colors (12)
    </button>
    {expanded && <div style={{ padding: "8px 12px", borderTop: "1px solid #e0e0e0" }}>...</div>}
  </div>
</div>
```

### Accordion
```tsx
<div>
  <button
    aria-expanded={open}
    onClick={() => setOpen(!open)}
    style={{ width: "100%", padding: "10px 12px", background: "transparent", border: "none", borderBottom: "1px solid #e0e0e0", cursor: "pointer" }}
  >
    ▶ Section Title
  </button>
  {open && <div style={{ padding: "8px 12px" }}>...</div>}
</div>
```
