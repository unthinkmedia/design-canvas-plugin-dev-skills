import type { ExtractResult, CopilotService } from '../state/types';

/**
 * Image adapter — uses Canvas pixel sampling to extract dominant colors,
 * and optionally Copilot vision for font identification.
 */
export async function extractFromImage(
  file: File,
  copilot?: CopilotService,
  onProgress?: (message: string, pct: number) => void,
): Promise<ExtractResult> {
  onProgress?.('Reading image...', 10);

  const bitmap = await createImageBitmap(file);
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0);

  onProgress?.('Sampling pixels...', 30);

  const imageData = ctx.getImageData(0, 0, bitmap.width, bitmap.height);
  const colors = extractDominantColors(imageData, 10);

  onProgress?.('Clustering colors...', 60);

  const colorResult: Record<string, string> = {};
  colors.forEach((hex, i) => {
    colorResult[`image-color-${i + 1}`] = hex;
  });

  const result: ExtractResult = {
    colors: colorResult,
    typography: {},
    rounded: {},
    spacing: {},
    components: {},
    metadata: { mood: undefined },
  };

  // Optionally use Copilot for deeper analysis
  if (copilot) {
    onProgress?.('Analyzing with Copilot...', 80);
    try {
      const analysis = await copilot.analyze(
        `Image: ${file.name} (${bitmap.width}x${bitmap.height}), dominant colors: ${colors.join(', ')}`,
        'Describe the mood, aesthetic, and brand personality suggested by these colors.',
      );
      result.metadata = { mood: analysis };
    } catch {
      // Copilot unavailable — continue with just pixel data
    }
  }

  onProgress?.('Done', 100);
  return result;
}

/**
 * Simple k-means-ish color clustering via frequency bucketing.
 */
function extractDominantColors(imageData: ImageData, count: number): string[] {
  const buckets = new Map<string, number>();
  const { data } = imageData;

  // Sample every 4th pixel for performance
  for (let i = 0; i < data.length; i += 16) {
    const r = Math.round(data[i] / 17) * 17;
    const g = Math.round(data[i + 1] / 17) * 17;
    const b = Math.round(data[i + 2] / 17) * 17;
    const a = data[i + 3];

    if (a < 128) continue; // Skip transparent pixels

    const hex =
      '#' +
      r.toString(16).padStart(2, '0') +
      g.toString(16).padStart(2, '0') +
      b.toString(16).padStart(2, '0');

    buckets.set(hex, (buckets.get(hex) || 0) + 1);
  }

  return [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, count)
    .map(([hex]) => hex);
}
