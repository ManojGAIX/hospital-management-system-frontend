import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    rollupOptions: {
      output: {
        // Split large, less-frequently-changed vendor libraries into stable
        // chunks so they can be long-cached by the browser and are only
        // downloaded when a page that uses them is actually visited.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;

          if (id.includes('@fullcalendar') || id.includes('preact')) {
            return 'fullcalendar';
          }
          if (id.includes('jspdf') || id.includes('html2canvas') || id.includes('canvg')) {
            return 'pdf';
          }
          if (id.includes('xlsx')) {
            return 'xlsx';
          }
          if (id.includes('@mui') || id.includes('@emotion')) {
            return 'mui';
          }
          if (id.includes('react') || id.includes('scheduler')) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
})