import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// pdfjs-dist uses modern JavaScript features, so the build targets current browsers.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: { target: 'esnext' },
  optimizeDeps: { esbuildOptions: { target: 'esnext' } },
});
