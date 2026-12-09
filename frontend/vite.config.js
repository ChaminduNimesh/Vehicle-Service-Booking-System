import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the app talks to the backend through this proxy (see VITE_USE_MOCK in .env.example).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
    css: false,
    env: { VITE_MOCK_DELAY: '0', VITE_USE_MOCK: 'true' },
  },
});
