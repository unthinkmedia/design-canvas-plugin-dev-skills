---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Severity / Status Badges

## Placement
Inline — inside card headers, list item rows, table cells, or summary bars.
Never standalone as a block element.

## Requirements
- Each severity level has a fixed icon and color:
  - **Critical:** error/circle icon, danger red (`colorStatusDangerForeground1`)
  - **Warning:** warning/triangle icon, warning yellow (`colorStatusWarningForeground1`)
  - **Info:** info/circle icon, neutral gray (`colorNeutralForeground2`)
  - **Pass/Success:** checkmark/circle icon, success green (`colorStatusSuccessForeground1`)
  - **Fail:** dismiss/circle icon, danger red (`colorStatusDangerForeground1`)
- Icon and text color always match
- Badge size is consistent (icon 16px, text 12px) regardless of where it appears
- Always include `aria-label` or visible text — icon alone is not accessible

## Anti-patterns
- Don't invent new severity levels without mapping them to one of the five above
- Don't use only color to indicate severity — always include an icon
- Don't make badges clickable unless they filter/navigate (they're indicators, not buttons)
- Don't use different icon sets for the same severity in different panels

## Example (with @design-canvas/ui)
```tsx
import { DCBadge } from "@design-canvas/ui";

type Severity = "critical" | "warning" | "info" | "pass" | "fail";

const severityToAppearance: Record<Severity, "filled" | "tint"> = {
  critical: "filled",
  warning: "tint",
  info: "tint",
  pass: "tint",
  fail: "filled",
};

const severityToColor: Record<Severity, "danger" | "warning" | "informative" | "success"> = {
  critical: "danger",
  warning: "warning",
  info: "informative",
  pass: "success",
  fail: "danger",
};

function SeverityBadge({ severity, label }: { severity: Severity; label?: string }) {
  return (
    <DCBadge
      appearance={severityToAppearance[severity]}
      color={severityToColor[severity]}
      icon={severityIcons[severity]}
      aria-label={label || severity}
    >
      {label}
    </DCBadge>
  );
}
```

## Example (vanilla)
```tsx
type Severity = "critical" | "warning" | "info" | "pass" | "fail";

function SeverityBadge({ severity, label }: { severity: Severity; label?: string }) {
  const config = {
    critical: { icon: <ErrorCircleIcon />, className: "badge-critical" },
    warning:  { icon: <WarningIcon />,     className: "badge-warning" },
    info:     { icon: <InfoIcon />,         className: "badge-info" },
    pass:     { icon: <CheckmarkIcon />,    className: "badge-pass" },
    fail:     { icon: <DismissCircleIcon />,className: "badge-fail" },
  };
  const { icon, className } = config[severity];
  return (
    <span className={`severity-badge ${className}`} aria-label={label || severity}>
      {icon}
      {label && <span>{label}</span>}
    </span>
  );
}
```
