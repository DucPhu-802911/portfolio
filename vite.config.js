import { defineConfig } from 'vite';
import { pages } from './scripts/render.mjs';
export default defineConfig({
  appType: 'mpa',
  build: { rollupOptions: { input: Object.keys(pages()) }, assetsInlineLimit: 0, chunkSizeWarningLimit: 700 }
});
