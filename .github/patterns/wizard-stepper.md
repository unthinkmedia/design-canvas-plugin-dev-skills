---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - progress-indicator
  - action-footer
---

# Wizard / Stepper

## Placement
Takes over the full body area. The step indicator sits at the top,
navigation (Back / Next / Finish) is in the footer.

## Requirements
- Step indicator at top: numbered circles connected by a line
- Steps have three states: completed (checkmark), current (filled/active), upcoming (outline/muted)
- Each step circle has `aria-current="step"` on the active step
- Use `role="group"` and `aria-label="Step N of M"` on the step indicator
- The body area renders only the current step's content
- Footer has Back (left, subtle) and Next/Finish (right, primary)
- Back is disabled on the first step; Next becomes "Finish" on the last step
- Validation errors block advancing to the next step — highlight the invalid fields
- Steps can be non-linear (user can click a completed step to go back) or strictly linear (must go in order)

## Anti-patterns
- Don't use more than 5–6 steps — combine related steps if needed
- Don't let users skip ahead to incomplete steps in a strict-linear wizard
- Don't put a wizard inside a dialog — wizards need full-body space
- Don't use tabs for sequential flows — tabs imply any-order navigation

## Example
```tsx
<div className="wizard">
  <div className="wizard-steps" role="group" aria-label={`Step ${current} of ${steps.length}`}>
    {steps.map((step, i) => (
      <div key={i} className={`wizard-step ${i < current ? "completed" : i === current ? "active" : ""}`}>
        <div className="step-circle"
          aria-current={i === current ? "step" : undefined}>
          {i < current ? <CheckmarkIcon /> : i + 1}
        </div>
        <span className="step-label">{step.label}</span>
        {i < steps.length - 1 && <div className="step-connector" />}
      </div>
    ))}
  </div>
  <div className="wizard-body">
    {steps[current].content}
  </div>
  <div className="wizard-footer">
    <Button appearance="subtle" disabled={current === 0}
      onClick={() => setCurrent(current - 1)}>Back</Button>
    <div className="spacer" />
    <Button appearance="primary"
      onClick={() => current === steps.length - 1 ? onFinish() : setCurrent(current + 1)}>
      {current === steps.length - 1 ? "Finish" : "Next"}
    </Button>
  </div>
</div>
```

```css
.wizard-steps {
  display: flex;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1px solid var(--colorNeutralStroke2);
  flex-shrink: 0;
}
.wizard-step {
  display: flex;
  align-items: center;
  gap: 8px;
}
.step-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  border: 2px solid var(--colorNeutralStroke2);
  color: var(--colorNeutralForeground3);
}
.wizard-step.active .step-circle {
  border-color: var(--colorBrandForeground1);
  background: var(--colorBrandBackground);
  color: var(--colorNeutralForegroundOnBrand);
}
.wizard-step.completed .step-circle {
  border-color: var(--colorBrandForeground1);
  background: var(--colorBrandBackground);
  color: var(--colorNeutralForegroundOnBrand);
}
.step-connector {
  width: 32px;
  height: 2px;
  background: var(--colorNeutralStroke2);
  margin: 0 4px;
}
.wizard-step.completed + .wizard-step .step-connector,
.wizard-step.completed .step-connector {
  background: var(--colorBrandForeground1);
}
.step-label {
  font-size: 12px;
  color: var(--colorNeutralForeground3);
}
.wizard-step.active .step-label {
  color: var(--colorNeutralForeground1);
  font-weight: 600;
}
.wizard-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}
.wizard-footer {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border-top: 1px solid var(--colorNeutralStroke1);
  flex-shrink: 0;
}
.wizard-footer .spacer {
  flex: 1;
}
```
