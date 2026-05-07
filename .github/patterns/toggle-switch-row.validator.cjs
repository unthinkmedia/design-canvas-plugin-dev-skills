module.exports = function checkToggleSwitchRow(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/role\s*[=:]\s*["']switch["']/i.test(fullText)) return;

  if (!/aria-checked/i.test(fullText)) {
    fail("toggle-switch-checked", "Toggle switch missing aria-checked attribute", filePath);
  } else {
    pass("toggle-switch-checked", filePath);
  }
};
