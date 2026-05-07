import type { ExtractResult } from '../state/types';

/**
 * CSS/SCSS/Tailwind parser — extracts variables and custom properties
 * from stylesheets and config files.
 */
export async function extractFromCSS(
  file: File,
  onProgress?: (message: string, pct: number) => void,
): Promise<ExtractResult> {
  onProgress?.('Reading stylesheet...', 10);
  const content = await file.text();

  onProgress?.('Parsing variables...', 40);

  const colors: Record<string, string> = {};
  const typography: Record<string, { fontFamily: string; fontSize: string; fontWeight?: number }> = {};
  const rounded: Record<string, string> = {};
  const spacing: Record<string, string> = {};
  const cssVariables: Record<string, string> = {};

  // Extract CSS custom properties
  const customPropRegex = /--([\w-]+)\s*:\s*([^;]+)/g;
  let match;
  while ((match = customPropRegex.exec(content)) !== null) {
    const name = match[1];
    const value = match[2].trim();
    cssVariables[`--${name}`] = value;

    // Classify the variable
    if (/^#[0-9a-f]{3,8}$/i.test(value) || /^(rgb|hsl)a?\(/.test(value)) {
      colors[name] = value;
    } else if (/^\d+(\.\d+)?(px|rem|em)$/.test(value)) {
      if (name.includes('radius') || name.includes('rounded')) {
        rounded[name] = value;
      } else if (name.includes('space') || name.includes('gap') || name.includes('margin') || name.includes('padding')) {
        spacing[name] = value;
      }
    } else if (name.includes('font') || name.includes('type')) {
      if (name.includes('family')) {
        typography[name] = { fontFamily: value, fontSize: '16px' };
      }
    }
  }

  // Extract SCSS variables
  const scssVarRegex = /\$([\w-]+)\s*:\s*([^;]+)/g;
  while ((match = scssVarRegex.exec(content)) !== null) {
    const name = match[1];
    const value = match[2].trim();

    if (/^#[0-9a-f]{3,8}$/i.test(value) || /^(rgb|hsl)a?\(/.test(value)) {
      colors[name] = value;
    } else if (/^\d+(\.\d+)?(px|rem|em)$/.test(value)) {
      if (name.includes('radius') || name.includes('rounded')) {
        rounded[name] = value;
      } else {
        spacing[name] = value;
      }
    }
  }

  // Extract Tailwind theme values (basic support)
  const tailwindColorRegex = /['"]?([\w-]+)['"]?\s*:\s*['"]?(#[0-9a-fA-F]{3,8})['"]?/g;
  while ((match = tailwindColorRegex.exec(content)) !== null) {
    const name = match[1];
    const value = match[2];
    if (!colors[name]) {
      colors[name] = value;
    }
  }

  onProgress?.('Done', 100);

  return {
    colors,
    typography,
    rounded,
    spacing,
    components: {},
    cssVariables: Object.keys(cssVariables).length > 0 ? cssVariables : undefined,
  };
}
