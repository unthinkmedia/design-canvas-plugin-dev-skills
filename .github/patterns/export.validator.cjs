module.exports = function checkExport(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/blob|createObjectURL/i.test(fullText)) return;

  if (!/\.download\b|download\s*=/i.test(fullText)) {
    fail("export-download", "Export action found but no `download` attribute set on the anchor element", filePath);
  } else {
    pass("export-download", filePath);
  }
};
