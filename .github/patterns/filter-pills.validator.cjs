module.exports = function checkFilterPills(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/filter[-_]?pill/i.test(fullText) && !((/pill/i.test(fullText)) && /aria-pressed/i.test(fullText))) return;

  if (!/role\s*[=:]\s*["']group["']/i.test(fullText)) {
    fail("filter-pills-group", 'Filter pills container missing role="group"', filePath);
  } else {
    pass("filter-pills-group", filePath);
  }
};
