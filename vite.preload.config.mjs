import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import { sentryPlugins } from './vite.sentry.mjs';

// https://vitejs.dev/config
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    sourcemap: true,
  },
  plugins: [...sentryPlugins()],
});
