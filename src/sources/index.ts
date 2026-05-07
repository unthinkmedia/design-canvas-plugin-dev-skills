import type { SourceType } from '../state/types';

/**
 * Auto-detect what type of source the input represents.
 */
export function detectSourceType(input: string): SourceType | null {
  const trimmed = input.trim();

  // Figma URL
  if (/^https?:\/\/(www\.)?figma\.com\/(file|design|proto)\//.test(trimmed)) {
    return 'figma';
  }

  // Remote URL
  if (/^https?:\/\//.test(trimmed)) {
    return 'url';
  }

  // CSS/SCSS content (has custom properties or selectors)
  if (/^\s*(--|@|\.|\#|\*|:root|\/\*)/.test(trimmed) || /\{[^}]*\}/.test(trimmed)) {
    return 'css';
  }

  // YAML front matter (existing DESIGN.md)
  if (trimmed.startsWith('---')) {
    return 'design-md';
  }

  return null;
}

/**
 * Detect file type from dropped file MIME or extension.
 */
export function detectFileSourceType(file: File): SourceType {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const mime = file.type;

  if (['css', 'scss', 'sass', 'less'].includes(ext)) return 'css';
  if (ext === 'md' && file.name.toLowerCase().includes('design')) return 'design-md';
  if (ext === 'md') return 'document';
  if (mime.startsWith('image/')) return 'image';
  if (mime === 'application/pdf' || ext === 'pdf') return 'document';
  if (['json', 'yaml', 'yml'].includes(ext)) return 'css'; // treat config as parseable
  if (ext === 'tailwind.config.js' || ext === 'tailwind.config.ts') return 'css';

  return 'document'; // fallback to Copilot analysis
}
