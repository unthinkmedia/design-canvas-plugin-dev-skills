module.exports = function checkSeverityBadges(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/severity|critical|warning/i.test(fullText) || !/badge|Badge/i.test(fullText)) return;

  if (!/aria-label/i.test(fullText)) {
    fail("severity-badges", "Severity badges detected but no aria-label found", filePath);
  } else {
    pass("severity-badges", filePath);
  }
};
