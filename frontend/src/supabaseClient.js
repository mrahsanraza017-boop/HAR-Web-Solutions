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

function safeParseArray(val) {
  if (Array.isArray(val)) return val;
  if (typeof val !== 'string' || !val.trim()) return [];
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [val];
  } catch {
    return [val];
  }
}

function safeParseObject(val) {
  if (val && typeof val === 'object' && !Array.isArray(val)) return val;
  if (typeof val !== 'string' || !val.trim()) return {};
  try {
    const parsed = JSON.parse(val);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export async function fetchStorefrontServicesFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('service_packages')
    .select('*')
    .eq('is_active', true)
    .order('id', { ascending: true });
  if (error || !Array.isArray(data)) return [];
  return data.map((p) => ({
    ...p,
    features: safeParseArray(p.features),
  }));
}

export async function fetchStorefrontProjectsFromSupabase(serviceId = null) {
  const client = getSupabaseClient();
  if (!client) return [];
  let query = client.from('portfolio_projects').select('*');
  if (serviceId && serviceId !== 'all') {
    query = query.eq('service_id', serviceId);
  }
  const { data, error } = await query
    .order('is_featured', { ascending: false })
    .order('id', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map((p) => ({
    ...p,
    tech_stack: safeParseArray(p.tech_stack),
  }));
}

export async function fetchStorefrontReviewsFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('client_reviews')
    .select('*')
    .order('id', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data;
}

export async function fetchStorefrontSocialLinksFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return [];
  const { data, error } = await client
    .from('social_links')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error || !Array.isArray(data)) return [];
  return data;
}

export async function fetchStorefrontAllPagesFromSupabase() {
  const client = getSupabaseClient();
  if (!client) return {};
  const { data, error } = await client.from('page_contents').select('*');
  if (error || !Array.isArray(data)) return {};
  const out = {};
  for (const p of data) {
    out[p.page_key] = {
      id: p.id,
      page_key: p.page_key,
      title: p.title,
      subtitle: p.subtitle,
      content: safeParseObject(p.content_json),
      updated_at: p.updated_at || null,
    };
  }
  return out;
}

export async function fetchStorefrontPageFromSupabase(pageKey) {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client
    .from('page_contents')
    .select('*')
    .eq('page_key', pageKey)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    page_key: data.page_key,
    title: data.title,
    subtitle: data.subtitle,
    content: safeParseObject(data.content_json),
    updated_at: data.updated_at || null,
  };
}

export async function fetchStorefrontInfoFromSupabase() {
  const [pages, socials] = await Promise.all([
    fetchStorefrontAllPagesFromSupabase(),
    fetchStorefrontSocialLinksFromSupabase(),
  ]);
  const glob = pages?.global?.content || {};
  const about = pages?.about?.content || {};
  const contact = pages?.contact?.content || {};
  return {
    business_name: glob.business_name || 'HAR Web Solutions',
    owner_name: glob.owner_name || about.founder_name || 'Hafiz Ahmad Raza',
    owner_titles: about.founder_titles || 'Senior Full-Stack AI Engineer, Autonomous Agent Architect & Digital Solutions Consultant',
    owner_availability: 'Monday - Friday, 10:00 AM - 6:00 PM (GMT/EST flexible)',
    google_meet_link: contact.google_meet_link || 'https://meet.google.com/wdw-gpfr-bez',
    tagline: glob.tagline || 'Architecting Autonomous AI Agents, Intelligent Voice Systems & High-Converting Web Platforms.',
    years_experience: about.years_experience || '6+ Years',
    projects_completed: about.projects_completed || '120+',
    countries_served: about.countries_served || '15+ Countries',
    client_satisfaction: about.client_satisfaction || '99.4%',
    social_links: socials.map((s) => ({
      id: s.id,
      platform_name: s.platform_name,
      platform_key: s.platform_key,
      url: s.url,
      icon_name: s.icon_name,
    })),
  };
}
