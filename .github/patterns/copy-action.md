---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Copy Action

## Placement
Inline — next to the value being copied. Usually right-aligned within a row,
or as a trailing icon button. Also valid as a standalone button in a footer
(for "Copy All" use cases).

## Requirements
- Button shows a copy icon (clipboard) — text label optional
- On click: write to clipboard, show brief confirmation ("Copied!" or checkmark swap)
- Confirmation resets after 1.5–2 seconds
- Must have `aria-label="Copy [what]"` describing what's being copied
- Use the Clipboard API (`navigator.clipboard.writeText()`)
- Fallback for non-secure contexts is not required (modern browsers only)

## Preferred Component

Use `CopyActionComponent` from `@design-canvas/ui`.

**Storybook:** `patterns-copyaction` — query Storybook MCP for current props and usage examples.

Handles clipboard write, icon swap confirmation, auto-reset timer, and `aria-label` automatically.
Fall back to the manual example below only if the DC component is unavailable.

## Anti-patterns
- Don't use a tooltip as the only confirmation — swap the icon or show inline text
- Don't keep the "Copied!" state permanently — it must auto-reset
- Don't copy formatted/rich text unless explicitly needed — default to plain text
- Don't combine copy with other actions in the same button

## Example (fallback)
```tsx
function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Button
      appearance="subtle"
      size="small"
      icon={copied ? <CheckmarkIcon /> : <CopyIcon />}
      aria-label={`Copy ${label}`}
      onClick={handleCopy}
    >
      {copied ? "Copied!" : "Copy"}
    </Button>
  );
}
```
