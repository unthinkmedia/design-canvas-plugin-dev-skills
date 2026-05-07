module.exports = function checkPageOverlay(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/page[-_]?overlay|highlight[-_]?box/i.test(fullText)) return;

  if (!/pointer-events/i.test(fullText)) {
    fail("page-overlay-pointer", "Page overlay found but no pointer-events management", filePath);
  } else {
    pass("page-overlay-pointer", filePath);
  }
};
