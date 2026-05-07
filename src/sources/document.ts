import type { ExtractResult, CopilotService } from '../state/types';

/**
 * Document adapter — uses Copilot to analyze PDFs, brand guides,
 * and other text documents to extract structured token data.
 */
export async function extractFromDocument(
  file: File,
  copilot: CopilotService,
  onProgress?: (message: string, pct: number) => void,
): Promise<ExtractResult> {
  onProgress?.('Reading document...', 10);

  const text = await file.text();

  onProgress?.('Analyzing with Copilot...', 30);

  const prompt = `Analyze this document and extract design tokens. Return ONLY valid JSON with this structure:
{
  "colors": { "name": "#hex" },
  "typography": { "name": { "fontFamily": "...", "fontSize": "...", "fontWeight": 400 } },
  "rounded": { "name": "Npx" },
  "spacing": { "name": "Npx" },
  "components": {}
}

Document content:
${text.slice(0, 8000)}`;

  const response = await copilot.chat(prompt);

  onProgress?.('Parsing results...', 80);

  try {
    // Extract JSON from response (may be wrapped in markdown code block)
    const jsonMatch = response.match(/```(?:json)?\s*([\s\S]*?)```/) || [null, response];
    const parsed = JSON.parse(jsonMatch[1]!.trim());

    const result: ExtractResult = {
      colors: parsed.colors ?? {},
      typography: parsed.typography ?? {},
      rounded: parsed.rounded ?? {},
      spacing: parsed.spacing ?? {},
      components: parsed.components ?? {},
    };

    onProgress?.('Done', 100);
    return result;
  } catch {
    onProgress?.('Failed to parse response', 100);
    return { colors: {}, typography: {}, rounded: {}, spacing: {}, components: {} };
  }
}
