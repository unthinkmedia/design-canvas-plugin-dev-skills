module.exports = function checkColorSwatch(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/color[-_]?swatch/i.test(fullText)) return;

  if (!/border/.test(fullText)) {
    fail("color-swatch-border", "Color swatch found but no border defined — light colors disappear on white", filePath);
  } else {
    pass("color-swatch-border", filePath);
  }
  if (!/aria-hidden/i.test(fullText)) {
    fail("color-swatch-hidden", 'Color swatch should have aria-hidden="true"', filePath);
  } else {
    pass("color-swatch-hidden", filePath);
  }
};
