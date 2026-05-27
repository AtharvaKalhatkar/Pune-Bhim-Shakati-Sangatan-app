import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

// If credentials are placeholder values or empty string, mark as not configured
export const isSupabaseConfigured = 
  supabaseUrl.trim() !== '' && 
  supabaseAnonKey.trim() !== 'YOUR_SUPABASE_ANON_KEY' && 
  supabaseAnonKey.trim() !== '' &&
  supabaseUrl.trim() !== 'YOUR_SUPABASE_URL';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
