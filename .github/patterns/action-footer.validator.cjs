module.exports = function checkActionFooter(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  const hasFooter =
    fullText.includes("action-footer") ||
    fullText.includes("ActionFooter") ||
    fullText.includes("<footer");
  if (!hasFooter) return;

  const hasStickyPattern =
    fullText.includes("flex-shrink") ||
    fullText.includes("flexShrink") ||
    fullText.includes("<footer");

  if (!hasStickyPattern) {
    fail("footer-sticky", "Action footer may not be pinned — needs flex-shrink: 0 or <footer> element", filePath);
  } else {
    pass("footer-sticky", filePath);
  }
};
