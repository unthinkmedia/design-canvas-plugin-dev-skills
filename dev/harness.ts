/**
 * Dev Harness — mounts a DC plugin in a simulated panel shell with HMR.
 *
 * Replace `../src/index.js` import with your plugin's entry if it differs.
 * Customize the service stubs below to match your plugin's needs.
 */
import type { PluginContext, PanelHandle, ServiceMap, BadgeHandle, PluginStorage } from '@design-canvas/toolbox/core';

// Import the plugin — Vite resolves TS sources with HMR
import * as plugin from '../src/index.js';

// ── Event Log ───────────────────────────────────────────

const logEl = document.getElementById('event-log')!;

function logEvent(tag: string, message: string) {
  const entry = document.createElement('div');
  entry.className = 'event-log-entry';
  entry.innerHTML = `<span class="tag tag--${tag}">${tag}</span>${message}`;
  logEl.appendChild(entry);
  logEl.scrollTop = logEl.scrollHeight;
  // Also log to console for dev tools
  console.log(`[${tag}] ${message}`);
}

// ── Storage (in-memory, persists within session) ────────

function createStorage(seed: Record<string, unknown> = {}): PluginStorage {
  const map = new Map(Object.entries(seed));
  return {
    get: <T = unknown>(key: string) => (map.has(key) ? map.get(key) as T : null),
    set: (key: string, value: unknown) => { map.set(key, value); },
    delete: (key: string) => { map.delete(key); },
  };
}

// ── Panel handle (wires to the status bar in the harness HTML) ───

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
    collapse() {},
    expand() {},
    dock() {},
    undock() {},
    setPreferredSize() {},
    get dockState() { return { mode: 'docked' as const, edge: 'right' as const }; },
    get isOpen() { return open; },
  };
}

// ── Badge (logs to console) ─────────────────────────────

function createBadge(): BadgeHandle {
  return {
    set(count: number) { logEvent('badge', `${count}`); },
    clear() { logEvent('badge', 'cleared'); },
  };
}

// ── Service stubs ───────────────────────────────────────

function createServices(isDark: boolean): ServiceMap {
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
    storage: { id: 'storage', get: () => null, set() {}, delete() {} },
    log: { id: 'log', info: console.log, warn: console.warn, error: console.error, debug: console.debug },
    commands: {
      id: 'commands',
      register(id: string, shortcut: string, handler: () => void) {
        logEvent('cmd', `registered ${id} (${shortcut})`);
      },
    },
    clipboard: {
      id: 'clipboard',
      async write(text: string) { await navigator.clipboard.writeText(text); },
      async read() { return navigator.clipboard.readText(); },
    },
    elementPicker: {
      id: 'elementPicker',
      pick() {
        logEvent('emit', 'elementPicker.pick() called — no canvas elements in dev harness');
        return Promise.resolve(null);
      },
      cancel() {},
      isPicking: false,
      requestedBy: null,
      onPick: () => ({ dispose() {} }),
    },
    github: {
      id: 'github',
      available: false,
      setupGuide: null,
      repo: null,
      user: null,
      getUser: async () => null,
      getCollaborators: async () => [],
      createIssue: async () => ({ number: 0, url: '' }),
      listIssues: async () => [],
      uploadFileToBranch: async () => ({ url: '', sha: '' }),
      listPullRequests: async () => ({ prs: [], etag: null, notModified: false }),
    },
    screenshot: {
      id: 'screenshot',
      available: false,
      setupGuide: null,
      capture: async () => null,
    },
    notes: { id: 'notes' },
    copilot: {
      id: 'copilot',
      available: true,
      async ask(messages) {
        console.log('[copilot.ask]', messages);
        return '(Dev harness — Copilot stub. Echoing prompt for testing.)';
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

// ── Mount the plugin ───────────────────────────────────

const mountPoint = document.getElementById('panel-mount')!;
let isDark = true;

function buildContext(): PluginContext {
  return {
    mountPoint,
    panel: createPanel(),
    services: createServices(isDark),
    isDark,
    emit(type: string, payload?: unknown) { logEvent('emit', `${type} ${payload ? JSON.stringify(payload) : ''}`); },
    on(_type: string, _handler: Function) { return { dispose() {} }; },
    getPlugin() { return null; },
    activatePlugin: async () => {},
    storage: createStorage(),
    badge: createBadge(),
  } as unknown as PluginContext;
}

const def = (plugin as any).default ?? plugin;
const activateFn = def.activate ?? def;
if (typeof activateFn === 'function') {
  activateFn(buildContext(), mountPoint);
} else {
  console.error('[harness] No activate function found in plugin export');
}

// ── Toolbar: Theme toggle ──────────────────────────────

document.getElementById('toggle-theme')!.addEventListener('click', () => {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
  if (def.deactivate) def.deactivate();
  mountPoint.innerHTML = '';
  const reactivate = def.activate ?? def;
  if (typeof reactivate === 'function') reactivate(buildContext(), mountPoint);
});

// ── Toolbar: Panel toggle ──────────────────────────────

document.getElementById('toggle-panel')!.addEventListener('click', (e) => {
  const shell = document.querySelector('.panel-shell') as HTMLElement;
  const btn = e.currentTarget as HTMLButtonElement;
  const visible = shell.style.display !== 'none';
  shell.style.display = visible ? 'none' : '';
  btn.textContent = visible ? 'Open Panel' : 'Close Panel';
});

// ── Toolbar: Reset Plugin (deactivate + reactivate from scratch) ────

document.getElementById('reset-plugin')!.addEventListener('click', () => {
  if (def.deactivate) def.deactivate();
  mountPoint.innerHTML = '';
  logEl.innerHTML = '';
  logEvent('emit', 'Plugin reset — reactivating from clean state');
  const reactivate = def.activate ?? def;
  if (typeof reactivate === 'function') reactivate(buildContext(), mountPoint);
});

// ── Toolbar: Resize Panel (cycle through widths) ────────

const PANEL_SIZES = [
  { label: '320px', cls: 'narrow' },
  { label: '380px', cls: 'standard' },
  { label: '480px', cls: 'wide' },
];
let sizeIdx = 1; // start at standard (380px)

document.getElementById('resize-panel')!.addEventListener('click', (e) => {
  const shell = document.querySelector('.panel-shell') as HTMLElement;
  const btn = e.currentTarget as HTMLButtonElement;
  sizeIdx = (sizeIdx + 1) % PANEL_SIZES.length;
  shell.classList.remove('narrow', 'standard', 'wide');
  shell.classList.add(PANEL_SIZES[sizeIdx].cls);
  btn.textContent = `Resize: ${PANEL_SIZES[sizeIdx].label}`;
});

// ── Toolbar: Event Log toggle ───────────────────────────

document.getElementById('toggle-log')!.addEventListener('click', (e) => {
  logEl.classList.toggle('visible');
  const btn = e.currentTarget as HTMLButtonElement;
  btn.classList.toggle('active', logEl.classList.contains('visible'));
});
