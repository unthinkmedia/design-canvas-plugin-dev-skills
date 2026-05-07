module.exports = function checkComparisonView(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/comparison[-_]?slider|comparison[-_]?view|split[-_]?view/i.test(fullText)) return;

  if (!/role\s*[=:]\s*["']separator["']/i.test(fullText) && !/side-by-side/i.test(fullText)) {
    fail("comparison-separator", 'Comparison slider handle missing role="separator"', filePath);
  } else {
    pass("comparison-separator", filePath);
  }
};
