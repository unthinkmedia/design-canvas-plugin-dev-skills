---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - severity-badges
---

# Summary Counter Bar

## Placement
Below tabs (if tabs exist). Otherwise, at the top of the body area,
above the scrollable content. Always pinned — does not scroll with the list.

## Requirements
- Horizontal flex row of counters
- Each counter: prominent number + small label below (or beside)
- First counter is always "Total" and shows the unfiltered count
- Remaining counters correspond to severity or category breakdowns
- Optionally color-coded to match severity badge colors
- Optionally clickable — clicking a counter filters the list below to that category
- If clickable, show active/selected state and use `role="tablist"` + `role="tab"`
- The bar has a bottom border or subtle background to visually separate it from content

## Anti-patterns
- Don't show more than 5-6 counters — summarize further if needed
- Don't omit the "Total" counter
- Don't let the counter bar scroll horizontally — reduce counter count instead
- Don't use large font for labels — only the number should be prominent

## Example
```tsx
<div className="summary-bar" role="tablist">
  {counters.map(({ label, count, severity, active }) => (
    <button
      key={label}
      role="tab"
      aria-selected={active}
      className={`summary-counter ${active ? "active" : ""}`}
      onClick={() => onFilter(label)}
    >
      <span className={`counter-number severity-${severity}`}>{count}</span>
      <span className="counter-label">{label}</span>
    </button>
  ))}
</div>
```

```css
.summary-bar {
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--colorNeutralStroke1);
  flex-shrink: 0;
}
.summary-counter {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  border: none;
  background: none;
  cursor: pointer;
}
.summary-counter.active {
  border-bottom: 2px solid var(--colorBrandForeground1);
}
```
