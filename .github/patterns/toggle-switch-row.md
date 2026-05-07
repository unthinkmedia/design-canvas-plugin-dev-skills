---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Toggle Switch Row

## Placement
Inside a settings panel, sidebar, or configuration section. Stacked
vertically as a list of on/off options.

## Requirements
- Each row: label (left), optional description below the label, switch (right)
- The switch is a true toggle — on/off, not a checkbox
- Use `role="switch"` and `aria-checked="true|false"` on the toggle element
- Label is associated via `id` + `aria-labelledby` or wrapping `<label>`
- Rows are separated by subtle borders or consistent spacing (no zebra striping)
- The entire row is NOT clickable — only the switch itself
- When toggled, the effect is immediate (no save button needed)

## Anti-patterns
- Don't use a checkbox for binary on/off settings — use a switch
- Don't require a "Save" button for toggle changes — toggles imply instant effect
- Don't place switches on the left side — label left, switch right is the standard
- Don't use toggles for mutually exclusive options — that's radio buttons

## Example (with @design-canvas/ui)
```tsx
import { DCSwitch } from "@design-canvas/ui";

<div className="toggle-row">
  <DCSwitch
    label="RTL Mode"
    labelPosition="before"
    checked={rtlEnabled}
    onChange={(_, data) => setRtlEnabled(data.checked)}
  />
</div>
```

Note: `DCSwitch` from `@design-canvas/ui` handles `role="switch"`, `aria-checked`,
and label association automatically. Prefer it over manual implementations.

## Example (vanilla)
```tsx
<div className="toggle-row">
  <div className="toggle-text">
    <label id="rtl-label" htmlFor="rtl-switch">RTL Mode</label>
    <span className="toggle-description">Preview the page in right-to-left layout</span>
  </div>
  <button
    id="rtl-switch"
    role="switch"
    aria-checked={rtlEnabled}
    aria-labelledby="rtl-label"
    className={`toggle-switch ${rtlEnabled ? "on" : ""}`}
    onClick={() => setRtlEnabled(!rtlEnabled)}
  >
    <span className="toggle-thumb" />
  </button>
</div>
```

```css
.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--colorNeutralStroke3);
}
.toggle-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.toggle-description {
  font-size: 12px;
  color: var(--colorNeutralForeground3);
}
.toggle-switch {
  width: 40px;
  height: 20px;
  border-radius: 10px;
  border: none;
  background: var(--colorNeutralBackground5);
  cursor: pointer;
  position: relative;
  flex-shrink: 0;
}
.toggle-switch.on {
  background: var(--colorBrandBackground);
}
.toggle-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: white;
  transition: transform 0.15s ease;
}
.toggle-switch.on .toggle-thumb {
  transform: translateX(20px);
}
```
