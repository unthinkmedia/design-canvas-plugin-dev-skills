module.exports = function checkLiveDataStream(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/log[-_]?view|log[-_]?entries|log[-_]?stream/i.test(fullText)) return;

  if (!/scrollIntoView|scrollTo|scrollTop/i.test(fullText)) {
    fail("live-data-scroll", "Log/stream view found but no auto-scroll logic detected", filePath);
  } else {
    pass("live-data-scroll", filePath);
  }
};
