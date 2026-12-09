import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        exp01: resolve(import.meta.dirname, 'exp-01.html'),
        exp02: resolve(import.meta.dirname, 'exp-02.html'),
      },
    },
  },
});
