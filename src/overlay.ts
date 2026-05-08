/**
 * Overlay — injects annotation badge pills directly onto page elements.
 * All injected elements carry data-design-canvas="voice-annotation" so
 * other DC plugins can exclude them from analysis.
 */

import type { Annotation } from './annotation-store.js';

const BADGE_ATTR = 'data-voice-annotation-badge';
const DC_ATTR = 'data-design-canvas';

export function injectBadge(element: HTMLElement, annotation: Annotation): void {
  removeBadge(annotation.id);

  const badge = document.createElement('span');
  badge.setAttribute(BADGE_ATTR, annotation.id);
  badge.setAttribute(DC_ATTR, 'voice-annotation');
  badge.setAttribute('title', annotation.text);
  badge.setAttribute('role', 'note');
  badge.setAttribute('aria-label', `Annotation: ${annotation.text}`);

  badge.style.cssText = `
    position: absolute;
    top: -8px;
    right: -8px;
    background: #0f6cbd;
    color: #fff;
    border-radius: 12px;
    padding: 2px 7px;
    font-size: 11px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-weight: 600;
    white-space: nowrap;
    max-width: 180px;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: default;
    z-index: 9999;
    box-shadow: 0 1px 4px rgba(0,0,0,0.25);
    pointer-events: auto;
    line-height: 1.4;
  `;

  badge.textContent = '🎙 ' + annotation.text.slice(0, 40) + (annotation.text.length > 40 ? '…' : '');

  // Ensure the target element is positioned so absolute children work
  const computed = window.getComputedStyle(element);
  if (computed.position === 'static') {
    element.style.position = 'relative';
    element.setAttribute('data-voice-annotation-pos-patched', 'true');
  }

  element.appendChild(badge);
}

export function removeBadge(annotationId: string): void {
  const existing = document.querySelector(`[${BADGE_ATTR}="${annotationId}"]`);
  if (existing) existing.remove();
}

export function removeAllBadges(): void {
  document.querySelectorAll(`[${BADGE_ATTR}]`).forEach(el => el.remove());
  // Restore position: static on patched elements
  document.querySelectorAll('[data-voice-annotation-pos-patched]').forEach(el => {
    (el as HTMLElement).style.position = '';
    el.removeAttribute('data-voice-annotation-pos-patched');
  });
}

export function elementLabel(el: HTMLElement): string {
  return (
    el.getAttribute('aria-label') ||
    el.getAttribute('alt') ||
    el.getAttribute('title') ||
    el.getAttribute('id') ||
    el.getAttribute('data-testid') ||
    `<${el.tagName.toLowerCase()}>`
  );
}

export function stableSelector(el: HTMLElement): string {
  if (el.id) return `#${el.id}`;
  const tag = el.tagName.toLowerCase();
  const cls = Array.from(el.classList).slice(0, 2).join('.');
  return cls ? `${tag}.${cls}` : tag;
}
