import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        exp01: resolve(__dirname, 'exp-01.html'),
        exp02: resolve(__dirname, 'exp-02.html'),
      },
    },
  },
});
