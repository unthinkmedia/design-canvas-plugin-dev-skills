---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Color Swatch

## Placement
Inline — next to a color value (hex, rgba, token name). Used inside
key-value tables, token lists, or contrast checker results.

## Requirements
- Small square, 16–20px, showing the actual color as `background-color`
- Always has a 1px border (`colorNeutralStroke1`) so white/light colors are visible on white backgrounds
- Positioned to the left of or directly adjacent to the text color value
- The text value is selectable/copyable
- Rounded corners (2px border-radius) for consistency with badge/pill styling
- Never used as a button — it's a visual indicator only

## Preferred Component

If `@design-canvas/ui` is available, use `ColorSwatchComponent` instead of building a custom swatch.

**Storybook:** `patterns-colorswatch`

```tsx
import { ColorSwatchComponent } from "@design-canvas/ui";

<ColorSwatchComponent color="#0078D4" label="colorBrandBackground" />
```

This handles border visibility, sizing, and copy-on-click automatically.
Fall back to the manual example below only if the pattern component is unavailable.

## Anti-patterns
- Don't make swatches larger than 20px — they should feel inline, not dominant
- Don't omit the border — white-on-white swatches disappear
- Don't use a circle shape — square is standard in dev tools and design tools
- Don't use the swatch as the only representation of a color — always pair with text value

## Example (fallback)
```tsx
function ColorSwatch({ color }: { color: string }) {
  return (
    <span className="color-swatch-group">
      <span
        className="color-swatch"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      <code className="color-value">{color}</code>
    </span>
  );
}
```

```css
.color-swatch-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.color-swatch {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 1px solid var(--colorNeutralStroke1);
  border-radius: 2px;
  flex-shrink: 0;
}
.color-value {
  font-size: 12px;
}
```
