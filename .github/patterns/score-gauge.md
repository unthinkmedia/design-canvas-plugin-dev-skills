---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Score Gauge

## Placement
Top of the body area or inside a summary card. Usually centered.
Multiple gauges can sit in a horizontal row (e.g., Performance / Accessibility / SEO).

## Requirements
- Circular arc or ring showing a 0–100 score
- The score number is displayed large and centered inside the arc
- Color coding: 0–49 red (`colorStatusDangerForeground1`), 50–89 yellow (`colorStatusWarningForeground1`), 90–100 green (`colorStatusSuccessForeground1`)
- Arc fills proportionally to the score (not just color — the arc length changes)
- A label below the gauge names what it measures: "Performance", "Accessibility"
- Uses SVG `<circle>` with `stroke-dasharray` / `stroke-dashoffset` for the arc
- Must include `role="meter"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`, and `aria-label`

## Anti-patterns
- Don't use only color to communicate the score — the number must always be visible
- Don't animate the arc on every re-render — animate only on initial load or score change
- Don't make the gauge interactive (clickable) — it's a read-only indicator
- Don't exceed 120px diameter in a row of multiple gauges — keep them compact

## Example
```tsx
function ScoreGauge({ score, label }: { score: number; label: string }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 90 ? "var(--colorStatusSuccessForeground1)"
    : score >= 50 ? "var(--colorStatusWarningForeground1)"
    : "var(--colorStatusDangerForeground1)";

  return (
    <div className="score-gauge">
      <svg width="100" height="100" viewBox="0 0 100 100"
        role="meter" aria-valuenow={score} aria-valuemin={0}
        aria-valuemax={100} aria-label={`${label}: ${score}`}>
        <circle cx="50" cy="50" r={radius} fill="none"
          stroke="var(--colorNeutralStroke2)" strokeWidth="8" />
        <circle cx="50" cy="50" r={radius} fill="none"
          stroke={color} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 50 50)" />
        <text x="50" y="50" textAnchor="middle" dy="0.35em"
          fontSize="20" fontWeight="bold" fill="var(--colorNeutralForeground1)">
          {score}
        </text>
      </svg>
      <span className="gauge-label">{label}</span>
    </div>
  );
}
```

```css
.score-gauge {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.gauge-label {
  font-size: 12px;
  color: var(--colorNeutralForeground3);
}
```
