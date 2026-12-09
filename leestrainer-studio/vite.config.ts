import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { aiProxyPlugin } from './server/aiProxyPlugin';

export default defineConfig({
  plugins: [react(), aiProxyPlugin()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
});
