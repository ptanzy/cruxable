import { defineConfig } from 'vite';
// Repository-root test server; never part of Elementary production build.
export default defineConfig({ server: { host:'127.0.0.1',port:5176,strictPort:true,hmr:false } });
