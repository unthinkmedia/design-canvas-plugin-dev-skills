# PluginContext API Reference

Complete API surface available to Design Canvas plugins through the `ctx` parameter in `activate()`.

---

## Core Properties

### `ctx.mountPoint: HTMLElement`

The panel's render container. Lives inside a shadow DOM, so external stylesheets won't apply. Set `innerHTML` and attach event listeners here.

```typescript
ctx.mountPoint.innerHTML = `<div>Hello Plugin!</div>`;
```

### `ctx.isDark: boolean`

Whether Design Canvas is currently in dark mode. Use at activation time to compute color tokens:

```typescript
const bg = ctx.isDark ? '#1e1e1e' : '#ffffff';
```

---

## Badge & Panel

### `ctx.badge.set(count: number): void`

Display a notification badge on the plugin's tab. Pass `0` to clear.

```typescript
ctx.badge.set(5);  // Shows "5" badge
ctx.badge.set(0);  // Clears badge
```

### `ctx.panel.setStatus(text: string): void`

Set the status bar text at the bottom of the panel (if `meta.panel.showStatusBar` is `true`).

```typescript
ctx.panel.setStatus('Ready — last scan 2 min ago');
```

---

## Events

### `ctx.emit(event: string, payload: any): void`

Broadcast a custom event. Other plugins or the host app can subscribe.

```typescript
ctx.emit('my-plugin:analysis-complete', { score: 95 });
```

Event naming convention: `<plugin-id>:<event-name>`

---

## Plugin Commands (External Invocation)

### `ctx.pluginCommands.register(name: string, handler: (args?: unknown) => Promise<any>): void`

Register a command that can be called externally via the Design Canvas postMessage bridge or MCP server.

```typescript
ctx.pluginCommands.register('get-score', async (args) => {
  const { url } = (args ?? {}) as { url?: string };
  return { score: 100, url };
});
```

**Rules:**
- Command name is scoped to plugin: calling `"get-score"` invokes as `<plugin-id>:get-score`
- Return value MUST be JSON-serializable (no DOM nodes, no functions, no circular refs)
- Throw `Error` for invalid args — the bridge returns it as an error response

---

## Services

### `ctx.services.copilot`

AI integration powered by GitHub Copilot.

| Property/Method | Type | Description |
|---|---|---|
| `.available` | `boolean` | Whether Copilot is authenticated and ready |
| `.suggest(prompt: string)` | `Promise<string>` | Send a prompt, get a text suggestion back |

```typescript
if (ctx.services.copilot.available) {
  const fix = await ctx.services.copilot.suggest('Fix this HTML: <img>');
  console.log(fix); // '<img alt="Description of image">'
}
```

### `ctx.services.elementPicker`

Let the user click an element on the page.

| Method | Type | Description |
|---|---|---|
| `.pick(options)` | `void` | Start pick mode |
| `.onPick(callback)` | `Disposable` | Subscribe to pick events |

**Options:**
- `continuous: boolean` — keep picking after each selection (default: `false`)
- `prompt: string` — instruction text shown during pick mode

**Callback event types:**
- `{ type: 'select', element: HTMLElement }` — user clicked an element
- `{ type: 'cancel' }` — user pressed Escape

```typescript
ctx.services.elementPicker.pick({
  continuous: false,
  prompt: 'Click an element to inspect',
});

const sub = ctx.services.elementPicker.onPick((event) => {
  if (event.type === 'select') {
    console.log('Picked:', event.element);
  }
});
// Remember to track `sub` for cleanup
```

### `ctx.services.notify`

Toast notifications.

| Method | Signature |
|---|---|
| `.toast(message, level)` | `(string, 'success' \| 'info' \| 'warning') => void` |

```typescript
ctx.services.notify.toast('Analysis complete!', 'success');
ctx.services.notify.toast('3 issues found', 'warning');
```

### `ctx.services.clipboard`

Copy text to the system clipboard.

| Method | Signature |
|---|---|
| `.copy(text)` | `(string) => void` |

```typescript
ctx.services.clipboard.copy(JSON.stringify(data, null, 2));
ctx.services.notify.toast('Copied to clipboard', 'success');
```

### `ctx.services.storage`

Persistent key-value storage (per-plugin, survives page reloads).

| Method | Signature |
|---|---|
| `.get(key)` | `(string) => any` |
| `.set(key, value)` | `(string, any) => void` |

```typescript
// Save user preference
ctx.services.storage.set('autoScan', true);

// Restore on next activation
const autoScan = ctx.services.storage.get('autoScan') ?? false;
```

### `ctx.services.commands`

Register keyboard shortcuts.

| Method | Signature |
|---|---|
| `.register(id, shortcut, handler)` | `(string, string, () => void) => void` |

**Shortcut format:** Modifier keys joined with `+`: `alt+shift+1`, `ctrl+k`, `meta+enter`

```typescript
ctx.services.commands.register('my-plugin:run', 'alt+shift+r', () => {
  runAnalysis();
});
```

---

## Lifecycle

### `activate(ctx: PluginContext): void`

Called when the plugin panel is first opened. Set up state, render UI, register commands.

### `deactivate(): void`

Called when the plugin is unloaded (panel closed or DC shutdown). Clean up:
- Remove any DOM injected into `document.body`
- Cancel pending async operations
- Remove overlays / highlights

### `getHandoffContext(): object` (optional)

Return metadata that other plugins or the handoff system can consume.

```typescript
getHandoffContext() {
  return {
    pluginId: 'my-plugin',
    description: 'What this plugin provides',
    lastResults: cachedResults,
  };
}
```

---

## Disposable Pattern

Services that return subscriptions follow the `Disposable` interface:

```typescript
interface Disposable {
  dispose(): void;
}
```

Store disposables and call `.dispose()` in `deactivate()` or when cleaning up:

```typescript
const subs: Disposable[] = [];
subs.push(ctx.services.elementPicker.onPick(handler));

// Cleanup
subs.forEach(s => s.dispose());
```

---

## Theming Best Practice

Compute a theme object once at activation:

```typescript
const dark = ctx.isDark;
const theme = {
  bg: dark ? '#1e1e1e' : '#f9f9f9',
  text: dark ? '#e0e0e0' : '#1a1a1a',
  border: dark ? '#333' : '#e0e0e0',
  primary: dark ? '#479ef5' : '#0f6cbd',
  success: dark ? '#5ec269' : '#107c10',
  warning: dark ? '#e8a735' : '#ca8a04',
  error: dark ? '#ff6b6b' : '#d13438',
  subtle: dark ? '#adadad' : '#616161',
  cardBg: dark ? '#2d2d2d' : '#fff',
  cardBorder: dark ? '#3a3a3a' : '#e8e8e8',
  hoverBg: dark ? '#333' : '#f5f5f5',
};
```

Then reference `theme.*` in all inline styles.
