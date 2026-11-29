/**
 * Backend switch.
 *
 *   VITE_BACKEND=mock      (default) localStorage-backed, fully functional
 *   VITE_BACKEND=supabase  real Postgres + Auth + RLS (see supabase/migrations)
 *
 * Both implement the same object shape, so no page imports either one directly.
 */
import { mockApi } from '@/lib/store'
import { supabaseApi } from '@/api/supabase'
import { isSupabaseConfigured } from '@/lib/supabase'

const mode = (import.meta.env.VITE_BACKEND || 'mock').toLowerCase()
export const backendMode: 'mock' | 'supabase' =
  mode === 'supabase' && isSupabaseConfigured ? 'supabase' : 'mock'

export const api = backendMode === 'supabase' ? (supabaseApi as unknown as typeof mockApi) : mockApi
export type ApiType = typeof mockApi
