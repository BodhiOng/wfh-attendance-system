import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Polling keeps file-change detection reliable on Windows filesystems.
    watch: {
      usePolling: true,
      interval: 100,
    },
    hmr: true,
  },
})
