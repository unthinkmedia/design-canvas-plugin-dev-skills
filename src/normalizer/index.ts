import type { ExtractResult, TypographyToken } from '../state/types';

/**
 * Normalize raw extraction results into semantic token names.
 * Clusters colors, maps typography to a type scale, and derives spacing.
 */
export function normalizeResult(raw: ExtractResult): ExtractResult {
  return {
    colors: normalizeColors(raw.colors),
    typography: normalizeTypography(raw.typography),
    rounded: normalizeRounded(raw.rounded),
    spacing: normalizeSpacing(raw.spacing),
    components: raw.components,
    cssVariables: raw.cssVariables,
    metadata: raw.metadata,
  };
}

/**
 * Cluster colors and assign semantic names based on frequency and hue.
 */
function normalizeColors(colors: Record<string, string>): Record<string, string> {
  const entries = Object.entries(colors);
  if (entries.length === 0) return {};

  // If already named semantically, keep as-is
  const hasSemanticNames = entries.some(
    ([key]) => !key.startsWith('color-') && !key.startsWith('image-color-'),
  );
  if (hasSemanticNames) return colors;

  // Sort by frequency (key implies order from extraction)
  const sorted = entries.map(([, value]) => value);

  const result: Record<string, string> = {};
  const semanticNames = [
    'primary', 'secondary', 'tertiary', 'accent',
    'neutral', 'neutral-light', 'neutral-dark',
    'background', 'surface', 'on-primary',
  ];

  sorted.forEach((hex, i) => {
    const name = i < semanticNames.length ? semanticNames[i] : `color-${i + 1}`;
    result[name] = hex;
  });

  return result;
}

/**
 * Map extracted typography to a standard type scale.
 */
function normalizeTypography(
  typography: Record<string, TypographyToken>,
): Record<string, TypographyToken> {
  const entries = Object.entries(typography);
  if (entries.length === 0) return {};

  // If already named semantically, keep as-is
  const hasSemanticNames = entries.some(([key]) => !key.startsWith('type-'));
  if (hasSemanticNames) return typography;

  // Sort by font size (largest first)
  const sorted = entries
    .map(([, token]) => token)
    .sort((a, b) => parseFloat(b.fontSize) - parseFloat(a.fontSize));

  const scaleNames = [
    'headline-lg', 'headline-md', 'headline-sm',
    'body-lg', 'body-md', 'body-sm',
    'label-lg', 'label-md', 'label-sm', 'caption',
  ];

  const result: Record<string, TypographyToken> = {};
  sorted.forEach((token, i) => {
    const name = i < scaleNames.length ? scaleNames[i] : `type-${i + 1}`;
    result[name] = token;
  });

  return result;
}

/**
 * Map border radii to a standard scale.
 */
function normalizeRounded(rounded: Record<string, string>): Record<string, string> {
  const entries = Object.entries(rounded);
  if (entries.length === 0) return {};

  const hasSemanticNames = entries.some(([key]) => !key.startsWith('radius-'));
  if (hasSemanticNames) return rounded;

  const sorted = entries
    .map(([, val]) => val)
    .sort((a, b) => parseFloat(a) - parseFloat(b));

  const scaleNames = ['sm', 'md', 'lg', 'xl', 'full'];
  const result: Record<string, string> = {};

  sorted.forEach((val, i) => {
    // Detect "full" round (pill shape)
    if (parseFloat(val) >= 999) {
      result['full'] = val;
    } else {
      const name = i < scaleNames.length ? scaleNames[i] : `radius-${i + 1}`;
      result[name] = val;
    }
  });

  return result;
}

/**
 * Map spacing values to a standard scale.
 */
function normalizeSpacing(
  spacing: Record<string, string | number>,
): Record<string, string | number> {
  const entries = Object.entries(spacing);
  if (entries.length === 0) return {};

  const hasSemanticNames = entries.some(([key]) => !key.startsWith('space-'));
  if (hasSemanticNames) return spacing;

  const sorted = entries
    .map(([, val]) => (typeof val === 'number' ? val : parseFloat(val)))
    .sort((a, b) => a - b);

  const scaleNames = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];
  const result: Record<string, string | number> = {};

  // Deduplicate
  const unique = [...new Set(sorted)];
  unique.forEach((val, i) => {
    const name = i < scaleNames.length ? scaleNames[i] : `space-${i + 1}`;
    result[name] = `${val}px`;
  });

  return result;
}
