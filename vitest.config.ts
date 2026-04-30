import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', '.next/', 'app/**/*page.tsx', 'app/**/*layout.tsx'],
    },
  },
  resolve: {
    alias: {
      // @/* now resolves to project root (no src/ prefix)
      '@': resolve(__dirname, '.'),
    },
  },
});
