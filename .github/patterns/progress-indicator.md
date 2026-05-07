---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Progress Indicator

## Placement
Inline — replaces or overlays the content area during an async operation.
For short operations (< 2s), use an indeterminate spinner. For longer
operations with known progress, use a determinate bar.

## Modes

### Indeterminate Spinner
- Centered in the content area it replaces
- Accompanied by a short status message: "Scanning…", "Analyzing…"
- Uses `role="status"` and `aria-label` describing the operation

### Determinate Bar
- Full width at the top of the content area or inside a card
- Shows percentage text alongside the bar
- Uses `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`

## Requirements
- Always show a text label — spinners alone are not accessible
- If the operation can be cancelled, show a Cancel button next to the indicator
- The indicator disappears when the operation completes — don't leave it at 100%
- Don't block the entire UI — only the affected content area shows the indicator

## Anti-patterns
- Don't use a spinner for operations under 300ms — show nothing (avoid flash)
- Don't use a determinate bar when you can't estimate progress — use indeterminate
- Don't stack multiple progress indicators
- Don't show a progress bar inside a button (use "Loading…" text swap on the button instead)

## Example (with @design-canvas/ui)
```tsx
import { DCSpinner, DCButton } from "@design-canvas/ui";

// Indeterminate spinner
<div className="progress-overlay" role="status" aria-label="Scanning page">
  <DCSpinner size="medium" label="Scanning…" />
  <DCButton appearance="subtle" size="small" onClick={onCancel}>Cancel</DCButton>
</div>

// Determinate bar — use ProgressBar from Fluent directly (no DC wrapper needed)
import { ProgressBar } from "@fluentui/react-components";

<ProgressBar
  value={progress / 100}
  aria-label={`Optimizing: ${progress}%`}
/>
<span className="progress-text">{progress}%</span>
```

## Example (vanilla)
```tsx
// Indeterminate spinner
<div className="progress-overlay" role="status" aria-label="Scanning page">
  <Spinner size="medium" />
  <span className="progress-message">Scanning…</span>
  <Button appearance="subtle" size="small" onClick={onCancel}>Cancel</Button>
</div>

// Determinate bar
<div className="progress-bar-container"
  role="progressbar" aria-valuenow={progress}
  aria-valuemin={0} aria-valuemax={100}
  aria-label={`Optimizing: ${progress}%`}>
  <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
  <span className="progress-text">{progress}%</span>
</div>
```

```css
.progress-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 48px 16px;
  color: var(--colorNeutralForeground3);
}
.progress-message {
  font-size: 13px;
}
.progress-bar-container {
  position: relative;
  height: 4px;
  background: var(--colorNeutralBackground5);
  border-radius: 2px;
  overflow: hidden;
}
.progress-bar-fill {
  height: 100%;
  background: var(--colorBrandBackground);
  transition: width 0.3s ease;
}
.progress-text {
  position: absolute;
  right: 0;
  top: 8px;
  font-size: 11px;
  color: var(--colorNeutralForeground3);
}
```
