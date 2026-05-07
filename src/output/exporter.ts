import type { PluginContext, PluginState, DesignTokens } from '../state/types';
import { stateToDesignTokens, serializeYAML, buildProvenanceMap } from './yaml-serializer';
import { generateProse } from './prose-generator';

export interface ExportOptions {
  path?: string;
  mode?: 'overwrite' | 'merge';
  generateProse?: boolean;
}

/**
 * Export the current token state as a DESIGN.md file.
 */
export async function exportDesignMd(
  state: PluginState,
  ctx: PluginContext,
  options?: ExportOptions,
): Promise<{ path: string; tokenCount: number }> {
  const outputPath = options?.path ?? state.settings.outputPath ?? 'DESIGN.md';
  const tokens = stateToDesignTokens(state);
  const tokenCount = countTokens(tokens);

  // Build YAML front matter
  const provenanceMap = state.settings.includeProvenance
    ? buildProvenanceMap(state.tokens, state.sources)
    : undefined;

  const yaml = serializeYAML(tokens, {
    includeProvenance: state.settings.includeProvenance,
    provenanceMap,
  });

  // Generate prose (if enabled and Copilot is available)
  let prose = '';
  if (options?.generateProse !== false) {
    // Check if we already have prose sections
    const existingProse = Object.entries(state.prose)
      .map(([, content]) => content)
      .join('\n\n');

    if (existingProse) {
      prose = existingProse;
    } else {
      try {
        const metadata = findMoodMetadata(state);
        prose = await generateProse(tokens, ctx.services.copilot, metadata);
      } catch {
        // Skip prose if Copilot unavailable
      }
    }
  }

  // Compose final file content
  const content = prose ? `${yaml}\n\n${prose}\n` : `${yaml}\n`;

  // Write file
  await ctx.services.writeFile(outputPath, content);
  ctx.services.notify.toast(`Written to ${outputPath}`, 'success');

  // Open in editor
  await ctx.services.openFile(outputPath);

  return { path: outputPath, tokenCount };
}

/**
 * Count total tokens across all groups.
 */
function countTokens(tokens: DesignTokens): number {
  return (
    Object.keys(tokens.colors).length +
    Object.keys(tokens.typography).length +
    Object.keys(tokens.rounded).length +
    Object.keys(tokens.spacing).length +
    Object.keys(tokens.components).length
  );
}

/**
 * Find mood metadata from any source that provided it.
 */
function findMoodMetadata(state: PluginState): { mood?: string } | undefined {
  // Metadata is stored on sources — we'd need to track it separately
  // For now return undefined; will be enhanced with source metadata tracking
  return undefined;
}
