module.exports = function checkCopyAction(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/clipboard\.writeText|navigator\.clipboard/i.test(fullText)) return;

  if (!/aria-label/i.test(fullText)) {
    fail("copy-action", 'Clipboard write found but copy button has no aria-label ("Copy [what]")', filePath);
  } else {
    pass("copy-action", filePath);
  }
};
