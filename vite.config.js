import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { buildInfo } from './scripts/build-info.js';

// Spec 06: the page shows the version it was built from (footer) and links to its Release.
const info = buildInfo();

// The lazy 3D chunk is ~1.1 MB gzip because Rapier ships its physics engine as WebAssembly.
// Relative base so the same build works at https://<user>.github.io/UserCard/ and in local preview.
export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(info.version),
    __APP_COMMIT__: JSON.stringify(info.commit),
    __APP_DATE__: JSON.stringify(info.fecha),
  },
  assetsInclude: ['**/*.glb'],
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 3500,
  },
  test: {
    include: ['tests/unit/**/*.test.{js,jsx}'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}', 'scripts/**/*.js'],
      reporter: ['text', 'html', 'json-summary'],
      // Every line, branch and function of the app must be exercised by a test.
      thresholds: { lines: 100, branches: 100, functions: 100, statements: 100 },
    },
  },
});
