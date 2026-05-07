---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - element-picker
  - severity-badges
---

# Page Overlay / Highlight

## Placement
On the target page itself — not inside the plugin panel. The overlay is
rendered as a fixed/absolute positioned layer over the viewport.

## Requirements
- Overlay container is `position: fixed; inset: 0; pointer-events: none` (doesn't block page interaction by default)
- Highlight boxes use colored borders (2px solid) with a semi-transparent fill
- Each highlight box shows a small label (element tag/class) at the top-left corner
- Labels have a solid background so they're readable over any page content
- The overlay must be removable — a clear/dismiss action in the panel
- In pick mode, `pointer-events` switches to `auto` to capture clicks
- Highlight colors should be consistent: blue for selection, red for errors, green for pass
- Use `z-index` high enough to sit above page content but below the panel itself

## Anti-patterns
- Don't render highlights as part of the page DOM — use a separate overlay layer
- Don't leave orphaned highlights when the panel closes or data refreshes
- Don't use opacity on the highlight boxes so low that they're invisible on dark backgrounds
- Don't capture pointer events when not in pick mode — the user should still be able to interact with the page

## Example
```tsx
<div className="page-overlay" style={{ pointerEvents: isPicking ? "auto" : "none" }}>
  {highlights.map((h) => (
    <div
      key={h.id}
      className={`highlight-box highlight-${h.type}`}
      style={{
        top: h.rect.top,
        left: h.rect.left,
        width: h.rect.width,
        height: h.rect.height,
      }}
    >
      <span className="highlight-label">{h.label}</span>
    </div>
  ))}
</div>
```

```css
.page-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
}
.highlight-box {
  position: absolute;
  border: 2px solid var(--colorBrandStroke1);
  background: rgba(0, 120, 212, 0.08);
}
.highlight-label {
  position: absolute;
  top: -20px;
  left: 0;
  font-size: 10px;
  padding: 1px 4px;
  background: var(--colorBrandBackground);
  color: var(--colorNeutralForegroundOnBrand);
  border-radius: 2px;
  white-space: nowrap;
}
```
