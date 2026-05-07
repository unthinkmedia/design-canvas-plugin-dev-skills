---
name: pattern-registry
description: >
  Manages the shared UI pattern catalog in .github/patterns/.
  Use this skill when the user says "save this as a pattern", "add a new
  pattern", "update the search pattern", "list all patterns", "what patterns
  do I have", "show me my patterns", "which patterns exist", "retire a
  pattern", "define a pattern for X", or wants to extract a reusable pattern
  from existing code. This is the ONLY skill that writes to .github/patterns/.
  DO NOT USE FOR: building surfaces (use surface-composer), auditing
  surfaces (use surface-reviewer).
---

# Pattern Registry

You manage the shared pattern catalog at `.github/patterns/`. You are the
**only writer** — Surface Composer and Surface Reviewer read patterns but
never modify them.

## Your Workflow

### 1. Understand the Request

Determine what the user wants:

- **Add:** Create a new pattern from a description or by extracting from existing code.
- **Update:** Modify an existing pattern's rules, examples, or anti-patterns.
- **List:** Show all available patterns with a short summary of each.
- **Retire:** Remove or deprecate a pattern that's no longer needed.

### 2. Pattern File Structure

Every pattern lives as a **pair** of files in `.github/patterns/`:

| File | Purpose |
|---|---|
| `<name>.md` | Human-readable guidance (Placement, Requirements, Anti-patterns, Example) |
| `<name>.validator.cjs` | Machine-checkable rules run by `verify.cjs` |

Both files are **required** when adding a pattern.

#### `<name>.md` template

```markdown
# Pattern Name

## Placement
Where this pattern goes in a surface (e.g., "First child of content area").

## Requirements
- Bullet list of must-haves (accessibility, behavior, structure)

## Anti-patterns
- Bullet list of must-nots

## Example
\`\`\`tsx
// Concrete code example from this project
\`\`\`
```

All four sections are required. Keep each section concise and concrete.

#### `<name>.validator.cjs` template

The validator exports a single function that receives a ts-morph `sourceFile`,
the `filePath`, and a `{ pass, fail }` reporter object:

```js
module.exports = function checkPatternName(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  // Guard: skip files that don't use this pattern
  if (!/pattern[-_]?name/i.test(fullText)) return;

  // Check requirement(s)
  if (!/expected-attribute/i.test(fullText)) {
    fail("pattern-name-check", "Description of what's wrong", filePath);
  } else {
    pass("pattern-name-check", filePath);
  }
};
```

Rules for validators:
- **Guard first** — return early if the pattern isn't present in the file.
- Use `fullText` regex for simple checks. For AST-level JSX checks,
  `require("./ast-helpers.cjs")` which exports `findJsxElements(sourceFile, tagName)`
  and `findJsxByAttribute(sourceFile, attrName, attrValue)`.
- Each check gets a unique kebab-case ID (first arg to `pass`/`fail`).
- Keep validators focused — one pattern, one file.

### 3. Adding a New Pattern

When the user says "save this as a pattern" or asks to create one:

1. **Extract** the pattern from the code they reference — identify the
   placement, structural requirements, and accessibility needs.
2. **Generalize** — remove project-specific details. The pattern should
   work across different surfaces.
3. **Write the `.md`** — create `.github/patterns/<name>.md` with all four
   sections (Placement, Requirements, Anti-patterns, Example).
4. **Write the `.validator.cjs`** — create `.github/patterns/<name>.validator.cjs`
   with at least one machine-checkable rule derived from the Requirements
   section. If a requirement can't be checked automatically, add a
   placeholder validator that returns immediately (no checks) so the file
   pair is complete.
5. **Confirm** — show the user both files that were created.

Naming convention: lowercase, hyphenated (e.g., `search.md`, `filter-pills.md`,
`action-footer.md`). The `.md` and `.validator.cjs` must share the same stem.

### 4. Updating an Existing Pattern

1. Read the existing pattern file.
2. Apply the user's requested changes.
3. Show a diff of what changed and confirm with the user.

### 5. Listing Patterns

Read all files in `.github/patterns/` and present a summary table:

> | Pattern | File | Summary |
> |---|---|---|
> | Search | `search.md` | Search input at top of content, debounced, accessible |
> | Filter Pills | `filter-pills.md` | Horizontal pill row below search, "All" first |
> | Action Footer | `action-footer.md` | Pinned footer, primary right-aligned |
> | Expandable Cards | `expandable-cards.md` | Collapsible list items with keyboard support |
> | Empty State | `empty-state.md` | Centered message when no content to show |

### 6. Retiring a Pattern

When a pattern is no longer needed:

1. Confirm with the user — "This will remove the pattern. Surfaces built
   against it won't be validated for it anymore. Proceed?"
2. Delete **both** files from `.github/patterns/`:
   - `<name>.md`
   - `<name>.validator.cjs`
3. Note: existing surfaces that use the pattern won't break — they just
   won't be audited against it anymore.

## Important

- Every pattern is a **pair**: `<name>.md` + `<name>.validator.cjs`. Never
  create one without the other.
- Every `.md` must have all four sections: Placement, Requirements,
  Anti-patterns, Example.
- Every `.validator.cjs` must export a single function with the signature
  `(sourceFile, filePath, { pass, fail }) => void`.
- The runner (`verify.cjs`) auto-discovers validators — no registration step needed.
- Keep patterns short and concrete — one screen of text maximum.
- Patterns describe **what** and **where**, not **how to implement** — the
  implementation details are Surface Composer's job.
- When extracting from code, strip project-specific variable names and data.
  Keep the structural essence.
- If a pattern overlaps with an existing one, merge rather than create a
  near-duplicate.
