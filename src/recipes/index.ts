import type { ExtractionRecipe } from '../state/types';

/**
 * Built-in extraction recipes for popular design systems and sites.
 */
export const BUILT_IN_RECIPES: ExtractionRecipe[] = [
  {
    id: 'material-design',
    name: 'Material Design',
    urlPattern: 'm3.material.io/**',
    hints: {
      colorSwatchSelector: '.color-swatch, [class*="color-"]',
      typeSampleSelector: '.type-sample',
      expandSelectors: ['[aria-expanded="false"]'],
      ignoreSelectors: ['.site-nav', '.cookie-banner', 'footer'],
    },
  },
  {
    id: 'tailwind-docs',
    name: 'Tailwind CSS',
    urlPattern: 'tailwindcss.com/docs/**',
    hints: {
      colorSwatchSelector: '.color-palette td',
      ignoreSelectors: ['nav', '.banner'],
    },
  },
  {
    id: 'ant-design',
    name: 'Ant Design',
    urlPattern: 'ant.design/**',
    hints: {
      colorSwatchSelector: '.color-block',
      typeSampleSelector: '.typography-demo',
      ignoreSelectors: ['.header-wrapper', '.footer-wrapper', '.toc-affix'],
    },
  },
  {
    id: 'stripe',
    name: 'Stripe',
    urlPattern: 'stripe.com/**',
    hints: {
      ignoreSelectors: ['nav', 'footer', '.cookie-banner', '[data-testid="site-nav"]'],
      waitForSelector: '[class*="Section"]',
    },
  },
  {
    id: 'linear',
    name: 'Linear',
    urlPattern: 'linear.app/**',
    hints: {
      ignoreSelectors: ['nav', 'footer'],
      waitForSelector: 'main',
    },
  },
];

/**
 * Find a matching recipe for a given URL.
 */
export function findRecipeForUrl(
  url: string,
  recipes: ExtractionRecipe[] = BUILT_IN_RECIPES,
): ExtractionRecipe | undefined {
  return recipes.find((recipe) => matchUrlPattern(url, recipe.urlPattern));
}

/**
 * Simple glob pattern matching for URLs.
 */
function matchUrlPattern(url: string, pattern: string): boolean {
  try {
    const urlObj = new URL(url);
    const hostAndPath = urlObj.hostname + urlObj.pathname;

    // Convert glob to regex
    const regexStr = pattern
      .replace(/[.+^${}()|[\]\\]/g, '\\$&') // Escape special regex chars except * and ?
      .replace(/\*\*/g, '.*')               // ** matches anything
      .replace(/\*/g, '[^/]*');              // * matches within a path segment

    return new RegExp(`^${regexStr}`).test(hostAndPath);
  } catch {
    return false;
  }
}
