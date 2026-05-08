import type { PluginContext, PluginDefinition, Disposable } from 'design-canvas/core';
import { showCopilotOnboarding } from 'design-canvas/core';
import { AnnotationStore } from './annotation-store.js';
import type { Annotation } from './annotation-store.js';
import { VoiceEngine } from './voice-engine.js';
import { injectBadge, removeBadge, removeAllBadges, elementLabel, stableSelector } from './overlay.js';

const ICON = `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M18.25 11c.38 0 .7.28.74.65l.01.1v.5a6.75 6.75 0 0 1-6.25 6.73v2.27a.75.75 0 0 1-1.5.1v-2.37A6.75 6.75 0 0 1 5 12.48v-.73a.75.75 0 0 1 1.5-.1v.6a5.25 5.25 0 0 0 5.03 5.25h.72a5.25 5.25 0 0 0 5.25-5.03v-.72c0-.41.34-.75.75-.75ZM12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4Zm0 1.5A2.5 2.5 0 0 0 9.5 6v6a2.5 2.5 0 0 0 5 0V6A2.5 2.5 0 0 0 12 3.5Z"/></svg>`;

export const voiceAnnotationPlugin: PluginDefinition = {
  meta: {
    id: 'voice-annotation',
    name: 'Voice Annotation',
    icon: ICON,
    description: 'Select an element, hold ` to record a voice note — Copilot refines it into a concise annotation.',
    panel: {
      defaultSize: { width: 380, height: 520 },
      showStatusBar: true,
    },
  },

  activate(ctx: PluginContext) {
    showCopilotOnboarding(ctx.services.copilot, ctx.services.storage, {
      pluginName: 'Voice Annotation',
      isDark: ctx.isDark,
      features: [
        'Refines your raw voice transcript into a concise, clear design annotation',
        'Stores annotations on elements so your whole team can see them',
      ],
    });

    // ── Theme ────────────────────────────────────────────────
    const dark = ctx.isDark;
    const t = {
      bg:          dark ? '#1e1e1e' : '#f9f9f9',
      text:        dark ? '#e0e0e0' : '#1a1a1a',
      subtle:      dark ? '#adadad' : '#616161',
      border:      dark ? '#333'    : '#e0e0e0',
      primary:     dark ? '#479ef5' : '#0f6cbd',
      danger:      dark ? '#ff6b6b' : '#d13438',
      cardBg:      dark ? '#2d2d2d' : '#fff',
      cardBorder:  dark ? '#3a3a3a' : '#e8e8e8',
      recordingBg: dark ? '#3a1a1a' : '#fde7e9',
      recordingFg: dark ? '#ff6b6b' : '#d13438',
      successBg:   dark ? '#1a3a2a' : '#dff6dd',
      successFg:   dark ? '#5ec269' : '#107c10',
      footerBorder:dark ? '#333'    : '#e0e0e0',
    };

    // ── State ────────────────────────────────────────────────
    type Phase = 'idle' | 'picking' | 'recording' | 'processing';
    let phase: Phase = 'idle';
    let selectedElement: HTMLElement | null = null;
    let selectedLabel = '';
    let selectedSelector = '';
    let statusText = 'Select an element to get started';

    const store = new AnnotationStore(ctx.services.storage);
    const engine = new VoiceEngine();
    const subs: Disposable[] = [];

    // Re-inject badges for all stored annotations on activate
    for (const ann of store.getAll()) {
      const el = document.querySelector(ann.selector) as HTMLElement | null;
      if (el) injectBadge(el, ann);
    }

    // ── Voice Engine callbacks ───────────────────────────────
    engine.onStart = () => {
      phase = 'recording';
      statusText = '🔴 Recording… release ` to stop';
      render();
    };

    engine.onError = (msg) => {
      phase = 'idle';
      statusText = msg;
      ctx.services.notify.toast(msg, 'warning');
      render();
    };

    engine.onResult = async (transcript) => {
      if (!selectedElement) return;
      phase = 'processing';
      statusText = '✨ Refining with Copilot…';
      ctx.panel.setStatus('Processing…');
      render();

      let annotationText = transcript;

      if (ctx.services.copilot.available) {
        try {
          const prompt = `You are a UX annotation assistant. Rewrite the following raw voice transcript into a concise, clear design annotation (1-2 sentences max). Preserve technical terms. Keep it direct and professional — no filler words.\n\nElement: ${selectedLabel}\nRaw transcript: "${transcript}"\n\nAnnotation:`;
          annotationText = (await ctx.services.copilot.suggest(prompt)).trim();
        } catch {
          // fall back to raw transcript
        }
      }

      const id = `ann-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const annotation: Annotation = {
        id,
        selector: selectedSelector,
        label: selectedLabel,
        text: annotationText,
        rawTranscript: transcript,
        createdAt: Date.now(),
      };

      store.add(annotation);
      injectBadge(selectedElement, annotation);
      ctx.badge.set(store.getAll().length);
      ctx.services.notify.toast('Annotation saved!', 'success');

      phase = 'idle';
      selectedElement = null;
      selectedLabel = '';
      selectedSelector = '';
      statusText = 'Annotation saved — select another element or hold ` again';
      ctx.panel.setStatus(`${store.getAll().length} annotation${store.getAll().length !== 1 ? 's' : ''}`);
      render();
    };

    // ── Keyboard: hold ` to record ───────────────────────────
    let keyHeld = false;

    function onKeyDown(e: KeyboardEvent): void {
      // Backquote = the physical ` / ~ key
      if (e.code !== 'Backquote' || keyHeld) return;
      if (!selectedElement) {
        ctx.services.notify.toast('Pick an element first using the button below', 'info');
        return;
      }
      if (phase === 'processing') return;
      keyHeld = true;
      engine.start();
    }

    function onKeyUp(e: KeyboardEvent): void {
      if (e.code !== 'Backquote') return;
      keyHeld = false;
      if (engine.isActive) engine.stop();
    }

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);

    // ── Element Picker ───────────────────────────────────────
    function startPicking(): void {
      phase = 'picking';
      statusText = 'Click any element on the page…';
      render();

      ctx.services.elementPicker.pick({
        continuous: false,
        prompt: 'Click the element you want to annotate',
      });

      const sub = ctx.services.elementPicker.onPick((event) => {
        if (event.type === 'select') {
          selectedElement = event.element;
          selectedLabel = elementLabel(event.element);
          selectedSelector = stableSelector(event.element);
          phase = 'idle';
          statusText = `Selected: ${selectedLabel} — hold \` to record`;
        } else {
          phase = 'idle';
          statusText = 'Pick cancelled';
        }
        render();
      });
      subs.push(sub);
    }

    // ── Render ───────────────────────────────────────────────
    function render(): void {
      const annotations = store.getAll();

      ctx.mountPoint.innerHTML = `
        <div style="display:flex;flex-direction:column;height:100%;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:13px;color:${t.text};background:${t.bg};">

          <!-- Status banner -->
          <div style="padding:10px 14px;background:${phaseColor()};border-bottom:1px solid ${t.border};font-size:12px;display:flex;align-items:center;gap:8px;min-height:40px;">
            ${phaseIcon()}
            <span>${statusText}</span>
          </div>

          <!-- Recording pulse overlay -->
          ${phase === 'recording' ? `
            <div style="padding:16px 14px;background:${t.recordingBg};border-bottom:1px solid ${t.recordingFg}33;display:flex;flex-direction:column;align-items:center;gap:8px;">
              <div id="pulse-ring" style="width:48px;height:48px;border-radius:50%;background:${t.recordingFg};display:flex;align-items:center;justify-content:center;animation:pulse 1s ease-in-out infinite;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="${dark ? '#1e1e1e' : '#fff'}"><path d="M18.25 11c.38 0 .7.28.74.65l.01.1v.5a6.75 6.75 0 0 1-6.25 6.73v2.27a.75.75 0 0 1-1.5.1v-2.37A6.75 6.75 0 0 1 5 12.48v-.73a.75.75 0 0 1 1.5-.1v.6a5.25 5.25 0 0 0 5.03 5.25h.72a5.25 5.25 0 0 0 5.25-5.03v-.72c0-.41.34-.75.75-.75ZM12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4Zm0 1.5A2.5 2.5 0 0 0 9.5 6v6a2.5 2.5 0 0 0 5 0V6A2.5 2.5 0 0 0 12 3.5Z"/></svg>
              </div>
              <span style="font-size:12px;color:${t.recordingFg};font-weight:600;">Release \` to process</span>
            </div>
          ` : ''}

          <!-- Annotations list -->
          <div style="flex:1;overflow-y:auto;padding:10px 12px;">
            ${annotations.length === 0 ? renderEmpty() : annotations.map(a => renderCard(a)).join('')}
          </div>

          <!-- Action footer -->
          <footer style="display:flex;flex-direction:row;justify-content:space-between;align-items:center;padding:8px 12px;border-top:1px solid ${t.footerBorder};flex-shrink:0;">
            <div style="display:flex;gap:6px;">
              ${annotations.length > 0 ? `<button id="clear-all-btn" style="padding:5px 10px;border:1px solid ${t.danger};border-radius:5px;background:none;color:${t.danger};font-size:11px;cursor:pointer;">Clear All</button>` : ''}
            </div>
            <div style="display:flex;gap:6px;">
              <button id="pick-btn" style="padding:6px 14px;border:1px solid ${t.primary};border-radius:5px;background:${phase === 'picking' ? t.primary : 'none'};color:${phase === 'picking' ? '#fff' : t.primary};font-size:12px;font-weight:600;cursor:pointer;">
                ${phase === 'picking' ? 'Picking…' : selectedElement ? '⟳ Re-pick' : '+ Pick Element'}
              </button>
            </div>
          </footer>

        </div>
        <style>
          @keyframes pulse { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.15);opacity:0.8} }
        </style>
      `;

      bindEvents();
      ctx.panel.setStatus(annotations.length > 0 ? `${annotations.length} annotation${annotations.length !== 1 ? 's' : ''}` : 'Voice Annotation — ready');
    }

    function phaseColor(): string {
      if (phase === 'recording') return t.recordingBg;
      if (phase === 'processing') return dark ? '#1a2a3a' : '#eff6fc';
      if (selectedElement) return t.successBg;
      return t.cardBg;
    }

    function phaseIcon(): string {
      if (phase === 'recording') return `<span style="color:${t.recordingFg};font-size:14px;">●</span>`;
      if (phase === 'processing') return `<span style="font-size:14px;">⟳</span>`;
      if (phase === 'picking') return `<span style="font-size:14px;">🎯</span>`;
      if (selectedElement) return `<span style="color:${t.successFg};font-size:14px;">✓</span>`;
      return `<span style="font-size:14px;">🎙</span>`;
    }

    function renderEmpty(): string {
      return `
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 16px;color:${t.subtle};gap:12px;text-align:center;">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="${t.subtle}" opacity="0.6"><path d="M18.25 11c.38 0 .7.28.74.65l.01.1v.5a6.75 6.75 0 0 1-6.25 6.73v2.27a.75.75 0 0 1-1.5.1v-2.37A6.75 6.75 0 0 1 5 12.48v-.73a.75.75 0 0 1 1.5-.1v.6a5.25 5.25 0 0 0 5.03 5.25h.72a5.25 5.25 0 0 0 5.25-5.03v-.72c0-.41.34-.75.75-.75ZM12 2a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4Zm0 1.5A2.5 2.5 0 0 0 9.5 6v6a2.5 2.5 0 0 0 5 0V6A2.5 2.5 0 0 0 12 3.5Z"/></svg>
          <div style="font-size:13px;font-weight:600;">No annotations yet</div>
          <div style="font-size:12px;line-height:1.5;">Click <strong>+ Pick Element</strong> to select<br>an element, then hold <kbd style="background:${t.border};border-radius:3px;padding:1px 5px;font-size:11px;">\`</kbd> and speak your note.</div>
        </div>
      `;
    }

    function renderCard(a: Annotation): string {
      const date = new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return `
        <div style="margin-bottom:8px;padding:10px 12px;border:1px solid ${t.cardBorder};border-radius:7px;background:${t.cardBg};">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
            <div style="flex:1;min-width:0;">
              <div style="font-size:11px;color:${t.subtle};margin-bottom:3px;display:flex;align-items:center;gap:5px;">
                <span style="font-family:monospace;background:${t.border};padding:1px 5px;border-radius:3px;font-size:10px;">${escHtml(a.label)}</span>
                <span>${date}</span>
              </div>
              <div style="font-size:12px;line-height:1.5;">${escHtml(a.text)}</div>
              ${a.rawTranscript !== a.text ? `<details style="margin-top:4px;"><summary style="font-size:10px;color:${t.subtle};cursor:pointer;">raw transcript</summary><div style="font-size:11px;color:${t.subtle};margin-top:3px;font-style:italic;">${escHtml(a.rawTranscript)}</div></details>` : ''}
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              <button class="copy-btn" data-id="${a.id}" style="padding:3px 7px;border:1px solid ${t.border};border-radius:4px;background:none;color:${t.subtle};font-size:10px;cursor:pointer;">Copy</button>
              <button class="delete-btn" data-id="${a.id}" style="padding:3px 7px;border:1px solid ${t.border};border-radius:4px;background:none;color:${t.danger};font-size:10px;cursor:pointer;">✕</button>
            </div>
          </div>
        </div>
      `;
    }

    function escHtml(s: string): string {
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // ── Event Binding ────────────────────────────────────────
    function bindEvents(): void {
      ctx.mountPoint.querySelector('#pick-btn')?.addEventListener('click', () => {
        if (phase !== 'picking') startPicking();
      });

      ctx.mountPoint.querySelector('#clear-all-btn')?.addEventListener('click', () => {
        store.clear();
        removeAllBadges();
        ctx.badge.set(0);
        selectedElement = null;
        selectedLabel = '';
        selectedSelector = '';
        statusText = 'All annotations cleared';
        render();
      });

      ctx.mountPoint.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          const ann = store.getById(id);
          if (ann) {
            ctx.services.clipboard.copy(ann.text);
            ctx.services.notify.toast('Annotation copied!', 'success');
          }
        });
      });

      ctx.mountPoint.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = (btn as HTMLElement).dataset.id!;
          store.delete(id);
          removeBadge(id);
          ctx.badge.set(store.getAll().length);
          render();
        });
      });
    }

    // ── Plugin Commands ──────────────────────────────────────
    ctx.pluginCommands.register('get-annotations', async () => {
      return { annotations: store.getAll() };
    });

    ctx.pluginCommands.register('clear-annotations', async () => {
      store.clear();
      removeAllBadges();
      ctx.badge.set(0);
      render();
      return { cleared: true };
    });

    // ── Initial render ───────────────────────────────────────
    ctx.badge.set(store.getAll().length);
    render();

    // ── Cleanup reference for deactivate ────────────────────
    (voiceAnnotationPlugin as any)._cleanup = () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      subs.forEach(s => s.dispose());
      removeAllBadges();
    };
  },

  deactivate() {
    (voiceAnnotationPlugin as any)._cleanup?.();
  },

  getHandoffContext() {
    return {
      pluginId: 'voice-annotation',
      description: 'Voice annotations on page elements, refined by Copilot',
    };
  },
};

export default voiceAnnotationPlugin;
