module.exports = function checkRemediationActions(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();

  // Guard: only check files that have remediation action patterns
  if (!/remediation[-_]?action|onDismiss|onFix/i.test(fullText)) return;

  // Check: all 4 actions should have aria-label
  const hasAriaLabel = /aria-label/i.test(fullText);
  if (!hasAriaLabel) {
    fail("remediation-aria-label", "Remediation action buttons missing aria-label", filePath);
  } else {
    pass("remediation-aria-label", filePath);
  }

  // Check: Fix button should exist with a preview/diff concept (never auto-apply)
  if (/auto[-_]?apply|autoFix/i.test(fullText) && !/preview|diff|confirm/i.test(fullText)) {
    fail("remediation-no-auto-fix", "Remediation Fix action should show a diff preview before applying — never auto-apply", filePath);
  } else {
    pass("remediation-no-auto-fix", filePath);
  }
};
