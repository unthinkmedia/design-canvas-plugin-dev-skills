module.exports = function checkTreeView(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/role\s*[=:]\s*["']tree["']/i.test(fullText)) return;

  if (!/role\s*[=:]\s*["']treeitem["']/i.test(fullText)) {
    fail("tree-treeitem", 'Found role="tree" but no role="treeitem"', filePath);
  } else {
    pass("tree-treeitem", filePath);
  }
  if (!/aria-level/i.test(fullText)) {
    fail("tree-level", "Tree items missing aria-level attribute", filePath);
  } else {
    pass("tree-level", filePath);
  }
};
