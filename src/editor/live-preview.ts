import type { DesignTokens } from '../state/types';

/**
 * Live preview — injects CSS custom properties onto the host page
 * so the user can see their tokens applied in real-time.
 */
export class LivePreview {
  private styleEl: HTMLStyleElement | null = null;

  enable(tokens: DesignTokens): void {
    if (this.styleEl) this.disable();

    this.styleEl = document.createElement('style');
    this.styleEl.setAttribute('data-design-md-generator', 'live-preview');
    this.styleEl.textContent = this.tokensToCSS(tokens);
    document.head.appendChild(this.styleEl);
  }

  update(tokens: DesignTokens): void {
    if (this.styleEl) {
      this.styleEl.textContent = this.tokensToCSS(tokens);
    } else {
      this.enable(tokens);
    }
  }

  disable(): void {
    this.styleEl?.remove();
    this.styleEl = null;
  }

  isActive(): boolean {
    return this.styleEl !== null;
  }

  private tokensToCSS(tokens: DesignTokens): string {
    const vars: string[] = [];

    // Colors
    for (const [name, token] of Object.entries(tokens.colors)) {
      const value = typeof token === 'string' ? token : token.value;
      vars.push(`--design-md-${name}: ${value};`);
    }

    // Spacing
    for (const [name, value] of Object.entries(tokens.spacing)) {
      const cssValue = typeof value === 'number' ? `${value}px` : value;
      vars.push(`--design-md-spacing-${name}: ${cssValue};`);
    }

    // Rounded
    for (const [name, value] of Object.entries(tokens.rounded)) {
      vars.push(`--design-md-radius-${name}: ${value};`);
    }

    // Typography (as individual properties)
    for (const [name, token] of Object.entries(tokens.typography)) {
      vars.push(`--design-md-font-${name}-family: ${token.fontFamily};`);
      vars.push(`--design-md-font-${name}-size: ${token.fontSize};`);
      if (token.fontWeight) {
        vars.push(`--design-md-font-${name}-weight: ${token.fontWeight};`);
      }
      if (token.lineHeight) {
        vars.push(`--design-md-font-${name}-line-height: ${token.lineHeight};`);
      }
      if (token.letterSpacing) {
        vars.push(`--design-md-font-${name}-letter-spacing: ${token.letterSpacing};`);
      }
    }

    return `:root {\n  ${vars.join('\n  ')}\n}`;
  }
}
