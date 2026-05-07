import { stringify } from 'yaml';
import type { DesignTokens, PluginState, TokenEntry, TypographyToken, ComponentToken } from '../state/types';

/**
 * Serialize the plugin's token state into a DesignTokens structure.
 */
export function stateToDesignTokens(state: PluginState): DesignTokens {
  return {
    version: 'alpha',
    name: state.settings.name || 'Untitled Design System',
    description: state.settings.description || undefined,
    colors: flattenGroup(state.tokens.colors) as Record<string, { value: string }>,
    typography: flattenGroup(state.tokens.typography) as Record<string, TypographyToken>,
    rounded: flattenGroup(state.tokens.rounded) as Record<string, string>,
    spacing: flattenGroup(state.tokens.spacing) as Record<string, string | number>,
    components: flattenGroup(state.tokens.components) as Record<string, ComponentToken>,
  };
}

/**
 * Flatten TokenEntry records into plain key→value pairs for YAML output.
 */
function flattenGroup(entries: Record<string, TokenEntry>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(entries)) {
    result[key] = entry.value;
  }
  return result;
}

/**
 * Serialize DesignTokens to YAML front matter string.
 */
export function serializeYAML(
  tokens: DesignTokens,
  options?: { includeProvenance?: boolean; provenanceMap?: Record<string, Record<string, string>> },
): string {
  // Build the data object for YAML
  const data: Record<string, unknown> = {
    version: tokens.version,
    name: tokens.name,
  };

  if (tokens.description) {
    data.description = tokens.description;
  }

  // Colors — flatten to simple key: value
  if (Object.keys(tokens.colors).length > 0) {
    const colors: Record<string, string> = {};
    for (const [key, val] of Object.entries(tokens.colors)) {
      colors[key] = typeof val === 'string' ? val : val.value;
    }
    data.colors = colors;
  }

  if (Object.keys(tokens.typography).length > 0) {
    data.typography = tokens.typography;
  }

  if (Object.keys(tokens.rounded).length > 0) {
    data.rounded = tokens.rounded;
  }

  if (Object.keys(tokens.spacing).length > 0) {
    data.spacing = tokens.spacing;
  }

  if (Object.keys(tokens.components).length > 0) {
    data.components = tokens.components;
  }

  let yaml = stringify(data, { lineWidth: 0 });

  // Add provenance comments if requested
  if (options?.includeProvenance && options.provenanceMap) {
    for (const [group, entries] of Object.entries(options.provenanceMap)) {
      for (const [key, source] of Object.entries(entries)) {
        // Add inline comment after the value line
        const pattern = new RegExp(`(${key}:.+)$`, 'm');
        yaml = yaml.replace(pattern, `$1     # from: ${source}`);
      }
    }
  }

  return `---\n${yaml}---`;
}

/**
 * Build a provenance map from the token store for comment generation.
 */
export function buildProvenanceMap(
  tokens: PluginState['tokens'],
  sources: PluginState['sources'],
): Record<string, Record<string, string>> {
  const map: Record<string, Record<string, string>> = {};

  for (const [group, entries] of Object.entries(tokens)) {
    map[group] = {};
    for (const [key, entry] of Object.entries(entries as Record<string, TokenEntry>)) {
      if (entry.provenance.length > 0) {
        // Use highest confidence source
        const best = entry.provenance.reduce((a, b) =>
          a.confidence >= b.confidence ? a : b,
        );
        const source = sources.find((s) => s.id === best.sourceId);
        map[group][key] = source?.label ?? best.sourceId;
      }
    }
  }

  return map;
}
