---
tier: recipe
version: 1
since: 2026-05-07
status: stable
---

# Grid / Gallery

## Placement
Main body content area. Search and filter pills go above it.
Used when items are best represented visually (icons, thumbnails, cards)
rather than as a list.

## Requirements
- CSS Grid with `auto-fill` and `minmax()` for responsive column count
- Each cell has uniform dimensions — no masonry layout
- Hover state shows a subtle border or background highlight
- Selected item shows a distinct border or checkmark overlay
- Keyboard navigation: arrow keys move between items, Enter selects
- Grid container uses `role="grid"` or `role="listbox"`, items use `role="gridcell"` or `role="option"`
- Items must have accessible names — `aria-label` or visible text below the visual

## Preferred Component

If `@design-canvas/ui` is available, use `GridGalleryComponent` instead of building a custom CSS grid gallery.

**Storybook:** `patterns-gridgallery`

```tsx
import { GridGalleryComponent } from "@design-canvas/ui";

<GridGalleryComponent
  items={icons.map(i => ({ id: i.id, label: i.name, thumbnail: i.src }))}
  selected={selectedId}
  onSelect={setSelectedId}
  minCellSize={80}
/>
```

Props: `items`, `selected`, `onSelect`, `minCellSize`, `aria-label`.
Handles responsive columns, hover/selected states, keyboard grid navigation, and accessible roles.
Fall back to the manual example below only if the pattern component is unavailable.

## Anti-patterns
- Don't use a grid for text-heavy items — use a list or table instead
- Don't let cells become smaller than 48px — they become untappable on touch
- Don't render hundreds of items without virtualization — paginate or lazy-load at ~100+
- Don't mix aspect ratios in the same grid

## Example (fallback)
```tsx
<div role="grid" className="gallery" aria-label="Icon gallery">
  {items.map((item) => (
    <button
      key={item.id}
      role="gridcell"
      className={`gallery-item ${selected === item.id ? "selected" : ""}`}
      aria-label={item.name}
      onClick={() => setSelected(item.id)}
    >
      <img src={item.thumbnail} alt="" />
      <span className="gallery-label">{item.name}</span>
    </button>
  ))}
</div>
```

```css
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 8px;
  padding: 16px;
}
.gallery-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px;
  border: 1px solid transparent;
  border-radius: 4px;
  background: none;
  cursor: pointer;
}
.gallery-item:hover {
  background: var(--colorNeutralBackground1Hover);
}
.gallery-item.selected {
  border-color: var(--colorBrandStroke1);
  background: var(--colorBrandBackground2);
}
.gallery-label {
  font-size: 11px;
  color: var(--colorNeutralForeground3);
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}
```
