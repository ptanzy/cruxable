import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    manifest: true,
    assetsInlineLimit: 0,
    sourcemap: false
  },
  server: {
    host: '127.0.0.1',
    port: 5175,
    strictPort: true
  },
  preview: {
    host: '127.0.0.1',
    port: 5175,
    strictPort: true
  }
});
