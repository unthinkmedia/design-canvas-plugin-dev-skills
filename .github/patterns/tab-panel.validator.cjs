module.exports = function checkTabPanel(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/role\s*[=:]\s*["']tablist["']/i.test(fullText)) return;

  if (!/role\s*[=:]\s*["']tabpanel["']/i.test(fullText)) {
    fail("tab-panel-missing", 'Found role="tablist" but no role="tabpanel"', filePath);
  } else {
    pass("tab-panel-missing", filePath);
  }
  if (!/aria-selected/i.test(fullText)) {
    fail("tab-selected", "Tab elements missing aria-selected attribute", filePath);
  } else {
    pass("tab-selected", filePath);
  }
};
