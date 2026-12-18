import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Kūrimo metu užklausos į /api persiunčiamos į Medisera API (http://localhost:3000).
// Taip naršyklei sąsaja ir API atrodo kaip vienas adresas, todėl refresh slapukas veikia be CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
