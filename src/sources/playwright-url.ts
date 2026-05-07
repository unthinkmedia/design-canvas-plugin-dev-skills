import type { ExtractResult, AgentBridge, ExtractionRecipe } from '../state/types';

/**
 * Playwright URL adapter — delegates to the Copilot agent which drives
 * the Playwright MCP tools for full-fidelity remote page extraction.
 */
export async function extractFromUrl(
  url: string,
  agent: AgentBridge,
  options?: {
    recipe?: ExtractionRecipe['hints'];
    interactive?: boolean;
    depth?: number;
    maxPages?: number;
    navSelector?: string;
    viewports?: number[];
  },
  onProgress?: (message: string, pct: number) => void,
): Promise<ExtractResult> {
  onProgress?.('Navigating to URL...', 5);

  const result = await agent.request<ExtractResult>('extract-url', {
    url,
    recipe: options?.recipe,
    interactive: options?.interactive ?? true,
    parseStylesheets: true,
    depth: options?.depth ?? 1,
    maxPages: options?.maxPages ?? 5,
    navSelector: options?.navSelector ?? 'nav a[href]',
    viewports: options?.viewports ?? [1440],
  });

  onProgress?.('Extraction complete', 100);
  return result;
}
