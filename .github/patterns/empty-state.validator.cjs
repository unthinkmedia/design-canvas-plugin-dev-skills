module.exports = function checkEmptyState(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/empty[-_]?state/i.test(fullText)) return;

  if (!/text-align:\s*center|align-items:\s*center|alignItems/i.test(fullText)) {
    fail("empty-state-centered", "Empty state found but content doesn't appear to be centered", filePath);
  } else {
    pass("empty-state-centered", filePath);
  }
};
