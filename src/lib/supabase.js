import { createClient } from '@supabase/supabase-js'

// Vite injects these values at build time. Keep the app booting if config is absent;
// pages can render and errors from Supabase requests can be handled separately.
const supabaseUrl = typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : ''
const supabaseKey = typeof SUPABASE_PUBLISHABLE_KEY !== 'undefined' ? SUPABASE_PUBLISHABLE_KEY : ''

export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey)

// Valid fallback values prevent module initialization from crashing the whole React app.
// Requests against this fallback will fail, but the UI can still render.
export const supabase = createClient(
  supabaseConfigured ? supabaseUrl : 'https://example.supabase.co',
  supabaseConfigured ? supabaseKey : 'missing-config-placeholder-key'
)
