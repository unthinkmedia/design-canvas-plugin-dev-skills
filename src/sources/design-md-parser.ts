import { parse } from 'yaml';
import type { ExtractResult, TypographyToken, ComponentToken } from '../state/types';

/**
 * Existing DESIGN.md parser — imports as a baseline with full token structure.
 */
export async function extractFromDesignMd(
  file: File,
  onProgress?: (message: string, pct: number) => void,
): Promise<ExtractResult> {
  onProgress?.('Reading DESIGN.md...', 10);
  const content = await file.text();

  onProgress?.('Parsing YAML front matter...', 40);

  // Extract YAML front matter between --- markers
  const frontMatterMatch = content.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!frontMatterMatch) {
    onProgress?.('No YAML front matter found', 100);
    return { colors: {}, typography: {}, rounded: {}, spacing: {}, components: {} };
  }

  const data = parse(frontMatterMatch[1]);
  if (!data) {
    onProgress?.('Failed to parse YAML', 100);
    return { colors: {}, typography: {}, rounded: {}, spacing: {}, components: {} };
  }

  onProgress?.('Mapping tokens...', 70);

  // Map YAML structure to ExtractResult
  const colors: Record<string, string> = {};
  if (data.colors) {
    for (const [key, val] of Object.entries(data.colors)) {
      if (typeof val === 'string') {
        colors[key] = val;
      } else if (typeof val === 'object' && val && 'value' in val) {
        colors[key] = (val as { value: string }).value;
      }
    }
  }

  const typography: Record<string, TypographyToken> = {};
  if (data.typography) {
    for (const [key, val] of Object.entries(data.typography)) {
      if (typeof val === 'object' && val) {
        typography[key] = val as TypographyToken;
      }
    }
  }

  const rounded: Record<string, string> = {};
  if (data.rounded) {
    for (const [key, val] of Object.entries(data.rounded)) {
      rounded[key] = String(val);
    }
  }

  const spacing: Record<string, string | number> = {};
  if (data.spacing) {
    for (const [key, val] of Object.entries(data.spacing)) {
      spacing[key] = val as string | number;
    }
  }

  const components: Record<string, ComponentToken> = {};
  if (data.components) {
    for (const [key, val] of Object.entries(data.components)) {
      if (typeof val === 'object' && val) {
        components[key] = val as ComponentToken;
      }
    }
  }

  onProgress?.('Done', 100);

  return { colors, typography, rounded, spacing, components };
}
