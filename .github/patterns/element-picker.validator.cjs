module.exports = function checkElementPicker(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();

  // DCElementPicker handles all ARIA automatically — auto-pass
  if (/DCElementPicker/i.test(fullText)) {
    pass("element-picker", filePath);
    return;
  }

  // Custom element picker: must have aria-pressed and aria-label
  if (!/aria-pressed/i.test(fullText) || !/pick|select|element/i.test(fullText)) return;

  if (!/aria-label/i.test(fullText)) {
    fail("element-picker", "Element picker button has aria-pressed but no aria-label", filePath);
  } else {
    pass("element-picker", filePath);
  }
};
