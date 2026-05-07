import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { useStore } from './state/store';
import { LivePreview } from './editor/live-preview';
import { detectSourceType } from './sources/index';
import { extractLivePage } from './sources/live-page';
import { extractFromUrl } from './sources/playwright-url';
import { extractFromFigma } from './sources/figma';
import { extractFromImage } from './sources/image';
import { extractFromDocument } from './sources/document';
import { extractFromCSS } from './sources/css-parser';
import { extractFromDesignMd } from './sources/design-md-parser';
import { normalizeResult } from './normalizer/index';
import { mergeExtractResult, resolveConflict } from './merge/token-store';
import { exportDesignMd } from './output/exporter';
import { stateToDesignTokens, serializeYAML } from './output/yaml-serializer';
import { findRecipeForUrl } from './recipes/index';
import type { PluginContext, ExtractResult, SourceType } from './state/types';

let livePreview: LivePreview | null = null;
let pluginCtx: PluginContext | null = null;
let root: ReturnType<typeof createRoot> | null = null;

/**
 * Plugin activation — called by Design Canvas when the plugin loads.
 */
export function activate(ctx: PluginContext, mountPoint: HTMLElement) {
  pluginCtx = ctx;
  livePreview = new LivePreview();

  // Sync theme from host
  useStore.getState().setIsDark(ctx.isDark ?? true);

  // Mount React app
  root = createRoot(mountPoint);
  root.render(<App />);

  // Register event listeners
  registerEventHandlers(ctx);

  // Register plugin commands
  registerCommands(ctx);

  // Set initial status
  ctx.panel.setStatus('Ready');
}

/**
 * Plugin deactivation — cleanup.
 */
export function deactivate() {
  livePreview?.disable();
  livePreview = null;
  root?.unmount();
  root = null;

  // Remove event listeners
  window.removeEventListener('design-md:start-extraction', handleStartExtraction as unknown as EventListener);
  window.removeEventListener('design-md:scan-page', handleScanPage);
  window.removeEventListener('design-md:file-dropped', handleFileDrop as unknown as EventListener);
  window.removeEventListener('design-md:export', handleExport);
  window.removeEventListener('design-md:copy-tokens', handleCopyTokens);
}

// ---------- Event Handlers ----------

function registerEventHandlers(ctx: PluginContext) {
  window.addEventListener('design-md:start-extraction', handleStartExtraction as unknown as EventListener);
  window.addEventListener('design-md:scan-page', handleScanPage);
  window.addEventListener('design-md:file-dropped', handleFileDrop as unknown as EventListener);
  window.addEventListener('design-md:export', handleExport);
  window.addEventListener('design-md:copy-tokens', handleCopyTokens);

  // Watch for live preview toggle
  useStore.subscribe((state, prevState) => {
    if (state.advanced.livePreviewEnabled !== prevState.advanced.livePreviewEnabled) {
      if (state.advanced.livePreviewEnabled) {
        const tokens = stateToDesignTokens(state);
        livePreview?.enable(tokens);
      } else {
        livePreview?.disable();
      }
    }

    // Update live preview when tokens change (if enabled)
    if (state.advanced.livePreviewEnabled && state.tokens !== prevState.tokens) {
      const tokens = stateToDesignTokens(state);
      livePreview?.update(tokens);
    }

    // Update badge with token count
    const totalTokens =
      Object.keys(state.tokens.colors).length +
      Object.keys(state.tokens.typography).length +
      Object.keys(state.tokens.rounded).length +
      Object.keys(state.tokens.spacing).length +
      Object.keys(state.tokens.components).length;

    const conflicts = countConflicts(state.tokens);
    if (totalTokens > 0) {
      ctx.badge.set(conflicts > 0 ? `${totalTokens} · ${conflicts}⚠️` : String(totalTokens));
    }
  });
}

