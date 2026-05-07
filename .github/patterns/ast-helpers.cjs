/**
 * Shared AST helpers for pattern validators.
 * Usage: const { findJsxElements, findJsxByAttribute } = require("./ast-helpers.cjs");
 */

function findJsxElements(sourceFile, tagName) {
  const elements = [];
  sourceFile.forEachDescendant((node) => {
    if (
      node.getKindName() === "JsxOpeningElement" ||
      node.getKindName() === "JsxSelfClosingElement"
    ) {
      const text = node.getTagNameNode?.()?.getText?.() || "";
      if (text === tagName || text.endsWith(tagName)) {
        elements.push(node.getParent?.() || node);
      }
    }
  });
  return elements;
}

function findJsxByAttribute(sourceFile, attrName, attrValue) {
  const elements = [];
  sourceFile.forEachDescendant((node) => {
    if (
      node.getKindName() === "JsxAttribute" &&
      node.getNameNode?.()?.getText?.() === attrName
    ) {
      const val = node.getInitializer?.()?.getText?.() || "";
      if (!attrValue || val.includes(attrValue)) {
        elements.push(node.getParent()?.getParent?.() || node);
      }
    }
  });
  return elements;
}

module.exports = { findJsxElements, findJsxByAttribute };
