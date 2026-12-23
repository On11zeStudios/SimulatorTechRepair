import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const VENDOR_GROUPS = [
  {
    name: 'vendor-three',
    test: /node_modules[\\/]three[\\/]/,
  },
  {
    name: 'vendor-r3f',
    test: /node_modules[\\/](@react-three|three-stdlib|maath|troika|camera-controls|react-reconciler|suspend-react|its-fine)[\\/]/,
  },
  {
    name: 'vendor-react',
    test: /node_modules[\\/](react|react-dom|scheduler|zustand)[\\/]/,
  },
];

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    // Rolldown (Vite 8) agrupa chunks via output.codeSplitting.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: VENDOR_GROUPS,
        },
      },
    },
    // O chunk do three é grande por natureza e fica isolado/cacheado.
    chunkSizeWarningLimit: 800,
  },
});
