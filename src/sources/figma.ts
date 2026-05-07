import type { ExtractResult, AgentBridge } from '../state/types';

/**
 * Figma adapter — uses the Copilot agent to call Figma MCP tools.
 */
export async function extractFromFigma(
  figmaUrl: string,
  agent: AgentBridge,
  onProgress?: (message: string, pct: number) => void,
): Promise<ExtractResult> {
  onProgress?.('Connecting to Figma...', 10);

  const result = await agent.request<ExtractResult>('extract-figma', {
    url: figmaUrl,
  });

  onProgress?.('Figma extraction complete', 100);
  return result;
}
