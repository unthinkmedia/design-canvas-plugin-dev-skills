const { findJsxElements, findJsxByAttribute } = require("./ast-helpers.cjs");

module.exports = function checkSearch(sourceFile, filePath, { pass, fail }) {
  const searchBoxes = [
    ...findJsxElements(sourceFile, "SearchBox"),
    ...findJsxElements(sourceFile, "SearchInput"),
    ...findJsxByAttribute(sourceFile, "type", "search"),
    ...findJsxByAttribute(sourceFile, "role", "searchbox"),
  ];
  if (searchBoxes.length === 0) return;

  const fullText = sourceFile.getFullText();
  const hasAriaLabel = fullText.includes("aria-label") || fullText.includes("ariaLabel");
  let hasRole = fullText.includes('role="searchbox"') || fullText.includes("role={'searchbox'}");
  if (findJsxElements(sourceFile, "SearchBox").length > 0) hasRole = true;

  if (!hasAriaLabel) fail("search-aria-label", "Search input missing aria-label", filePath);
  else pass("search-aria-label", filePath);

  if (!hasRole) fail("search-role", 'Search input missing role="searchbox"', filePath);
  else pass("search-role", filePath);
};
