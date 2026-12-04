import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://vwcyffwwyzktjfojjzit.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_s1GRHapYcOIP80DSj1GxHg_TX_OGp7n';

let cachedUrl = (import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
let cachedKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_SUPABASE_PUBLISHABLE_KEY).trim();
let supabaseInstance = null;

/**
 * Returns the active public Supabase configuration (URL and Publishable Key).
 */
export function getSupabaseConfig() {
  return {
    url: cachedUrl,
    publishableKey: cachedKey,
    isConfigured: Boolean(cachedUrl && cachedKey),
  };
}

/**
 * Returns a cached @supabase/supabase-js client configured with the Publishable Key.
 * Note: Only queries tables/buckets permitted by Row Level Security policies.
 */
export function getSupabaseClient() {
  if (!cachedUrl || !cachedKey) return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(cachedUrl, cachedKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return supabaseInstance;
}

/**
 * Optionally refreshes the Supabase client from backend /api/auth/config if runtime config overrides build env.
 */
export async function syncSupabaseConfigFromBackend(apiBaseUrl) {
  try {
    const base = (apiBaseUrl || '/api').replace(/\/+$/, '');
    const res = await fetch(`${base}/auth/config`);
    if (!res.ok) return getSupabaseClient();
    const data = await res.json();
    const nextUrl = (data?.supabase_url || '').trim();
    const nextKey = (data?.supabase_publishable_key || '').trim();
    if (nextUrl && nextKey && (nextUrl !== cachedUrl || nextKey !== cachedKey)) {
      cachedUrl = nextUrl;
      cachedKey = nextKey;
      supabaseInstance = createClient(cachedUrl, cachedKey);
    }
  } catch {
    // Keep build-time / default Supabase config silently
  }
  return getSupabaseClient();
}

export const supabase = getSupabaseClient();
