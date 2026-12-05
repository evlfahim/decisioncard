import { defineConfig } from 'vite';
export default defineConfig({
  build: { outDir: 'dist-ui', sourcemap: false },
  server: { port: 5173 },
});
