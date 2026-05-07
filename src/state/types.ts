// ---------- Source Types ----------

export type SourceType =
  | 'live-page'
  | 'url'
  | 'figma'
  | 'image'
  | 'document'
  | 'css'
  | 'design-md'
  | 'manual';

export interface Source {
  id: string;
  type: SourceType;
  label: string;
  status: 'pending' | 'extracting' | 'ready' | 'error';
  timestamp: number;
  error?: string;
  metadata?: Record<string, unknown>;
}

// ---------- Token Types ----------

export interface ColorToken {
  value: string; // "#RRGGBB"
}

export interface TypographyToken {
  fontFamily: string;
  fontSize: string;
  fontWeight?: number;
  lineHeight?: string | number;
  letterSpacing?: string;
}

export type DimensionToken = string; // "8px", "1rem"

export interface ComponentToken {
  backgroundColor?: string;
  textColor?: string;
  typography?: string; // "{typography.body-md}"
  rounded?: string;
  padding?: string;
  [key: string]: string | undefined;
}

export interface DesignTokens {
  version: 'alpha';
  name: string;
  description?: string;
  colors: Record<string, ColorToken>;
  typography: Record<string, TypographyToken>;
  rounded: Record<string, DimensionToken>;
  spacing: Record<string, DimensionToken | number>;
  components: Record<string, ComponentToken>;
}

// ---------- Provenance ----------

export interface ProvenanceEntry {
  sourceId: string;
  value: string | TypographyToken | ComponentToken;
  confidence: number; // 0–1
}

export interface TokenEntry {
  value: string | TypographyToken | ComponentToken;
  provenance: ProvenanceEntry[];
  conflict: boolean;
  overridden: boolean;
}

// ---------- Extraction ----------

export interface ExtractResult {
  colors: Record<string, string>;
  typography: Record<string, TypographyToken>;
  rounded: Record<string, string>;
  spacing: Record<string, string | number>;
  components: Record<string, ComponentToken>;
  cssVariables?: Record<string, string>;
  metadata?: {
    mood?: string;
    fontFiles?: string[];
    layoutModel?: string;
    pagesVisited?: string[];
  };
}

export interface ExtractContext {
  copilot: CopilotService;
  agent: AgentBridge;
  elementPicker: ElementPickerService;
  onProgress: (message: string, pct: number) => void;
}

// ---------- Recipes ----------

export interface ExtractionRecipe {
  id: string;
  name: string;
  urlPattern: string;
  hints: {
    colorSwatchSelector?: string;
    typeSampleSelector?: string;
    expandSelectors?: string[];
    ignoreSelectors?: string[];
    waitForSelector?: string;
    preExtractScript?: string;
  };
}

// ---------- Store ----------

export interface PluginState {
  isDark: boolean;
  sources: Source[];
  tokens: {
    colors: Record<string, TokenEntry>;
    typography: Record<string, TokenEntry>;
    rounded: Record<string, TokenEntry>;
    spacing: Record<string, TokenEntry>;
    components: Record<string, TokenEntry>;
  };
  prose: Record<string, string>;

  mode: 'quick-start' | 'advanced';
  quickStart: {
    input: string;
    status: 'idle' | 'extracting' | 'done' | 'error';
    progress: { message: string; pct: number };
    error?: string;
  };
  advanced: {
    activeTab: 'sources' | 'tokens' | 'live-preview' | 'settings';
    livePreviewEnabled: boolean;
    tokenFilter: SourceType | 'all';
  };

  settings: {
    name: string;
    description: string;
    outputPath: string;
    includeProvenance: boolean;
    namingConvention: 'semantic' | 'scale' | 'custom';
    excludedSelectors: string[];
    recipes: ExtractionRecipe[];
  };
}

// ---------- Service Interfaces ----------

export interface CopilotService {
  chat(prompt: string): Promise<string>;
  analyze(content: string, instruction: string): Promise<string>;
}

export interface AgentBridge {
  request<T = unknown>(command: string, args: Record<string, unknown>): Promise<T>;
}

export interface ElementPickerService {
  pick(): Promise<HTMLElement | null>;
}

// ---------- Plugin Context ----------

export interface PluginContext {
  isDark?: boolean;
  services: {
    copilot: CopilotService;
    elementPicker: ElementPickerService;
    clipboard: { write(text: string): Promise<void> };
    notify: {
      toast(message: string, type?: 'info' | 'success' | 'warning' | 'error'): void;
    };
    storage: {
      get<T>(key: string): Promise<T | undefined>;
      set<T>(key: string, value: T): Promise<void>;
    };
    writeFile(path: string, content: string): Promise<void>;
    openFile(path: string): Promise<void>;
  };
  agent: AgentBridge;
  badge: { set(text: string): void };
  panel: { setStatus(text: string): void };
}

// ---------- Events ----------

export interface PluginEvents {
  'design-md:extraction-started': { type: SourceType; label: string };
  'design-md:extraction-progress': { pct: number; message: string };
  'design-md:extraction-complete': { sourceId: string; tokenCount: number };
  'design-md:conflict-found': { group: string; key: string; sources: string[] };
  'design-md:conflict-resolved': { group: string; key: string };
  'design-md:file-written': { path: string; tokenCount: number };
}

// ---------- Conflict Info ----------

export interface ConflictInfo {
  group: string;
  key: string;
  entries: ProvenanceEntry[];
}
