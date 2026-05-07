/**
 * Validator: accordion-vs-accordion-card
 *
 * Checks that Accordion Cards are not used for excessively long lists (10+ siblings),
 * and that plain accordions are not nested inside cards.
 */
module.exports = function checkAccordionVsAccordionCard(sourceFile, filePath, { pass, fail }) {
  const fullText = sourceFile.getFullText();

  // Guard: skip files that don't use any accordion-like patterns
  if (!/DCAccordionCard|aria-expanded/i.test(fullText)) return;

  // Check: DCAccordionCard should not appear 10+ times in a single file
  const accordionCardMatches = fullText.match(/DCAccordionCard/g);
  if (accordionCardMatches && accordionCardMatches.length >= 10) {
    fail(
      "accordion-card-overuse",
      "10+ DCAccordionCard instances in one file — consider using a plain Accordion (no card chrome) for high-density lists",
      filePath
    );
  } else {
    pass("accordion-card-overuse", filePath);
  }

  // Check: DCAccordionCard should not be nested inside another DCCard
  if (/DCCard[^]*?DCAccordionCard/s.test(fullText)) {
    fail(
      "accordion-card-double-nesting",
      "DCAccordionCard nested inside a DCCard creates double-border nesting — use plain accordion or remove outer card",
      filePath
    );
  } else {
    pass("accordion-card-double-nesting", filePath);
  }
};
