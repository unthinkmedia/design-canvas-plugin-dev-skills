---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - copy-action
  - progress-indicator
---

# Remediation Actions

## Placement
Inline — inside each detection result row (contrast failure, lint violation,
a11y issue). The action buttons appear as a trailing group at the bottom or
right side of the result card/row. Aggregate actions (Fix All) go in the
action footer.

## Requirements
- Four actions, always in this fixed order: **Fix**, **Explain**, **Open Issue**, **Dismiss**
- Fix button uses a sparkle/wand icon and `appearance="subtle"`, shows inline diff preview before applying — never auto-applies
- Explain button uses an info/lightbulb icon, toggles an inline explanation panel below the row
- Open Issue button uses a bug/issue icon, pre-fills a GitHub issue via `gh issue create`
- Dismiss button uses a dismiss/x icon, removes from active list, persists to ignore state
- All four must have `aria-label` describing the action and what it targets (e.g., `aria-label="Fix contrast on .badge-text"`)
- Aggregate "Fix All" in the footer batches all un-dismissed failures and opens a PR
- The detection plugin provides a context string; the action row provides the vocabulary
- Context string template: `"In file {file} at {selector}, {issue}. Current: {value}. Required: {requirement}."`
- Dismissed items are hidden behind a "Show dismissed" toggle — dismissal is reversible

## Anti-patterns
- Don't change the action order per plugin — Fix, Explain, Open Issue, Dismiss is universal
- Don't auto-apply fixes without showing a diff preview first
- Don't permanently delete dismissed items — always allow un-dismiss
- Don't put remediation actions in a dropdown menu — they must be directly visible
- Don't add plugin-specific extra buttons to the remediation row — extend via the context string, not extra actions

## Example
```tsx
function RemediationActions({
  context,
  onFix,
  onDismiss,
}: {
  context: string
  onFix: (diff: string) => void
  onDismiss: () => void
}) {
  const [explaining, setExplaining] = useState(false)

  return (
    <div className="remediation-actions">
      <Button
        appearance="subtle"
        size="small"
        icon={<WandIcon />}
        aria-label={`Fix: ${context}`}
        onClick={() => {/* gh copilot suggest context → show diff */}}
      >
        Fix
      </Button>
      <Button
        appearance="subtle"
        size="small"
        icon={<LightbulbIcon />}
        aria-label={`Explain: ${context}`}
        aria-pressed={explaining}
        onClick={() => setExplaining(!explaining)}
      >
        Explain
      </Button>
      <Button
        appearance="subtle"
        size="small"
        icon={<BugIcon />}
        aria-label={`Open issue: ${context}`}
        onClick={() => {/* gh issue create --title --body */}}
      >
        Issue
      </Button>
      <Button
        appearance="subtle"
        size="small"
        icon={<DismissIcon />}
        aria-label={`Dismiss: ${context}`}
        onClick={onDismiss}
      >
        Dismiss
      </Button>
    </div>
  )
}
```
