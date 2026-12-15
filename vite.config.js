import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The lazy 3D chunk is ~1.1 MB gzip because Rapier ships its physics engine as WebAssembly.
// Relative base so the same build works at https://<user>.github.io/UserCard/ and in local preview.
export default defineConfig({
  base: './',
  plugins: [react()],
  assetsInclude: ['**/*.glb'],
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 3500,
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
});
