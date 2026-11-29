import { createClient } from '@supabase/supabase-js'

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

/**
 * The client is typed loosely on purpose: this repo ships no generated
 * Database types (they must be produced from your own project with
 * `supabase gen types typescript`). Run that, drop the file in
 * src/lib/database.types.ts, and tighten this to createClient<Database>(...).
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } })
  : null
