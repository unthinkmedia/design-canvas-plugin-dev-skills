---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - toolbar-mode-switcher
---

# Comparison View

Two modes for comparing before/after or A/B states.

## Modes

### Side-by-Side
Two panels rendered horizontally. Each panel is independent and scrollable.

### Slider Overlay
Both states overlap in one viewport. A draggable vertical divider reveals
one side vs the other. Drag left to see more of B, right to see more of A.

## Placement
Main body content area. Takes the full available width and height.
Search and filter pills (if present) go above it.

## Requirements
- A toggle to switch between side-by-side and slider modes
- Side-by-side: both panels must have equal width (50/50 split)
- Side-by-side: synced scrolling is opt-in (toggle or default on)
- Slider: the divider handle must be keyboard-accessible (arrow keys move it)
- Slider: handle has `role="separator"` and `aria-valuenow` (0–100 percentage)
- Labels above or inside each panel identify A vs B ("Before" / "After", "Light" / "Dark", etc.)
- Panels must not overflow — use `overflow: hidden` on slider mode

## Anti-patterns
- Don't render both modes at the same time — only one is active
- Don't make the slider handle invisible or too small — minimum 12px wide, visible grab cursor
- Don't put unrelated content in the two panes — they must show the same subject in different states
- Don't force synced scrolling with no way to disable it

## Example
```tsx
// Slider mode
<div className="comparison-slider" style={{ position: "relative" }}>
  <div className="comparison-a" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
    {contentA}
  </div>
  <div className="comparison-b">
    {contentB}
  </div>
  <div
    className="comparison-handle"
    role="separator"
    aria-valuenow={split}
    aria-label="Comparison slider"
    style={{ left: `${split}%` }}
    onMouseDown={startDrag}
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === "ArrowLeft") setSplit(Math.max(0, split - 5));
      if (e.key === "ArrowRight") setSplit(Math.min(100, split + 5));
    }}
  />
</div>
```

```css
.comparison-slider {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.comparison-a, .comparison-b {
  position: absolute;
  inset: 0;
}
.comparison-handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 4px;
  background: var(--colorBrandBackground);
  cursor: col-resize;
  z-index: 10;
}
```
