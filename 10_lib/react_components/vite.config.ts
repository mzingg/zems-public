import react from '@vitejs/plugin-react';
import {defineConfig} from 'vitest/config';
import {zemsMark} from './src/tokens/mark-plugin.ts';
import {zemsTokens} from './src/tokens/tokens-plugin.ts';
import {previewPages} from './preview/preview-plugin.ts';

const PORT = 40204;
const HOST = '127.0.0.1';

export default defineConfig({
  plugins: [react(), zemsTokens(), zemsMark(), previewPages()],
  build: {
    outDir: 'target/dist',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: {index: 'src/index.ts', enhance: 'src/enhance/enhance.ts', stylesheet: 'src/styles/stylesheet.ts'},
      formats: ['es'],
      cssFileName: 'zems-components',
    },
    rolldownOptions: {external: ['react', 'react/jsx-runtime', 'react-dom']},
  },
  server: {host: HOST, port: PORT, strictPort: true},
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    fsModuleCachePath: 'target/vitest-cache',
  },
});
