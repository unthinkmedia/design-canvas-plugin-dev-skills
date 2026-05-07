---
tier: recipe
version: 1
since: 2026-05-07
status: stable
composedOf:
  - filter-pills
  - copy-action
---

# Live Data Stream / Log View

## Placement
Main body content area. Takes the full scrollable region. Search and filter
pills (if present) go above it as usual.

## Requirements
- New entries appear at the bottom of the list (chronological order)
- Auto-scrolls to latest entry unless the user has scrolled up manually
- Each entry has a timestamp (left) and content (right)
- Timestamp is monospace, muted color, fixed width
- A Pause/Resume toggle button stops auto-scroll and freezes new entries from appearing
- A Clear button resets the log
- Optionally: max buffer size (e.g., keep last 500 entries, discard oldest)
- If paused, show a visual indicator (badge or banner: "Paused — N new entries")

## Anti-patterns
- Don't re-render the entire list when a new entry arrives — append only
- Don't auto-scroll when the user is reading older entries (detect scroll position)
- Don't use a table for the log — use a simple flex column for streaming performance
- Don't hide timestamps — they're essential for debugging

## Example
```tsx
const logEndRef = useRef<HTMLDivElement>(null);
const [paused, setPaused] = useState(false);

useEffect(() => {
  if (!paused) {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }
}, [entries, paused]);

return (
  <div className="log-view">
    <div className="log-controls">
      <Button
        appearance={paused ? "primary" : "subtle"}
        icon={paused ? <PlayIcon /> : <PauseIcon />}
        onClick={() => setPaused(!paused)}
        aria-label={paused ? "Resume" : "Pause"}
      >
        {paused ? "Resume" : "Pause"}
      </Button>
      <Button appearance="subtle" icon={<DismissIcon />} onClick={onClear}>
        Clear
      </Button>
      {paused && newCount > 0 && (
        <span className="paused-badge">{newCount} new</span>
      )}
    </div>
    <div className="log-entries">
      {entries.map((entry) => (
        <div key={entry.id} className="log-entry">
          <span className="log-timestamp">{entry.time}</span>
          <span className="log-content">{entry.message}</span>
        </div>
      ))}
      <div ref={logEndRef} />
    </div>
  </div>
);
```

```css
.log-entries {
  flex: 1;
  overflow-y: auto;
  font-size: 12px;
}
.log-entry {
  display: flex;
  gap: 12px;
  padding: 2px 16px;
  border-bottom: 1px solid var(--colorNeutralStroke3);
}
.log-timestamp {
  font-family: monospace;
  color: var(--colorNeutralForeground3);
  white-space: nowrap;
  min-width: 90px;
}
```
