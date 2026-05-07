---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Empty State

## Placement
Centered vertically and horizontally in the content area where items
would normally appear. Replaces the list/grid/content when there's
nothing to show.

## Requirements
- A short message explaining why it's empty ("No results found", "No element selected", "Run a scan to see results")
- Optional: an icon above the message (subtle, not oversized)
- Optional: a single CTA button if there's an obvious next action ("Run Scan", "Pick Element")
- The message should suggest what the user can do — not just state the emptiness

## Anti-patterns
- Don't show empty state AND a partial list at the same time
- Don't use empty state for loading (use a spinner/skeleton instead)
- Don't make the empty state icon larger than 48px — it shouldn't dominate
- Don't use generic messages like "Nothing here" — be specific to context

## Example
```tsx
<div className="empty-state">
  <SearchIcon className="empty-icon" />
  <p>No checks match your search</p>
</div>
```

```css
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 16px;
  color: var(--colorNeutralForeground3);
  gap: 8px;
}
.empty-icon {
  font-size: 32px;
}
```
