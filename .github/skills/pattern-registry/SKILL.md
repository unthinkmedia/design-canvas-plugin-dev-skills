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
---
tier: primitive | recipe
version: 1
since: YYYY-MM-DD
status: stable
composedOf:          # Only for recipes — list primitives this recipe uses
  - primitive-name
---

# Pattern Name

## Placement
Where this pattern goes in a surface (e.g., "First child of content area").

## Requirements
- Bullet list of must-haves (accessibility, behavior, structure)

## Anti-patterns
- Bullet list of must-nots

## Example (with @design-canvas/ui)
\`\`\`tsx
// Example using DC wrapper components (preferred for plugin developers)
\`\`\`

## Example (vanilla)
\`\`\`tsx
// Example using raw Fluent or native HTML (fallback)
\`\`\`
```

**Frontmatter fields:**
- `tier`: `primitive` (single component) or `recipe` (composition of primitives)
- `version`: integer, increment on breaking changes to the pattern
- `since`: date this version was introduced
- `status`: `stable` or `deprecated`
- `composedOf`: (recipes only) which primitives this recipe depends on

All sections are required. Keep each section concise and concrete.
Both example blocks are required — DC and vanilla.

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

1. Confirm with the user — "This will deprecate the pattern. Proceed?"
2. **Do NOT delete the files.** Instead:
   - Update the frontmatter: `status: deprecated`
   - Add a `## Migration` section at the end of the `.md` explaining what to use instead
   - Increment the `version` number
3. The validator will still run but emit warnings instead of failures
   for deprecated patterns.
4. Full deletion of both files is only allowed if the user explicitly says
   "delete" and confirms twice — deprecated patterns serve as documentation
   for existing surfaces.

## Important

- Every pattern is a **pair**: `<name>.md` + `<name>.validator.cjs`. Never
  create one without the other.
- Every `.md` must have YAML frontmatter (tier, version, since, status) plus
  all sections: Placement, Requirements, Anti-patterns, Example (DC), Example (vanilla).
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
- **Storybook coverage:** After creating a new pattern, remind the user to add
  a corresponding story in the `design-canvas-plugin-storybook` repo.
  Run `npm run check-patterns` in that repo to verify coverage.
- **Versioning:** When updating a pattern's requirements in a breaking way,
  increment `version` in the frontmatter and update `since` to today's date.
  Non-breaking additions (new anti-patterns, expanded examples) don't require
  a version bump.
