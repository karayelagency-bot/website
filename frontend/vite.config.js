import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // The server bundle carries its own copy of React, so the backend needs nothing from this folder but dist/.
  ssr: { noExternal: true },
  build: {
    assetsInlineLimit: 0,
    rollupOptions: isSsrBuild ? {} : { input: { index: path.resolve(import.meta.dirname, 'index.html'), admin: path.resolve(import.meta.dirname, 'admin.html') } },
    chunkSizeWarningLimit: 900,
    copyPublicDir: !isSsrBuild,
  },
}));
