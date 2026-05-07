module.exports = function checkGridGallery(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/gallery|role\s*[=:]\s*["']grid["']/i.test(fullText)) return;
  if (!/role\s*[=:]\s*["']gridcell["']|role\s*[=:]\s*["']option["']/i.test(fullText)) return;

  if (!/aria-label/i.test(fullText)) {
    fail("gallery-item-label", "Gallery items missing aria-label", filePath);
  } else {
    pass("gallery-item-label", filePath);
  }
};