async function handleStartExtraction(event: CustomEvent<{ input: string }>) {
  const input = event.detail.input;
  const store = useStore.getState();

  store.setQuickStartStatus('extracting');
  store.setProgress('Detecting source type...', 5);

  try {
    const sourceType = detectSourceType(input);
    if (!sourceType) {
      store.setQuickStartStatus('error', 'Could not detect source type from input');
      return;
    }

    const sourceId = `source-${Date.now()}`;
    store.addSource({
      id: sourceId,
      type: sourceType,
      label: input.slice(0, 60),
      status: 'extracting',
      timestamp: Date.now(),
    });

    let result: ExtractResult;

    if (sourceType === 'url') {
      const recipe = findRecipeForUrl(input);
      result = await extractFromUrl(
        input,
        pluginCtx!.agent,
        { recipe: recipe?.hints },
        (msg, pct) => store.setProgress(msg, pct),
      );
    } else if (sourceType === 'figma') {
      result = await extractFromFigma(
        input,
        pluginCtx!.agent,
        (msg, pct) => store.setProgress(msg, pct),
      );
    } else {
      store.setQuickStartStatus('error', `Source type "${sourceType}" requires a file, not text input`);
      return;
    }

    // Normalize and merge
    const normalized = normalizeResult(result);
    const { tokens, conflicts } = mergeExtractResult(
      store.tokens,
      normalized,
      sourceId,
      sourceType,
    );

    store.setTokens('colors', tokens.colors);
    store.setTokens('typography', tokens.typography);
    store.setTokens('rounded', tokens.rounded);
    store.setTokens('spacing', tokens.spacing);
    store.setTokens('components', tokens.components);
    store.updateSource(sourceId, { status: 'ready' });
    store.setQuickStartStatus('done');

    pluginCtx?.panel.setStatus(`${countTotalTokens(tokens)} tokens · ${conflicts} conflicts`);
  } catch (err) {
    store.setQuickStartStatus('error', err instanceof Error ? err.message : 'Extraction failed');
  }
}

async function handleScanPage() {
  const store = useStore.getState();
  const sourceId = `source-${Date.now()}`;

  store.addSource({
    id: sourceId,
    type: 'live-page',
    label: 'Current page',
    status: 'extracting',
    timestamp: Date.now(),
  });
  store.setQuickStartStatus('extracting');

  try {
    const result = await extractLivePage(
      undefined,
      (msg, pct) => store.setProgress(msg, pct),
    );

    const normalized = normalizeResult(result);
    const { tokens, conflicts } = mergeExtractResult(
      store.tokens,
      normalized,
      sourceId,
      'live-page',
    );

    store.setTokens('colors', tokens.colors);
    store.setTokens('typography', tokens.typography);
    store.setTokens('rounded', tokens.rounded);
    store.setTokens('spacing', tokens.spacing);
    store.setTokens('components', tokens.components);
    store.updateSource(sourceId, { status: 'ready' });
    store.setQuickStartStatus('done');

    pluginCtx?.panel.setStatus(`${countTotalTokens(tokens)} tokens`);
  } catch (err) {
    store.updateSource(sourceId, { status: 'error', error: String(err) });
    store.setQuickStartStatus('error', 'Page scan failed');
  }
}

async function handleFileDrop(event: CustomEvent<{ file: File; type: SourceType }>) {
  const { file, type } = event.detail;
  const store = useStore.getState();
  const sourceId = `source-${Date.now()}`;

  store.addSource({
    id: sourceId,
    type,
    label: file.name,
    status: 'extracting',
    timestamp: Date.now(),
  });
  store.setQuickStartStatus('extracting');

  try {
    let result: ExtractResult;

    switch (type) {
      case 'image':
        result = await extractFromImage(
          file,
          pluginCtx?.services.copilot,
          (msg, pct) => store.setProgress(msg, pct),
        );
        break;
      case 'document':
        result = await extractFromDocument(
          file,
          pluginCtx!.services.copilot,
          (msg, pct) => store.setProgress(msg, pct),
        );
        break;
      case 'css':
        result = await extractFromCSS(
          file,
          (msg, pct) => store.setProgress(msg, pct),
        );
        break;
      case 'design-md':
        result = await extractFromDesignMd(
          file,
          (msg, pct) => store.setProgress(msg, pct),
        );
        break;
      default:
        store.updateSource(sourceId, { status: 'error', error: 'Unsupported file type' });
        store.setQuickStartStatus('error', 'Unsupported file type');
        return;
    }

    const normalized = normalizeResult(result);
    const { tokens, conflicts } = mergeExtractResult(
      store.tokens,
      normalized,
      sourceId,
      type,
    );

    store.setTokens('colors', tokens.colors);
    store.setTokens('typography', tokens.typography);
    store.setTokens('rounded', tokens.rounded);
    store.setTokens('spacing', tokens.spacing);
    store.setTokens('components', tokens.components);
    store.updateSource(sourceId, { status: 'ready' });
    store.setQuickStartStatus('done');

    pluginCtx?.panel.setStatus(`${countTotalTokens(tokens)} tokens · ${conflicts} conflicts`);
  } catch (err) {
    store.updateSource(sourceId, { status: 'error', error: String(err) });
    store.setQuickStartStatus('error', `Failed to process ${file.name}`);
  }
}

