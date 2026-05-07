/**
 * Design Canvas Plugin — Starter Template
 *
 * A minimal but fully-featured plugin that demonstrates:
 * - Theme-aware rendering
 * - Shared services (Copilot, element picker, notifications, clipboard, storage, commands)
 * - Plugin commands (external invocation via postMessage / MCP)
 * - Tab navigation
 * - Badge and status bar
 * - Proper lifecycle (activate / deactivate)
 */
import type { PluginContext, PluginDefinition, Disposable } from 'design-canvas/core';
import { showCopilotOnboarding } from 'design-canvas/core';

// Replace with your actual SVG icon (24x24)
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`;

// ─── Plugin Definition ────────────────────────────────────
export const myPlugin: PluginDefinition = {
  meta: {
    id: 'my-plugin',                 // CHANGE: unique kebab-case id
    name: 'My Plugin',               // CHANGE: display name
    icon: ICON,
    description: 'A starter Design Canvas plugin',
    panel: {
      defaultSize: { width: 380, height: 480 },
      showStatusBar: true,
    },
  },

  activate(ctx: PluginContext) {
    // ─── Copilot Onboarding ─────────────────────────
    showCopilotOnboarding(ctx.services.copilot, ctx.services.storage, {
      pluginName: 'My Plugin',       // CHANGE
      isDark: ctx.isDark,
      features: [
        'AI-powered analysis suggestions',  // CHANGE: describe your Copilot features
      ],
    });

    // ─── Theme ──────────────────────────────────────
    const dark = ctx.isDark;
    const t = {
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
      surface: dark ? '#1e1e1e' : '#f9f9f9',
    };

    // ─── State ──────────────────────────────────────
    type TabId = 'main' | 'settings';
    let activeTab: TabId = 'main';
    let results: string[] = [];
    let isRunning = false;
    const subs: Disposable[] = [];

    // Restore saved state
    const savedTab = ctx.services.storage.get('lastTab') as TabId | null;
    if (savedTab) activeTab = savedTab;

    // ─── Core Logic ─────────────────────────────────
    async function runAnalysis(): Promise<string[]> {
      // CHANGE: Replace with your actual analysis logic
      return ['Result 1', 'Result 2', 'Result 3'];
    }

    async function handleRun(): Promise<void> {
      isRunning = true;
      render();

      try {
        results = await runAnalysis();
        ctx.badge.set(results.length);
        ctx.services.notify.toast(
          `Found ${results.length} item${results.length !== 1 ? 's' : ''}`,
          results.length > 0 ? 'info' : 'success'
        );
      } catch (err: any) {
        ctx.services.notify.toast(`Analysis failed: ${err.message}`, 'warning');
      } finally {
        isRunning = false;
        render();
      }
    }

    async function askCopilot(item: string): Promise<string | null> {
      if (!ctx.services.copilot.available) return null;
      const prompt = `Analyze this finding and suggest a fix:\n${item}`;
      return ctx.services.copilot.suggest(prompt);
    }

    // ─── Render ─────────────────────────────────────
    function render(): void {
      ctx.mountPoint.innerHTML = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 13px; height: 100%; display: flex; flex-direction: column; color: ${t.text};">

          <!-- Tabs -->
          <div style="display: flex; border-bottom: 1px solid ${t.border};">
            <button class="tab-btn" data-tab="main" style="flex: 1; padding: 8px; border: none; border-bottom: 2px solid ${activeTab === 'main' ? t.primary : 'transparent'}; background: none; color: ${activeTab === 'main' ? t.primary : 'inherit'}; font-size: 12px; font-weight: ${activeTab === 'main' ? '600' : '400'}; cursor: pointer;">
              Main${results.length > 0 ? ` (${results.length})` : ''}
            </button>
            <button class="tab-btn" data-tab="settings" style="flex: 1; padding: 8px; border: none; border-bottom: 2px solid ${activeTab === 'settings' ? t.primary : 'transparent'}; background: none; color: ${activeTab === 'settings' ? t.primary : 'inherit'}; font-size: 12px; font-weight: ${activeTab === 'settings' ? '600' : '400'}; cursor: pointer;">
              Settings
            </button>
          </div>

          <!-- Content -->
          <div style="flex: 1; overflow-y: auto; padding: 10px 12px;">
            ${activeTab === 'main' ? renderMain() : renderSettings()}
          </div>
        </div>
      `;
      bindEvents();
    }

    function renderMain(): string {
      const runBtn = `<button id="run-btn" style="width: 100%; padding: 8px; border: 1px solid ${t.primary}; border-radius: 6px; background: ${t.primary}; color: #fff; font-size: 12px; cursor: pointer; margin-bottom: 8px;">
        ${isRunning ? 'Running…' : results.length > 0 ? '↻ Re-run' : '▶ Run Analysis'}
      </button>`;

      if (results.length === 0 && !isRunning) {
        return `${runBtn}
          <div style="text-align: center; padding: 24px 16px; color: ${t.subtle};">
            Click "Run Analysis" to get started.
          </div>`;
      }

      if (isRunning) {
        return `${runBtn}
          <div style="text-align: center; padding: 24px 16px; color: ${t.subtle};">
            Analyzing…
          </div>`;
      }

      const items = results.map((item, i) => `
        <div class="result-row" data-idx="${i}" style="margin-bottom: 4px; padding: 8px 10px; border: 1px solid ${t.cardBorder}; border-radius: 6px; background: ${t.cardBg}; cursor: pointer; display: flex; align-items: center; gap: 8px;">
          <span style="flex: 1; font-size: 12px;">${item}</span>
          <button class="copy-btn" data-idx="${i}" style="padding: 2px 6px; border: 1px solid ${t.border}; border-radius: 4px; background: none; color: ${t.subtle}; font-size: 10px; cursor: pointer;">Copy</button>
          ${ctx.services.copilot.available ? `<button class="copilot-btn" data-idx="${i}" style="padding: 2px 6px; border: 1px solid ${t.primary}; border-radius: 4px; background: none; color: ${t.primary}; font-size: 10px; cursor: pointer;">✨ Copilot</button>` : ''}
        </div>
      `).join('');

      return `${runBtn}${items}`;
    }

    function renderSettings(): string {
      return `
        <div style="padding: 12px 0;">
          <div style="font-size: 12px; font-weight: 600; margin-bottom: 8px;">Plugin Settings</div>
          <div style="font-size: 11px; color: ${t.subtle};">
            Configure your plugin preferences here. Settings persist via ctx.services.storage.
          </div>
        </div>
      `;
    }

    // ─── Event Binding ──────────────────────────────
    function bindEvents(): void {
      // Tabs
      ctx.mountPoint.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeTab = (btn as HTMLElement).dataset.tab as TabId;
          ctx.services.storage.set('lastTab', activeTab);
          render();
        });
      });

      // Run button
      ctx.mountPoint.querySelector('#run-btn')?.addEventListener('click', () => {
        if (!isRunning) handleRun();
      });

      // Copy buttons
      ctx.mountPoint.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = parseInt((btn as HTMLElement).dataset.idx ?? '0', 10);
          ctx.services.clipboard.copy(results[idx] ?? '');
          ctx.services.notify.toast('Copied!', 'success');
        });
      });

      // Copilot buttons
      ctx.mountPoint.querySelectorAll('.copilot-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const idx = parseInt((btn as HTMLElement).dataset.idx ?? '0', 10);
          const suggestion = await askCopilot(results[idx]);
          if (suggestion) {
            ctx.services.notify.toast('Copilot suggestion ready', 'info');
            // You could display this in an expanded card, modal, etc.
          }
        });
      });
    }

    // ─── Keyboard Shortcuts ─────────────────────────
    ctx.services.commands.register('my-plugin:run', 'alt+shift+r', () => {
      activeTab = 'main';
      handleRun();
    });

    // ─── Plugin Commands (MCP / postMessage) ────────
    ctx.pluginCommands.register('run-analysis', async () => {
      const items = await runAnalysis();
      results = items;
      ctx.badge.set(items.length);
      render();
      return { total: items.length, results: items };
    });

    // ─── Status Bar ─────────────────────────────────
    ctx.panel.setStatus('My Plugin — ready');

    // ─── Initial Render ─────────────────────────────
    render();
  },

  deactivate() {
    // Clean up any DOM injected outside the panel
    // (e.g., overlays added to document.body)
  },

  getHandoffContext() {
    return {
      pluginId: 'my-plugin',
      description: 'Starter plugin for Design Canvas',
    };
  },
};
