import type { ExtractResult } from '../state/types';

/**
 * Extraction script that runs inside the page context.
 * Crawls all visible elements and extracts design tokens from computed styles.
 */
function extractFromDOM(root: Element = document.body): ExtractResult {
  const rgbToHex = (rgb: string): string | null => {
    const m = rgb.match(/\d+/g);
    if (!m || m.length < 3) return null;
    return (
      '#' +
      [m[0], m[1], m[2]].map((x) => (+x).toString(16).padStart(2, '0')).join('')
    );
  };

  const colors = new Map<string, number>();
  const fonts = new Map<string, number>();
  const spacings = new Set<number>();
  const radii = new Set<number>();
  const shadows = new Set<string>();
  const components: Array<{
    tag: string;
    role: string;
    styles: Record<string, string | null>;
  }> = [];

  for (const el of root.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);

    // Colors
    for (const prop of ['color', 'backgroundColor', 'borderColor'] as const) {
      const val = cs[prop as keyof CSSStyleDeclaration] as string;
      if (val && val !== 'rgba(0, 0, 0, 0)' && val !== 'transparent') {
        const hex = rgbToHex(val);
        if (hex) colors.set(hex, (colors.get(hex) || 0) + 1);
      }
    }

    // Typography
    const fontKey = [
      cs.fontFamily,
      cs.fontSize,
      cs.fontWeight,
      cs.lineHeight,
      cs.letterSpacing,
    ].join('|');
    fonts.set(fontKey, (fonts.get(fontKey) || 0) + 1);

    // Spacing
    for (const prop of [
      'marginTop',
      'marginBottom',
      'paddingTop',
      'paddingBottom',
      'gap',
    ] as const) {
      const px = parseFloat(cs[prop as keyof CSSStyleDeclaration] as string);
      if (px > 0 && px < 200) spacings.add(Math.round(px));
    }

    // Border radius
    const radius = parseFloat(cs.borderRadius);
    if (radius > 0) radii.add(Math.round(radius));

    // Shadows
    if (cs.boxShadow && cs.boxShadow !== 'none') shadows.add(cs.boxShadow);

    // Components
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute('role') || tag;
    if (
      ['button', 'a', 'input', 'select'].includes(tag) ||
      ['button', 'link', 'tab'].includes(role)
    ) {
      if (components.length < 20) {
        components.push({
          tag,
          role,
          styles: {
            bg: rgbToHex(cs.backgroundColor),
            fg: rgbToHex(cs.color as string),
            fontSize: cs.fontSize,
            fontWeight: cs.fontWeight,
            radius: cs.borderRadius,
            padding: cs.padding,
            shadow: cs.boxShadow,
          },
        });
      }
    }
  }

  // Convert to ExtractResult
  const sortedColors = [...colors.entries()].sort((a, b) => b[1] - a[1]);
  const colorResult: Record<string, string> = {};
  sortedColors.slice(0, 20).forEach(([hex], i) => {
    colorResult[`color-${i + 1}`] = hex;
  });

  const sortedFonts = [...fonts.entries()].sort((a, b) => b[1] - a[1]);
  const typographyResult: Record<string, { fontFamily: string; fontSize: string; fontWeight?: number; lineHeight?: string; letterSpacing?: string }> = {};
  sortedFonts.slice(0, 10).forEach(([key], i) => {
    const [fontFamily, fontSize, fontWeight, lineHeight, letterSpacing] = key.split('|');
    typographyResult[`type-${i + 1}`] = {
      fontFamily: fontFamily.split(',')[0].replace(/['"]/g, '').trim(),
      fontSize,
      fontWeight: parseInt(fontWeight) || undefined,
      lineHeight: lineHeight !== 'normal' ? lineHeight : undefined,
      letterSpacing: letterSpacing !== 'normal' ? letterSpacing : undefined,
    };
  });

  const spacingResult: Record<string, number> = {};
  [...spacings].sort((a, b) => a - b).forEach((val, i) => {
    spacingResult[`space-${i + 1}`] = val;
  });

  const roundedResult: Record<string, string> = {};
  [...radii].sort((a, b) => a - b).forEach((val, i) => {
    roundedResult[`radius-${i + 1}`] = `${val}px`;
  });

  const componentResult: Record<string, Record<string, string | undefined>> = {};
  components.forEach((comp, i) => {
    componentResult[`${comp.tag}-${i + 1}`] = {
      backgroundColor: comp.styles.bg ?? undefined,
      textColor: comp.styles.fg ?? undefined,
      rounded: comp.styles.radius ?? undefined,
      padding: comp.styles.padding ?? undefined,
    };
  });

  return {
    colors: colorResult,
    typography: typographyResult,
    rounded: roundedResult,
    spacing: spacingResult,
    components: componentResult,
  };
}

/**
 * Live page adapter — runs in the browser context with direct DOM access.
 */
export async function extractLivePage(
  scope?: HTMLElement,
  onProgress?: (message: string, pct: number) => void,
): Promise<ExtractResult> {
  onProgress?.('Scanning page elements...', 10);
  const root = scope ?? document.body;

  onProgress?.('Extracting computed styles...', 30);
  const result = extractFromDOM(root);

  onProgress?.('Processing tokens...', 80);

  // Also try to grab CSS custom properties from accessible stylesheets
  const cssVariables: Record<string, string> = {};
  try {
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule instanceof CSSStyleRule && rule.style) {
            for (let i = 0; i < rule.style.length; i++) {
              const prop = rule.style[i];
              if (prop.startsWith('--')) {
                cssVariables[prop] = rule.style.getPropertyValue(prop).trim();
              }
            }
          }
        }
      } catch {
        // Cross-origin stylesheet — skip
      }
    }
  } catch {
    // StyleSheets API not available
  }

  if (Object.keys(cssVariables).length > 0) {
    result.cssVariables = cssVariables;
  }

  onProgress?.('Done', 100);
  return result;
}
