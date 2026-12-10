import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => {
  const synthetic = mode === 'synthetic';
  const loopback = { host: synthetic ? '127.0.0.1' : 'localhost', port: 5175, strictPort: true };
  return {
    build: {
      manifest: true,
      assetsInlineLimit: 0,
      sourcemap: false,
      outDir: synthetic ? 'dist-synthetic' : 'dist',
      emptyOutDir: true,
    },
    server: { ...loopback, open: !synthetic },
    preview: { ...loopback, open: !synthetic },
  };
});
