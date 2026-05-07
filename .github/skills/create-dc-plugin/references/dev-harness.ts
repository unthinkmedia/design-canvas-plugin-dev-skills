/**
 * Dev Harness — mounts a DC plugin in a simulated panel shell with HMR.
 *
 * Replace `../src/index.js` import with your plugin's entry if it differs.
 * Customize the service stubs below to match your plugin's needs.
 */
import type { PluginContext, PanelHandle, ServiceMap, BadgeHandle, PluginStorage } from '@design-canvas/toolbox/core';

// Import the plugin — Vite resolves TS sources with HMR
import plugin from '../src/index.js';

// ── Harness utilities ───────────────────────────────────

let sampleDataVisible = false;

/** Pick a random sample element from the canvas when sample data is visible. */
function pickSampleElement() {
  if (!sampleDataVisible) return null;
  const candidates = document.querySelectorAll<HTMLElement>(
    '#sample-data .sample-card, #sample-data .sample-btn, #sample-data .sample-input'
  );
  if (candidates.length === 0) return null;
  const el = candidates[Math.floor(Math.random() * candidates.length)];
  const rect = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  const computedStyles: Record<string, string> = {};
  for (const prop of [
    'border-top-left-radius', 'padding-left', 'padding-right', 'padding-top', 'padding-bottom',
    'font-size', 'font-weight', 'line-height', 'color', 'background-color',
    'border-top-color', 'font-family', 'box-shadow', 'width', 'height',
  ]) {
    computedStyles[prop] = cs.getPropertyValue(prop);
  }
  const tag = el.tagName.toLowerCase();
  const cls = el.className.split(' ')[0] || '';
  return {
    element: el,
    selector: cls ? `${tag}.${cls}` : tag,
    displayPath: cls ? `${tag}.${cls}` : tag,
    rect: rect as DOMRect,
    computedStyles,
  };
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
    set(count: number) { console.log(`[badge] ${count}`); },
    clear() { console.log('[badge] cleared'); },
  };
}

// ── Service stubs ───────────────────────────────────────

function createServices(isDark: boolean): ServiceMap {
  return {
    notify: {
      id: 'notify',
      toast(msg: string, level = 'info') { console.log(`[toast:${level}] ${msg}`); },
      confirm(msg: string) { return Promise.resolve(window.confirm(msg)); },
      progress(label: string) {
        console.log(`[progress] ${label}`);
        return { update() {}, done() {} };
      },
    },
    errors: { id: 'errors', report() {}, getAll() { return []; } },
    storage: { id: 'storage', get: () => null, set() {}, delete() {} },
    log: { id: 'log', info: console.log, warn: console.warn, error: console.error, debug: console.debug },
    commands: {
      id: 'commands',
      register(id: string, shortcut: string, handler: () => void) {
        console.log(`[commands] registered ${id} (${shortcut})`);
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
        // Auto-inject sample data when picker is invoked with nothing on canvas
        if (!sampleDataVisible) {
          document.getElementById('toggle-data')!.click();
        }
        return Promise.resolve(pickSampleElement());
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
    emit(type: string, payload?: unknown) { console.log(`[emit] ${type}`, payload); },
    on(_type: string, _handler: Function) { return { dispose() {} }; },
    getPlugin() { return null; },
    activatePlugin: async () => {},
    storage: createStorage(),
    badge: createBadge(),
  } as unknown as PluginContext;
}

const def = (plugin as any).default ?? plugin;
def.activate(buildContext());

// ── Toolbar: Theme toggle ──────────────────────────────

document.getElementById('toggle-theme')!.addEventListener('click', () => {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
  if (def.deactivate) def.deactivate();
  mountPoint.innerHTML = '';
  def.activate(buildContext());
});

// ── Toolbar: Panel toggle ──────────────────────────────

document.getElementById('toggle-panel')!.addEventListener('click', (e) => {
  const shell = document.querySelector('.panel-shell') as HTMLElement;
  const btn = e.currentTarget as HTMLButtonElement;
  const visible = shell.style.display !== 'none';
  shell.style.display = visible ? 'none' : '';
  btn.textContent = visible ? 'Open Panel' : 'Close Panel';
});

// ── Toolbar: Sample Data toggle ────────────────────────

const SAMPLE_HTML = `
<div class="sample-grid">
  <div class="sample-card">
    <h3>Card Title</h3>
    <p>A sample card using Fluent token values for spacing, colors, and radii.</p>
    <button class="sample-btn sample-btn--primary">Primary</button>
  </div>
  <div class="sample-card">
    <h3>Form Section</h3>
    <p>Input elements use stroke, radius, and font tokens.</p>
    <input class="sample-input" placeholder="Type something..." />
    <button class="sample-btn">Action</button>
  </div>
</div>
`;

document.getElementById('toggle-data')!.addEventListener('click', (e) => {
  const canvas = document.getElementById('canvas')!;
  const placeholder = document.getElementById('canvas-placeholder')!;
  const btn = e.currentTarget as HTMLButtonElement;

  sampleDataVisible = !sampleDataVisible;
  btn.textContent = sampleDataVisible ? 'Remove Sample Data' : 'Add Sample Data';
  btn.classList.toggle('active', sampleDataVisible);

  if (sampleDataVisible) {
    placeholder.style.display = 'none';
    const container = document.createElement('div');
    container.id = 'sample-data';
    container.innerHTML = SAMPLE_HTML;
    canvas.appendChild(container);
  } else {
    placeholder.style.display = '';
    document.getElementById('sample-data')?.remove();
  }
});
