module.exports = function checkScoreGauge(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/score[-_]?gauge|role\s*[=:]\s*["']meter["']/i.test(fullText)) return;

  if (!/aria-valuenow/i.test(fullText)) {
    fail("score-gauge-value", "Score gauge missing aria-valuenow", filePath);
  } else {
    pass("score-gauge-value", filePath);
  }
  if (!/aria-label/i.test(fullText)) {
    fail("score-gauge-label", "Score gauge missing aria-label", filePath);
  } else {
    pass("score-gauge-label", filePath);
  }
};
