import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Quand React demande une URL qui commence par /icecast, 
      // Vite l'envoie vers http://localhost:8000
      '/icecast': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/icecast/, '')
      }
    }
  }
})