async function handleExport() {
  if (!pluginCtx) return;
  const state = useStore.getState();

  try {
    const { path, tokenCount } = await exportDesignMd(state, pluginCtx);
    pluginCtx.panel.setStatus(`Written ${tokenCount} tokens to ${path}`);
  } catch (err) {
    pluginCtx.services.notify.toast(
      `Export failed: ${err instanceof Error ? err.message : 'Unknown error'}`,
      'error',
    );
  }
}

async function handleCopyTokens() {
  if (!pluginCtx) return;
  const state = useStore.getState();
  const tokens = stateToDesignTokens(state);
  const yaml = serializeYAML(tokens);

  await pluginCtx.services.clipboard.write(yaml);
  pluginCtx.services.notify.toast('Copied to clipboard', 'success');
}

// ---------- Plugin Commands (External API) ----------

function registerCommands(ctx: PluginContext) {
  // These would be registered via ctx.pluginCommands if the API supports it
  // For now, expose on window for agent access
  (window as any).__designMdGenerator = {
    'quick-generate': async (args: { url?: string; figmaUrl?: string; outputPath?: string; generateProse?: boolean }) => {
      const input = args.url || args.figmaUrl;
      if (!input) throw new Error('Provide url or figmaUrl');

      // Trigger the extraction pipeline
      const event = new CustomEvent('design-md:start-extraction', { detail: { input } });
      window.dispatchEvent(event);

      // Wait for completion (simplified — real impl would use proper async coordination)
      await waitForStatus('done', 30000);

      const state = useStore.getState();
      const result = await exportDesignMd(state, ctx, {
        path: args.outputPath,
        generateProse: args.generateProse,
      });

      return result;
    },

    'extract-page': async (args?: { scope?: string }) => {
      const scopeEl = args?.scope ? document.querySelector(args.scope) as HTMLElement : undefined;
      return extractLivePage(scopeEl ?? undefined);
    },

    'crawl-url': async (args: { url: string; depth?: number; maxPages?: number; recipe?: string }) => {
      const recipe = args.recipe ? findRecipeForUrl(args.url) : undefined;
      return extractFromUrl(args.url, ctx.agent, {
        recipe: recipe?.hints,
        depth: args.depth,
        maxPages: args.maxPages,
      });
    },

    'get-conflicts': () => {
      const state = useStore.getState();
      const conflicts: Array<{ group: string; key: string; entries: any[] }> = [];
      for (const [group, entries] of Object.entries(state.tokens)) {
        for (const [key, entry] of Object.entries(entries)) {
          if ((entry as any).conflict) {
            conflicts.push({ group, key, entries: (entry as any).provenance });
          }
        }
      }
      return { conflicts, count: conflicts.length };
    },

    'resolve-conflict': (args: { group: string; key: string; value: string }) => {
      const state = useStore.getState();
      const resolved = resolveConflict(
        state.tokens,
        args.group as keyof typeof state.tokens,
        args.key,
        args.value,
      );
      // Update each group
      for (const [group, entries] of Object.entries(resolved)) {
        useStore.getState().setTokens(group as any, entries);
      }
    },

    'export': async (args?: { path?: string; mode?: 'overwrite' | 'merge' }) => {
      const state = useStore.getState();
      return exportDesignMd(state, ctx, args);
    },
  };
}

// ---------- Utilities ----------

function countTotalTokens(tokens: Record<string, Record<string, unknown>>): number {
  return Object.values(tokens).reduce(
    (sum, group) => sum + Object.keys(group).length,
    0,
  );
}

function countConflicts(tokens: Record<string, Record<string, { conflict?: boolean }>>): number {
  let count = 0;
  for (const group of Object.values(tokens)) {
    for (const entry of Object.values(group)) {
      if (entry.conflict) count++;
    }
  }
  return count;
}

function waitForStatus(target: string, timeoutMs: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Timed out')), timeoutMs);
    const unsub = useStore.subscribe((state) => {
      if (state.quickStart.status === target) {
        clearTimeout(timeout);
        unsub();
        resolve();
      } else if (state.quickStart.status === 'error') {
        clearTimeout(timeout);
        unsub();
        reject(new Error(state.quickStart.error ?? 'Extraction failed'));
      }
    });
  });
}
