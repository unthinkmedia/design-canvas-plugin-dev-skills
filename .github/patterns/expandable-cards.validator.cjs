module.exports = function checkExpandableCards(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!fullText.includes("aria-expanded")) return;

  const hasKeyHandler = fullText.includes("onKeyDown") || fullText.includes("onKeyUp");
  if (!hasKeyHandler) {
    fail("expandable-keyboard", "Expandable cards missing keyboard handler (onKeyDown/onKeyUp for Enter/Space)", filePath);
  } else {
    pass("expandable-keyboard", filePath);
  }
};
