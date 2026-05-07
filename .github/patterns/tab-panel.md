---
tier: recipe
version: 1
since: 2026-05-07
status: stable
---

# Tab Panel

## Placement
Below the header (or below the summary counter bar if one exists).
Tabs define the top-level content sections within a surface.

## Requirements
- Tab list uses `role="tablist"`, each tab uses `role="tab"`, each panel uses `role="tabpanel"`
- Active tab has `aria-selected="true"`, inactive tabs have `aria-selected="false"`
- Each tab panel is linked via `aria-labelledby` pointing to its tab's `id`
- Keyboard: arrow keys move between tabs, Enter/Space activates
- Only one panel is visible at a time
- Tab bar has a bottom border; the active tab has a colored underline (brand color)
- Tab labels are short (1–2 words). Use icons alongside text if space is tight.
- Badge counts in tabs are allowed (e.g., "Errors (3)")

## Anti-patterns
- Don't use more than 5–6 tabs — use a dropdown overflow menu for additional tabs
- Don't nest tab panels inside other tab panels
- Don't lazy-load tab content if the data is already available — switch should feel instant
- Don't use tabs for sequential steps — that's a wizard/stepper

## Example (with @design-canvas/ui)
```tsx
import { DCTabList, DCTab } from "@design-canvas/ui";

<DCTabList defaultSelectedValue={activeTab} onTabSelect={(_, data) => setActiveTab(data.value)}>
  {tabs.map((tab) => (
    <DCTab key={tab.id} value={tab.id} icon={tab.icon}>
      {tab.label}
    </DCTab>
  ))}
</DCTabList>
<div role="tabpanel">
  {tabContent[activeTab]}
</div>
```

Note: `DCTabList` from `@design-canvas/ui` handles `role="tablist"`, `role="tab"`,
`aria-selected`, and keyboard navigation automatically. Prefer it over manual implementations.

## Example (vanilla)
```tsx
<div role="tablist" aria-label="Inspector views">
  {tabs.map((tab) => (
    <button
      key={tab.id}
      role="tab"
      id={`tab-${tab.id}`}
      aria-selected={activeTab === tab.id}
      aria-controls={`panel-${tab.id}`}
      onClick={() => setActiveTab(tab.id)}
      className={activeTab === tab.id ? "tab active" : "tab"}
    >
      {tab.icon}
      {tab.label}
    </button>
  ))}
</div>
<div
  role="tabpanel"
  id={`panel-${activeTab}`}
  aria-labelledby={`tab-${activeTab}`}
>
  {tabContent[activeTab]}
</div>
```

```css
[role="tablist"] {
  display: flex;
  border-bottom: 1px solid var(--colorNeutralStroke2);
  flex-shrink: 0;
}
.tab {
  padding: 8px 16px;
  border: none;
  background: none;
  cursor: pointer;
  color: var(--colorNeutralForeground2);
  border-bottom: 2px solid transparent;
}
.tab.active {
  color: var(--colorBrandForeground1);
  border-bottom-color: var(--colorBrandForeground1);
}
```
