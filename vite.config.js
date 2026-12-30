import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    define: {
      SUPABASE_URL: JSON.stringify(env.SUPABASE_URL || env.VITE_SUPABASE_URL || ''),
      SUPABASE_PUBLISHABLE_KEY: JSON.stringify(
        env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || ''
      ),
    },
    server: {
      host: '0.0.0.0',
    },
  }
})
