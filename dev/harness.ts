/**
 * Dev Harness — mounts the Voice Annotation plugin in a simulated panel shell.
 *
 * The element picker stub lets you click any element in the canvas area.
 * The copilot stub echoes a formatted response so you can verify the full flow.
 */
import type { PluginContext, PanelHandle, ServiceMap, BadgeHandle } from '@design-canvas/toolbox/core';
import * as plugin from '../src/index.js';

// ── Event Log ─────────────────────────────────────────────
const logEl = document.getElementById('event-log')!;

function logEvent(tag: string, message: string) {
  const entry = document.createElement('div');
  entry.className = 'event-log-entry';
  entry.innerHTML = `<span class="tag tag--${tag}">${tag}</span>${message}`;
  logEl.appendChild(entry);
  logEl.scrollTop = logEl.scrollHeight;
  console.log(`[${tag}] ${message}`);
}

// ── Storage (in-memory) ───────────────────────────────────
const storageMap = new Map<string, unknown>();
const storage = {
  get: (key: string) => storageMap.get(key) ?? null,
  set: (key: string, value: unknown) => { storageMap.set(key, value); },
  delete: (key: string) => { storageMap.delete(key); },
};

// ── Panel handle ──────────────────────────────────────────
function createPanel(): PanelHandle {
  let open = true;
  return {
    setStatus(text: string) {
      const el = document.getElementById('panel-status');
      if (el) el.textContent = text;
    },
    setStatusActions() {},
    open() { open = true; },
    close() { open = false; },
    collapse() {}, expand() {}, dock() {}, undock() {}, setPreferredSize() {},
    get dockState() { return { mode: 'docked' as const, edge: 'right' as const }; },
    get isOpen() { return open; },
  };
}

// ── Badge ─────────────────────────────────────────────────
function createBadge(): BadgeHandle {
  return {
    set(count: number) { logEvent('badge', `${count}`); },
    clear() { logEvent('badge', 'cleared'); },
  };
}

// ── Element Picker stub — lets you click real canvas elements ──
type PickCallback = (event: { type: 'select'; element: HTMLElement } | { type: 'cancel' }) => void;
let activePickCallback: PickCallback | null = null;
let isPickingMode = false;

function handleCanvasClick(e: MouseEvent) {
  if (!isPickingMode || !activePickCallback) return;
  const target = e.target as HTMLElement;
  // Ignore the panel itself
  if (target.closest('.panel-shell')) return;
  e.preventDefault();
  e.stopPropagation();
  isPickingMode = false;
  document.body.style.cursor = '';
  activePickCallback({ type: 'select', element: target });
  activePickCallback = null;
}

document.addEventListener('click', handleCanvasClick, true);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isPickingMode && activePickCallback) {
    isPickingMode = false;
    document.body.style.cursor = '';
    activePickCallback({ type: 'cancel' });
    activePickCallback = null;
  }
});

const elementPickerService = {
  id: 'elementPicker',
  pick(opts?: { continuous?: boolean; prompt?: string }) {
    isPickingMode = true;
    document.body.style.cursor = 'crosshair';
    logEvent('emit', `elementPicker.pick() — ${opts?.prompt ?? 'pick mode'}`);
    return Promise.resolve(null);
  },
  cancel() {
    isPickingMode = false;
    document.body.style.cursor = '';
  },
  get isPicking() { return isPickingMode; },
  requestedBy: null,
  onPick(callback: PickCallback) {
    activePickCallback = callback;
    return { dispose() { activePickCallback = null; } };
  },
};

