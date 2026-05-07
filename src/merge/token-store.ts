import type { ExtractResult, TokenEntry, ProvenanceEntry, SourceType, PluginState, TypographyToken, ComponentToken } from '../state/types';

/** Confidence scores by source type */
const CONFIDENCE: Record<SourceType, number> = {
  'manual': 1.0,
  'figma': 0.95,
  'design-md': 0.90,
  'css': 0.85,
  'url': 0.75,
  'live-page': 0.70,
  'document': 0.60,
  'image': 0.50,
};

/**
 * Merge extraction results into the token store.
 * Handles deduplication, conflict detection, and provenance tracking.
 */
export function mergeExtractResult(
  existing: PluginState['tokens'],
  result: ExtractResult,
  sourceId: string,
  sourceType: SourceType,
): {
  tokens: PluginState['tokens'];
  conflicts: number;
} {
  const confidence = CONFIDENCE[sourceType];
  let conflicts = 0;

  const merged = { ...existing };

  // Merge colors
  merged.colors = mergeGroup(
    existing.colors,
    result.colors,
    sourceId,
    confidence,
  );

  // Merge typography
  merged.typography = mergeGroup(
    existing.typography,
    result.typography,
    sourceId,
    confidence,
  );

  // Merge rounded
  merged.rounded = mergeGroup(
    existing.rounded,
    result.rounded,
    sourceId,
    confidence,
  );

  // Merge spacing
  merged.spacing = mergeGroup(
    existing.spacing,
    result.spacing,
    sourceId,
    confidence,
  );

  // Merge components
  merged.components = mergeGroup(
    existing.components,
    result.components,
    sourceId,
    confidence,
  );

  // Count conflicts
  for (const group of Object.values(merged)) {
    for (const entry of Object.values(group)) {
      if (entry.conflict) conflicts++;
    }
  }

  return { tokens: merged, conflicts };
}

/**
 * Merge a group of tokens with provenance tracking and conflict detection.
 */
function mergeGroup(
  existing: Record<string, TokenEntry>,
  incoming: Record<string, unknown>,
  sourceId: string,
  confidence: number,
): Record<string, TokenEntry> {
  const result = { ...existing };

  for (const [key, value] of Object.entries(incoming)) {
    const provEntry: ProvenanceEntry = {
      sourceId,
      value: value as string | TypographyToken | ComponentToken,
      confidence,
    };

    if (!result[key]) {
      // New token — no conflict
      result[key] = {
        value: value as string | TypographyToken | ComponentToken,
        provenance: [provEntry],
        conflict: false,
        overridden: false,
      };
    } else {
      // Existing token — check for conflict
      const entry = result[key];
      const existingValue = normalizeValue(entry.value);
      const newValue = normalizeValue(value);

      entry.provenance.push(provEntry);

      if (existingValue !== newValue) {
        // Different values — it's a conflict
        // Higher confidence wins as the displayed value
        const maxConfidence = Math.max(...entry.provenance.map((p) => p.confidence));
        if (confidence >= maxConfidence) {
          entry.value = value as string | TypographyToken | ComponentToken;
        }
        entry.conflict = true;
      }
      // Same value — just add provenance, no conflict
    }
  }

  return result;
}

/**
 * Normalize a token value for comparison (handles objects and strings).
 */
function normalizeValue(value: unknown): string {
  if (typeof value === 'string') return value.toLowerCase().trim();
  if (typeof value === 'number') return String(value);
  return JSON.stringify(value);
}

/**
 * Resolve a conflict by setting a definitive value.
 */
export function resolveConflict(
  tokens: PluginState['tokens'],
  group: keyof PluginState['tokens'],
  key: string,
  value: string,
): PluginState['tokens'] {
  const updated = { ...tokens };
  const entry = updated[group][key];
  if (entry) {
    entry.value = value;
    entry.conflict = false;
    entry.overridden = true;
  }
  return updated;
}
