import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.tsx'],
  format: ['esm'],
  dts: true,
  external: ['react', 'react-dom', '@design-canvas/ui', '@design-canvas/ui/theme', '@design-canvas/toolbox', '@fluentui/react-components'],
  jsx: 'automatic',
  target: 'es2020',
  clean: true,
});
