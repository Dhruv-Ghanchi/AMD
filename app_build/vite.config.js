import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  // Base path for GitHub Pages: https://dhruv-ghanchi.github.io/AMD/
  base: '/AMD/',
  plugins: [react()],
  resolve: {
    alias: {
      '@':            path.resolve(__dirname, './src'),
      '@components':  path.resolve(__dirname, './src/components'),
      '@pages':       path.resolve(__dirname, './src/pages'),
      '@services':    path.resolve(__dirname, './src/services'),
      '@store':       path.resolve(__dirname, './src/store'),
      '@styles':      path.resolve(__dirname, './src/styles'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
