module.exports = function checkSummaryCounterBar(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/summary[-_]?counter|counter[-_]?bar/i.test(fullText)) return;

  if (!/role\s*[=:]\s*["']status["']|aria-live/i.test(fullText)) {
    fail("summary-counter-live", 'Summary counter bar missing role="status" or aria-live for live updates', filePath);
  } else {
    pass("summary-counter-live", filePath);
  }
};
