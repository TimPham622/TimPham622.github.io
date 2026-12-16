import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import autoprefixer from 'autoprefixer';

export default defineConfig({
  plugins: [react()],
  base: '/',
  // Preserve old public client-key names for existing local and deployment environments.
  envPrefix: ['VITE_', 'REACT_APP_'],
  css: {
    postcss: { plugins: [autoprefixer()] },
  },
  build: {
    outDir: process.env.BUILD_PATH || 'build',
    assetsDir: 'static',
    target: 'es2020',
  },
  server: { port: 3000 },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/setupTests.ts'],
    css: false,
  },
});
