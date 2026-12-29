import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    SUPABASE_URL: JSON.stringify(process.env.SUPABASE_URL || ''),
    SUPABASE_PUBLISHABLE_KEY: JSON.stringify(process.env.SUPABASE_PUBLISHABLE_KEY || '')
  },
  server: {
    host: '0.0.0.0'
  }
})