// ── Services ──────────────────────────────────────────────
function createServices(): ServiceMap {
  return {
    notify: {
      id: 'notify',
      toast(msg: string, level = 'info') { logEvent('toast', `[${level}] ${msg}`); },
      confirm(msg: string) { return Promise.resolve(window.confirm(msg)); },
      progress(label: string) {
        logEvent('toast', `[progress] ${label}`);
        return { update() {}, done() {} };
      },
    },
    errors: { id: 'errors', report() {}, getAll() { return []; } },
    storage: { id: 'storage', ...storage },
    log: { id: 'log', info: console.log, warn: console.warn, error: console.error, debug: console.debug },
    commands: {
      id: 'commands',
      register(id: string, shortcut: string) {
        logEvent('emit', `cmd registered: ${id} (${shortcut})`);
      },
    },
    clipboard: {
      id: 'clipboard',
      async write(text: string) {
        try { await navigator.clipboard.writeText(text); } catch { console.warn('clipboard write failed'); }
      },
      // Legacy .copy() shim used by plugin-api
      copy(text: string) {
        navigator.clipboard.writeText(text).catch(() => {});
        logEvent('emit', `clipboard.copy: ${text.slice(0, 60)}`);
      },
      async read() { return navigator.clipboard.readText(); },
    },
    elementPicker: elementPickerService,
    github: {
      id: 'github', available: false, setupGuide: null, repo: null, user: null,
      getUser: async () => null, getCollaborators: async () => [],
      createIssue: async () => ({ number: 0, url: '' }), listIssues: async () => [],
      uploadFileToBranch: async () => ({ url: '', sha: '' }),
      listPullRequests: async () => ({ prs: [], etag: null, notModified: false }),
    },
    screenshot: { id: 'screenshot', available: false, setupGuide: null, capture: async () => null },
    notes: { id: 'notes' },
    copilot: {
      id: 'copilot',
      available: true,
      async suggest(prompt: string) {
        // Simulate Copilot refining the transcript
        const match = prompt.match(/Raw transcript: "(.+)"/);
        const raw = match ? match[1] : 'voice note';
        logEvent('emit', `copilot.suggest() — refining: "${raw}"`);
        await new Promise(r => setTimeout(r, 800)); // simulate latency
        return `Annotation: ${raw.charAt(0).toUpperCase() + raw.slice(1).replace(/\s+$/, '')}.`;
      },
      async ask(messages: any[]) {
        const last = messages[messages.length - 1]?.content ?? '';
        await new Promise(r => setTimeout(r, 800));
        return `(Dev stub) ${last.slice(0, 80)}`;
      },
    },
    issueTemplates: { id: 'issueTemplates' },
    auth: {
      id: 'auth',
      startDeviceFlow: async () => ({ userCode: 'DEV-MODE', verificationUri: '#', deviceCode: '', interval: 5 }),
      pollDeviceFlow: async () => ({ kind: 'pending' }),
      detectInterruptedAttempt: () => null,
      cancel() {},
    },
    hooks: { id: 'hooks' },
    design: { id: 'design' },
  } as unknown as ServiceMap;
}

// ── Build context ─────────────────────────────────────────
const mountPoint = document.getElementById('panel-mount')!;
let isDark = true;

const pluginCommands = new Map<string, (args?: unknown) => Promise<unknown>>();

function buildContext(): PluginContext {
  return {
    mountPoint,
    panel: createPanel(),
    services: createServices(),
    isDark,
    emit(type: string, payload?: unknown) { logEvent('emit', `${type} ${payload ? JSON.stringify(payload) : ''}`); },
    on(_type: string, _handler: Function) { return { dispose() {} }; },
    getPlugin() { return null; },
    activatePlugin: async () => {},
    storage,
    badge: createBadge(),
    pluginCommands: {
      register(name: string, handler: (args?: unknown) => Promise<unknown>) {
        pluginCommands.set(name, handler);
        logEvent('emit', `pluginCommand registered: ${name}`);
      },
    },
  } as unknown as PluginContext;
}

const def = (plugin as any).default ?? plugin.voiceAnnotationPlugin ?? plugin;
const activateFn = def.activate ?? def;

if (typeof activateFn === 'function') {
  activateFn.call(def, buildContext(), mountPoint);
} else {
  console.error('[harness] No activate function found');
}

// ── Toolbar ───────────────────────────────────────────────
document.getElementById('toggle-theme')!.addEventListener('click', () => {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
  if (def.deactivate) def.deactivate.call(def);
  mountPoint.innerHTML = '';
  activateFn.call(def, buildContext(), mountPoint);
});

document.getElementById('toggle-panel')!.addEventListener('click', (e) => {
  const shell = document.querySelector('.panel-shell') as HTMLElement;
  const btn = e.currentTarget as HTMLButtonElement;
  const visible = shell.style.display !== 'none';
  shell.style.display = visible ? 'none' : '';
  btn.textContent = visible ? 'Open Panel' : 'Close Panel';
});

document.getElementById('reset-plugin')!.addEventListener('click', () => {
  if (def.deactivate) def.deactivate.call(def);
  mountPoint.innerHTML = '';
  logEl.innerHTML = '';
  logEvent('emit', 'Plugin reset');
  activateFn.call(def, buildContext(), mountPoint);
});

const PANEL_SIZES = [
  { label: '320px', cls: 'narrow' },
  { label: '380px', cls: 'standard' },
  { label: '480px', cls: 'wide' },
];
let sizeIdx = 1;
document.getElementById('resize-panel')!.addEventListener('click', (e) => {
  const shell = document.querySelector('.panel-shell') as HTMLElement;
  const btn = e.currentTarget as HTMLButtonElement;
  sizeIdx = (sizeIdx + 1) % PANEL_SIZES.length;
  shell.classList.remove('narrow', 'standard', 'wide');
  shell.classList.add(PANEL_SIZES[sizeIdx].cls);
  btn.textContent = `Resize: ${PANEL_SIZES[sizeIdx].label}`;
});

document.getElementById('toggle-log')!.addEventListener('click', (e) => {
  logEl.classList.toggle('visible');
  (e.currentTarget as HTMLButtonElement).classList.toggle('active', logEl.classList.contains('visible'));
});
