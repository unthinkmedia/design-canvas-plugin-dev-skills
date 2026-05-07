import { defineConfig } from 'tsup';
import type { Plugin } from 'esbuild';

/**
 * Rewrites `design-canvas/core` imports to `@design-canvas/toolbox/core`
 * and marks them external so they're not bundled.
 */
const rewriteImports: Plugin = {
  name: 'rewrite-dc-imports',
  setup(build) {
    build.onResolve({ filter: /^design-canvas\// }, (args) => ({
      path: args.path.replace(/^design-canvas\//, '@design-canvas/toolbox/'),
      external: true,
    }));
  },
};

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  loader: { '.svg': 'text' },
  esbuildPlugins: [rewriteImports],
  external: [/^@design-canvas\//],
});
