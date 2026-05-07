module.exports = function checkToolbarModeSwitcher(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/role\s*[=:]\s*["']toolbar["']/i.test(fullText)) return;

  if (!/aria-label/i.test(fullText)) {
    fail("toolbar-aria-label", "Toolbar element found but no aria-label on the container", filePath);
  } else {
    pass("toolbar-aria-label", filePath);
  }
  if (!/aria-pressed/i.test(fullText)) {
    fail("toolbar-aria-pressed", "Toolbar found but toggle buttons have no aria-pressed attribute", filePath);
  } else {
    pass("toolbar-aria-pressed", filePath);
  }
};
