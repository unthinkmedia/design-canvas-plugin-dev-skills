module.exports = function checkWizardStepper(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();
  if (!/wizard[-_]?step|stepper/i.test(fullText)) return;

  if (!/aria-current/i.test(fullText)) {
    fail("wizard-current", 'Wizard steps missing aria-current="step" on active step', filePath);
  } else {
    pass("wizard-current", filePath);
  }
};
