import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Tauri expects a fixed port and must not clear the terminal.
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
    watch: {
      // Rust sources are handled by the Tauri CLI, not Vite.
      ignored: ['**/src-tauri/**'],
    },
  },
  envPrefix: ['VITE_', 'TAURI_ENV_'],
})
