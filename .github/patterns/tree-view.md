---
tier: recipe
version: 1
since: 2026-05-07
status: stable
---

# Tree View

## Placement
Body area or sidebar. Used for hierarchical data: DOM trees, file trees,
dependency graphs, or any parent-child structure.

## Requirements
- Each node is indented relative to its parent (16–20px per level)
- Parent nodes have an expand/collapse chevron; leaf nodes do not
- Chevron rotates on expand (same as expandable-cards pattern)
- Use `role="tree"` on the container, `role="treeitem"` on each node
- `aria-expanded="true|false"` on parent nodes
- `aria-level` indicates depth (1-based)
- Keyboard: Up/Down to navigate, Right to expand, Left to collapse, Enter to select
- Selected node has a visible highlight (background color)
- Connector lines (vertical + horizontal) are optional but recommended for deep trees

## Preferred Component

If `@fluentui/react-components` is available, use the Fluent `Tree` / `TreeItem` / `TreeItemLayout` components instead of building a custom tree.

**Storybook:** `datadisplay-tree` — query Storybook MCP for current props and usage examples.

```tsx
import { Tree, TreeItem, TreeItemLayout } from "@fluentui/react-components";

<Tree aria-label="Token hierarchy">
  <TreeItem itemType="branch">
    <TreeItemLayout>Colors (12)</TreeItemLayout>
    <Tree>
      <TreeItem itemType="leaf">
        <TreeItemLayout>colorBrandBackground</TreeItemLayout>
      </TreeItem>
    </Tree>
  </TreeItem>
</Tree>
```

The Fluent Tree handles `role="tree"`, `role="treeitem"`, `aria-expanded`, keyboard navigation (arrow keys, Enter), and indentation automatically.
Fall back to the manual example below only when `@fluentui/react-components` is unavailable.

> **Note:** `Tree`, `TreeItem`, `TreeItemLayout` are on the Fluent-direct allowlist (no DC wrapper exists). Import from `@fluentui/react-components` directly.

## Anti-patterns
- Don't expand the entire tree on load — expand only the first level by default
- Don't exceed 4–5 levels of depth — flatten or summarize beyond that
- Don't use tree view for flat lists — that's overkill
- Don't make every node a link — selection should update a detail pane, not navigate away

## Example (fallback)
```tsx
function TreeNode({ node, level = 1 }: { node: TreeItem; level?: number }) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <li role="treeitem" aria-expanded={hasChildren ? expanded : undefined}
      aria-level={level} aria-selected={selected === node.id}>
      <div className="tree-node" style={{ paddingLeft: `${level * 20}px` }}
        onClick={() => hasChildren ? setExpanded(!expanded) : onSelect(node.id)}>
        {hasChildren && (
          <ChevronIcon className={`tree-chevron ${expanded ? "open" : ""}`} />
        )}
        {node.icon}
        <span className="tree-label">{node.label}</span>
      </div>
      {expanded && hasChildren && (
        <ul role="group">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} level={level + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}
```

```css
[role="tree"], [role="group"] {
  list-style: none;
  margin: 0;
  padding: 0;
}
.tree-node {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  cursor: pointer;
  border-radius: 4px;
}
.tree-node:hover {
  background: var(--colorNeutralBackground1Hover);
}
[aria-selected="true"] > .tree-node {
  background: var(--colorBrandBackground2);
}
.tree-chevron {
  transition: transform 0.15s ease;
  flex-shrink: 0;
}
.tree-chevron.open {
  transform: rotate(90deg);
}
.tree-label {
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```
