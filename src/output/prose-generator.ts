import type { DesignTokens, CopilotService } from '../state/types';

/**
 * Generate prose sections for the DESIGN.md using Copilot.
 */
export async function generateProse(
  tokens: DesignTokens,
  copilot: CopilotService,
  metadata?: { mood?: string },
): Promise<string> {
  const tokenSummary = buildTokenSummary(tokens);

  const prompt = `You are a design system documentation writer. Given these design tokens, write the markdown prose sections for a DESIGN.md file.

Tokens:
${tokenSummary}

${metadata?.mood ? `Mood/aesthetic context: ${metadata.mood}\n` : ''}

Write these sections in order. Each section should be 2-4 sentences, concise and actionable:
1. ## Overview — Brand identity and design philosophy
2. ## Colors — Palette rationale, primary vs accent usage
3. ## Typography — Type scale strategy, when to use each level
4. ## Layout — Spacing philosophy, grid approach
5. ## Elevation & Depth — Shadow/depth strategy (if shadows exist)
6. ## Shapes — Border radius language
7. ## Components — How tokens combine into components
8. ## Do's and Don'ts — Key guardrails

Use markdown headers (##). Do NOT include the YAML front matter. Only return the prose sections.`;

  try {
    const prose = await copilot.chat(prompt);
    return prose.trim();
  } catch {
    // Copilot unavailable — return minimal stub
    return generateFallbackProse(tokens);
  }
}

/**
 * Build a human-readable summary of tokens for the Copilot prompt.
 */
function buildTokenSummary(tokens: DesignTokens): string {
  const lines: string[] = [];

  lines.push(`Design System: ${tokens.name}`);
  if (tokens.description) lines.push(`Description: ${tokens.description}`);

  if (Object.keys(tokens.colors).length > 0) {
    lines.push(`\nColors (${Object.keys(tokens.colors).length}):`);
    for (const [name, val] of Object.entries(tokens.colors)) {
      const hex = typeof val === 'string' ? val : val.value;
      lines.push(`  ${name}: ${hex}`);
    }
  }

  if (Object.keys(tokens.typography).length > 0) {
    lines.push(`\nTypography (${Object.keys(tokens.typography).length}):`);
    for (const [name, val] of Object.entries(tokens.typography)) {
      lines.push(`  ${name}: ${val.fontFamily} ${val.fontSize}/${val.fontWeight ?? 400}`);
    }
  }

  if (Object.keys(tokens.spacing).length > 0) {
    lines.push(`\nSpacing: ${Object.values(tokens.spacing).join(', ')}`);
  }

  if (Object.keys(tokens.rounded).length > 0) {
    lines.push(`\nBorder radii: ${Object.entries(tokens.rounded).map(([k, v]) => `${k}=${v}`).join(', ')}`);
  }

  if (Object.keys(tokens.components).length > 0) {
    lines.push(`\nComponents (${Object.keys(tokens.components).length}): ${Object.keys(tokens.components).join(', ')}`);
  }

  return lines.join('\n');
}

/**
 * Fallback prose when Copilot is unavailable.
 */
function generateFallbackProse(tokens: DesignTokens): string {
  const sections: string[] = [];

  sections.push(`## Overview\n\n${tokens.name} design system.`);

  if (Object.keys(tokens.colors).length > 0) {
    sections.push(`## Colors\n\nThe palette includes ${Object.keys(tokens.colors).length} core colors.`);
  }

  if (Object.keys(tokens.typography).length > 0) {
    sections.push(`## Typography\n\nThe type scale defines ${Object.keys(tokens.typography).length} levels.`);
  }

  if (Object.keys(tokens.spacing).length > 0) {
    sections.push(`## Layout\n\nSpacing follows a consistent scale: ${Object.values(tokens.spacing).join(', ')}.`);
  }

  if (Object.keys(tokens.rounded).length > 0) {
    sections.push(`## Shapes\n\nBorder radii: ${Object.entries(tokens.rounded).map(([k, v]) => `${k} (${v})`).join(', ')}.`);
  }

  if (Object.keys(tokens.components).length > 0) {
    sections.push(`## Components\n\n${Object.keys(tokens.components).length} component tokens defined.`);
  }

  return sections.join('\n\n');
}
