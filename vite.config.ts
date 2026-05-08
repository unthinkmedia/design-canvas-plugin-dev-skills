import { defineConfig } from 'vite';
import path from 'path';

export default defineConfig({
  root: path.resolve(__dirname, 'dev'),
  resolve: {
    alias: {
      'design-canvas/core': path.resolve(__dirname, 'node_modules/@design-canvas/toolbox/dist/packages/core/src/index.js'),
      '@design-canvas/toolbox/core': path.resolve(__dirname, 'node_modules/@design-canvas/toolbox/dist/packages/core/src/index.js'),
    },
  },
  server: {
    port: 5174,
    open: true,
  },
});
