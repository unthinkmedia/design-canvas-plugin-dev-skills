import { create } from 'zustand';
import type { PluginState, SourceType, Source, TokenEntry, ExtractionRecipe } from './types';

const initialState: PluginState = {
  isDark: true,
  sources: [],
  tokens: {
    colors: {},
    typography: {},
    rounded: {},
    spacing: {},
    components: {},
  },
  prose: {},

  mode: 'quick-start',
  quickStart: {
    input: '',
    status: 'idle',
    progress: { message: '', pct: 0 },
  },
  advanced: {
    activeTab: 'sources',
    livePreviewEnabled: false,
    tokenFilter: 'all',
  },

  settings: {
    name: '',
    description: '',
    outputPath: 'DESIGN.md',
    includeProvenance: false,
    namingConvention: 'semantic',
    excludedSelectors: [],
    recipes: [],
  },
};

interface PluginActions {
  // Theme
  setIsDark(isDark: boolean): void;

  // Sources
  addSource(source: Source): void;
  updateSource(id: string, patch: Partial<Source>): void;
  removeSource(id: string): void;

  // Tokens
  setTokens(group: keyof PluginState['tokens'], tokens: Record<string, TokenEntry>): void;
  updateToken(group: keyof PluginState['tokens'], key: string, entry: Partial<TokenEntry>): void;

  // Prose
  setProse(section: string, content: string): void;

  // UI
  setMode(mode: PluginState['mode']): void;
  setQuickStartInput(input: string): void;
  setQuickStartStatus(status: PluginState['quickStart']['status'], error?: string): void;
  setProgress(message: string, pct: number): void;
  setActiveTab(tab: PluginState['advanced']['activeTab']): void;
  setTokenFilter(filter: SourceType | 'all'): void;
  toggleLivePreview(): void;

  // Settings
  updateSettings(patch: Partial<PluginState['settings']>): void;
  addRecipe(recipe: ExtractionRecipe): void;

  // Reset
  reset(): void;
}

export type PluginStore = PluginState & PluginActions;

export const useStore = create<PluginStore>((set) => ({
  ...initialState,

  setIsDark: (isDark) => set({ isDark }),

  addSource: (source) =>
    set((s) => ({ sources: [...s.sources, source] })),

  updateSource: (id, patch) =>
    set((s) => ({
      sources: s.sources.map((src) => (src.id === id ? { ...src, ...patch } : src)),
    })),

  removeSource: (id) =>
    set((s) => ({ sources: s.sources.filter((src) => src.id !== id) })),

  setTokens: (group, tokens) =>
    set((s) => ({ tokens: { ...s.tokens, [group]: { ...s.tokens[group], ...tokens } } })),

  updateToken: (group, key, entry) =>
    set((s) => ({
      tokens: {
        ...s.tokens,
        [group]: {
          ...s.tokens[group],
          [key]: { ...s.tokens[group][key], ...entry },
        },
      },
    })),

  setProse: (section, content) =>
    set((s) => ({ prose: { ...s.prose, [section]: content } })),

  setMode: (mode) => set({ mode }),

  setQuickStartInput: (input) =>
    set((s) => ({ quickStart: { ...s.quickStart, input } })),

  setQuickStartStatus: (status, error) =>
    set((s) => ({
      quickStart: { ...s.quickStart, status, error: error ?? undefined },
    })),

  setProgress: (message, pct) =>
    set((s) => ({ quickStart: { ...s.quickStart, progress: { message, pct } } })),

  setActiveTab: (activeTab) =>
    set((s) => ({ advanced: { ...s.advanced, activeTab } })),

  setTokenFilter: (tokenFilter) =>
    set((s) => ({ advanced: { ...s.advanced, tokenFilter } })),

  toggleLivePreview: () =>
    set((s) => ({
      advanced: { ...s.advanced, livePreviewEnabled: !s.advanced.livePreviewEnabled },
    })),

  updateSettings: (patch) =>
    set((s) => ({ settings: { ...s.settings, ...patch } })),

  addRecipe: (recipe) =>
    set((s) => ({ settings: { ...s.settings, recipes: [...s.settings.recipes, recipe] } })),

  reset: () => set(initialState),
}));
