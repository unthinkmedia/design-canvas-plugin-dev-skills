# Search

## Placement
First child of the scrollable content area. Above filter pills (if present),
above the item list, above everything else in the body.

Never inside a toolbar, command bar, or header unless the surface has no
dedicated body area.

## Requirements
- Use the project's search component (Fluent `SearchBox`, or `<input type="search">` if native)
- Must have a visible clear button when input is non-empty
- Must have `role="searchbox"` and `aria-label` describing what's being searched
- Debounce `onChange` at 150–300ms
- When results are empty, show an inline message directly below the search — not a centered empty state

## Anti-patterns
- Don't put search in a popover or collapsible section — it must be always visible
- Don't use `placeholder` as the only label (screen readers need `aria-label`)
- Don't filter on every keystroke without debounce

## Example
```tsx
<SearchBox
  placeholder="Search checks…"
  aria-label="Search checks"
  value={query}
  onChange={(_, data) => setQuery(data.value)}
/>
{filteredItems.length === 0 && query && (
  <p className="no-results">No results for "{query}"</p>
)}
```
