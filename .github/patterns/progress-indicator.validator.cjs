module.exports = function checkProgressIndicator(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/role\s*[=:]\s*["']progressbar["']/i.test(fullText)) return;

  if (!/aria-valuenow/i.test(fullText)) {
    fail("progress-valuenow", "Progress bar missing aria-valuenow", filePath);
  } else {
    pass("progress-valuenow", filePath);
  }
};
