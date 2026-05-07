---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Toolbar / Mode Switcher

## Placement
Below the header, above the body content. Can coexist with tabs (appears
below the tab strip). Different from filter pills — this changes what the
tool DOES, not what data is shown.

## Requirements
- Horizontal row of toggle buttons, single-select (radio behavior)
- One mode is always active — there is no "none selected" state
- Active button uses a distinct style (filled, underlined, or highlighted)
- Use `role="toolbar"` on the container and `aria-pressed` on each button
- Icon-only buttons must have `aria-label` and a tooltip on hover
- Keyboard navigation: arrow keys move between buttons, Enter/Space activates

## Anti-patterns
- Don't use pills for mode switching — pills are for filtering data
- Don't use a dropdown for 2-4 modes — use visible toggle buttons
- Don't mix mode buttons with action buttons in the same toolbar
- Don't allow multiple modes active at once (that's a different pattern — option toggles)

## Example
```tsx
<div role="toolbar" className="mode-switcher" aria-label="View mode">
  {modes.map((mode) => (
    <Button
      key={mode.id}
      appearance={activeMode === mode.id ? "primary" : "subtle"}
      aria-pressed={activeMode === mode.id}
      aria-label={mode.label}
      icon={mode.icon}
      onClick={() => setActiveMode(mode.id)}
    />
  ))}
</div>
```

```css
.mode-switcher {
  display: flex;
  gap: 2px;
  padding: 4px 16px;
  border-bottom: 1px solid var(--colorNeutralStroke2);
}
```
