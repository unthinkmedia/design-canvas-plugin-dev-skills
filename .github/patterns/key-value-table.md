---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - copy-action
  - color-swatch
---

# Key-Value Property Table

## Placement
In the body area, typically inside an expanded card, a detail panel,
or as the main content of an inspect/detail view.

## Requirements
- Two columns: property name (left), value (right)
- Property names are visually muted (smaller weight, neutral color, or monospace font)
- Values are standard weight, may include inline elements (color swatches, badges, links)
- Rows have consistent vertical spacing
- Optionally groupable with section headers (bold divider rows)
- Optionally copyable per value (show copy button on hover)
- Use a `<dl>`, `<table>`, or consistent flex layout — not ad-hoc divs

## Anti-patterns
- Don't use a full data grid component for simple label/value pairs
- Don't alternate row colors (zebra striping) — this isn't tabular data
- Don't truncate property names — truncate values if needed
- Don't mix key-value pairs with other content types in the same container

## Example
```tsx
<dl className="kv-table">
  <div className="kv-row">
    <dt>display</dt>
    <dd>block</dd>
  </div>
  <div className="kv-row">
    <dt>position</dt>
    <dd>static</dd>
  </div>
  <div className="kv-row">
    <dt>width</dt>
    <dd>269.023px</dd>
  </div>
</dl>
```

```css
.kv-table {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 8px 16px;
}
.kv-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}
.kv-row dt {
  color: var(--colorNeutralForeground3);
  font-family: monospace;
  font-size: 12px;
  min-width: 120px;
}
.kv-row dd {
  margin: 0;
  font-size: 12px;
  text-align: right;
}
```
