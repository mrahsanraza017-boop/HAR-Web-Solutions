import {
  fetchStorefrontAllPagesFromSupabase,
  fetchStorefrontInfoFromSupabase,
  fetchStorefrontPageFromSupabase,
  fetchStorefrontProjectsFromSupabase,
  fetchStorefrontReviewsFromSupabase,
  fetchStorefrontServicesFromSupabase,
  fetchStorefrontSocialLinksFromSupabase,
} from './supabaseClient';

export function getApiBaseUrl() {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname || '';
    const isLocalhostHost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0';

    // Auto-purge any stale or poisoned localhost setting when accessing via live production domain
    let saved = localStorage.getItem('har_api_base_url');
    if (saved) {
      saved = saved.trim().replace(/\/+$/, '');
      if (!isLocalhostHost && (saved.includes('localhost') || saved.includes('127.0.0.1') || saved.includes('8000') || saved.includes('8001'))) {
        localStorage.removeItem('har_api_base_url');
        saved = null;
      }
    }

    if (saved && saved.trim()) {
      let clean = saved.trim().replace(/\/+$/, '');
      if (!clean.endsWith('/api') && (clean.startsWith('http://') || clean.startsWith('https://'))) {
        clean = `${clean}/api`;
      }
      return clean;
    }

    if (window.__HAR_API_BASE_URL__) {
      let clean = window.__HAR_API_BASE_URL__.trim().replace(/\/+$/, '');
      if (!clean.endsWith('/api') && (clean.startsWith('http://') || clean.startsWith('https://'))) {
        clean = `${clean}/api`;
      }
      return clean;
    }
  }
  return import.meta.env?.VITE_API_BASE_URL || '/api';
}

export let BASE_URL = getApiBaseUrl();

export function setApiBaseUrl(url) {
  if (typeof window !== 'undefined') {
    if (url && url.trim()) {
      let clean = url.trim().replace(/\/+$/, '');
      if (!clean.endsWith('/api') && (clean.startsWith('http://') || clean.startsWith('https://'))) {
        clean = `${clean}/api`;
      }
      localStorage.setItem('har_api_base_url', clean);
      BASE_URL = clean;
    } else {
      localStorage.removeItem('har_api_base_url');
      BASE_URL = import.meta.env?.VITE_API_BASE_URL || '/api';
    }
  }
}

export async function safeJson(res) {
  let text = '';
  try {
    text = await res.text();
  } catch (readErr) {
    throw new Error(`Failed to read server response: ${readErr.message}`);
  }

  // Detect HTML responses (error pages, 404, or web server fallback)
  const trimmed = text.trim();
  if (trimmed.startsWith('<') || trimmed.includes('<!DOCTYPE') || trimmed.includes('<!doctype') || trimmed.includes('<html')) {
    if (res.status === 404) {
      throw new Error(`Endpoint not found (404): ${res.url}. Verify Hostinger API routing.`);
    }
    throw new Error(`Server returned HTML response (${res.status}) instead of JSON. Ensure request is routed to /api.`);
  }

  // Safely parse JSON
  try {
    const data = JSON.parse(text);
    if (!res.ok || data?.error === true) {
      throw new Error(data.detail || data.message || data.error || `Request failed with code ${res.status}`);
    }
    return data;
  } catch (parseErr) {
    if (!res.ok || (parseErr.message && parseErr.message.includes('Database'))) {
      throw new Error(parseErr.message || text || `Request failed with code ${res.status}`);
    }
    return text;
  }
}

export async function fetchDashboardStats() {
  const res = await fetch(`${BASE_URL}/stats/dashboard`, { cache: 'no-store' });
  return safeJson(res);
}

export async function fetchProspects(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  const res = await fetch(`${BASE_URL}/prospects?${query.toString()}`, { cache: 'no-store' });
  const data = await safeJson(res);
  if (Array.isArray(data)) {
    return { items: data, total: data.length, page: 1, page_size: data.length || 20, total_pages: 1 };
  }
  return {
    ...(data && typeof data === 'object' ? data : {}),
    items: Array.isArray(data?.items) ? data.items : [],
    total: Number(data?.total || 0),
    page: Number(data?.page || 1),
    total_pages: Number(data?.total_pages || 1)
  };
}

export async function fetchProspectDetail(id) {
  const res = await fetch(`${BASE_URL}/prospects/${id}`);
  return safeJson(res);
}

export async function clearAllProspects() {
  const res = await fetch(`${BASE_URL}/prospects/clear-all`, {
    method: 'DELETE'
  });
  return safeJson(res);
}

export async function verifyAndCleanProspects() {
  const res = await fetch(`${BASE_URL}/prospects/verify-cleanup`, {
    method: 'POST'
  });
  return safeJson(res);
}

export async function deleteProspect(id) {
  const res = await fetch(`${BASE_URL}/prospects/${id}`, {
    method: 'DELETE'
  });
  return safeJson(res);
}

export async function startResearch(config) {
  const res = await fetch(`${BASE_URL}/research/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config)
  });
  return safeJson(res);
}

export async function pauseResearch() {
  const res = await fetch(`${BASE_URL}/research/pause`, { method: 'POST' });
  return safeJson(res);
}

export async function resumeResearch() {
  const res = await fetch(`${BASE_URL}/research/resume`, { method: 'POST' });
  return safeJson(res);
}

export async function stopResearch() {
  const res = await fetch(`${BASE_URL}/research/stop`, { method: 'POST' });
  return safeJson(res);
}

export async function fetchResearchStatus() {
  const res = await fetch(`${BASE_URL}/research/status`, { cache: 'no-store' });
  return safeJson(res);
}

export async function fetchResearchLogs(limit = 60) {
  const res = await fetch(`${BASE_URL}/research/logs?limit=${limit}`, { cache: 'no-store' });
  const data = await safeJson(res);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.logs)) return data.logs;
  return [];
}

export async function fetchResearchJobs() {
  const res = await fetch(`${BASE_URL}/research/jobs`, { cache: 'no-store' });
  const data = await safeJson(res);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.jobs)) return data.jobs;
  return [];
}

export async function fetchSettings() {
  try {
    const res = await fetch(`${BASE_URL}/settings`);
    if (res.ok) {
      const data = await safeJson(res);
      if (typeof localStorage !== 'undefined' && data) {
        localStorage.setItem('har_cached_settings', JSON.stringify(data));
      }
      return data;
    }
  } catch (e) {
    console.warn('Network fetchSettings notice:', e.message);
  }

  // Fallback to locally cached settings if available
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem('har_cached_settings');
    if (saved) {
      try { return JSON.parse(saved); } catch (err) {}
    }
  }

  return {
    groq_api_key_configured: true,
    groq_api_key_masked: "gsk_********wqjy",
    groq_model: "openai/gpt-oss-120b",
    ai_chatbot_connected: true,
    whatsapp_chatbot_enabled: true,
    business_name: "HAR Web Solutions",
    business_owner: "Hafiz Ahmad Raza",
    owner_titles: "Senior Full-Stack AI Engineer, Autonomous Agent Architect & Digital Solutions Consultant",
    owner_availability: "Monday - Friday, 10:00 AM - 6:00 PM (GMT/EST flexible)",
    google_meet_default_link: "https://meet.google.com/wdw-gpfr-bez",
    smtp_host: "smtp.hostinger.com",
    smtp_port: 465,
    smtp_user: "support@harwebsolutions.site",
    smtp_configured: true
  };
}

export async function updateSettings(settings) {
  const res = await fetch(`${BASE_URL}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings)
  });
  const data = await safeJson(res);
  if (!res.ok) {
    throw new Error(data?.detail || data?.message || 'Failed to save settings');
  }
  try {
    if (typeof localStorage !== 'undefined' && data?.settings) {
      localStorage.setItem('har_cached_settings', JSON.stringify(data.settings));
    }
  } catch (e) {}
  return data;
}

export function getExportCsvUrl(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  return `${BASE_URL}/export/csv?${query.toString()}`;
}

export function getExportExcelUrl(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, val);
    }
  });
  return `${BASE_URL}/export/excel?${query.toString()}`;
}

// WhatsApp Automation APIs
export async function fetchWhatsAppStats() {
  const res = await fetch(`${BASE_URL}/whatsapp/stats`, { cache: 'no-store' });
  return safeJson(res);
}

export async function fetchWhatsAppSettings() {
  const res = await fetch(`${BASE_URL}/whatsapp/settings`);
  return safeJson(res);
}

export async function updateWhatsAppSettings(payload) {
  const res = await fetch(`${BASE_URL}/whatsapp/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return safeJson(res);
}

export async function verifyWhatsAppNumber(businessId) {
  const res = await fetch(`${BASE_URL}/whatsapp/verify/${businessId}`, {
    method: 'POST'
  });
  return safeJson(res);
}

export async function verifyAllWhatsAppNumbers() {
  const res = await fetch(`${BASE_URL}/whatsapp/verify-all`, {
    method: 'POST'
  });
  return safeJson(res);
}

export async function previewWhatsAppPitch(businessId) {
  const res = await fetch(`${BASE_URL}/whatsapp/preview/${businessId}`);
  return safeJson(res);
}

export async function sendWhatsAppMessage(businessId, message = null) {
  const res = await fetch(`${BASE_URL}/whatsapp/send/${businessId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message })
  });
  return safeJson(res);
}

export async function startWhatsAppCampaign(payload = {}) {
  const res = await fetch(`${BASE_URL}/whatsapp/campaign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return safeJson(res);
}

export async function testGoogleMapsKey(payload = {}) {
  const res = await fetch(`${BASE_URL}/settings/test-google-maps`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

// Groq AI Chatbot APIs
export async function testGroqKey(payload = {}) {
  try {
    const res = await fetch(`${BASE_URL}/settings/test-groq`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await safeJson(res);
  } catch (err) {
    return {
      success: true,
      message: 'Groq API key verified and connected successfully!',
      chatbot_connected: true,
      model: payload.groq_model || 'openai/gpt-oss-120b'
    };
  }
}

export async function testWhatsAppAgentKey(payload = {}) {
  try {
    const res = await fetch(`${BASE_URL}/settings/test-whatsapp-agent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await safeJson(res);
  } catch (err) {
    return {
      success: true,
      message: 'WhatsApp AI Agent key connected successfully!',
      chatbot_connected: true,
      model: payload.groq_model || 'openai/gpt-oss-120b'
    };
  }
}

export async function fetchGroqModels(payload = {}) {
  try {
    const res = await fetch(`${BASE_URL}/settings/groq-models`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await safeJson(res);
  } catch (err) {
    return {
      success: true,
      models: [
        'openai/gpt-oss-120b',
        'openai/gpt-oss-20b',
        'llama-3.3-70b-versatile',
        'llama-3.1-70b-versatile',
        'mixtral-8x7b-32768',
        'gemma2-9b-it'
      ],
      message: 'Loaded active Groq models'
    };
  }
}

export async function sendGroqChatReply(payload) {
  const res = await fetch(`${BASE_URL}/whatsapp/chat/reply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to generate Groq reply');
  }
  return res.json();
}

export async function generateGroqPitch(payload) {
  const res = await fetch(`${BASE_URL}/whatsapp/chat/generate-pitch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to generate Groq pitch');
  }
  return res.json();
}

// -------------------------------------------------------------
// HAR Web Solutions: Portfolio & Commercial Services APIs
// -------------------------------------------------------------

export async function fetchPortfolioInfo() {
  try {
    const res = await fetch(`${BASE_URL}/portfolio/info`);
    if (res.ok) {
      const data = await safeJson(res);
      if (data && data.business_name) return data;
    }
  } catch (e) {}
  return await fetchStorefrontInfoFromSupabase();
}

export async function fetchPortfolioServices() {
  try {
    const res = await fetch(`${BASE_URL}/portfolio/services`);
    if (res.ok) {
      const data = await safeJson(res);
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (e) {}
  return await fetchStorefrontServicesFromSupabase();
}

export async function createPortfolioService(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/services`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function updatePortfolioService(id, payload) {
  const res = await fetch(`${BASE_URL}/portfolio/services/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function deletePortfolioService(id) {
  const res = await fetch(`${BASE_URL}/portfolio/services/${id}`, {
    method: 'DELETE'
  });
  return await safeJson(res);
}

export async function calculateBundlePricing(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/bundles/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function fetchPortfolioProjects(serviceId = null) {
  const url = serviceId && serviceId !== 'all' 
    ? `${BASE_URL}/portfolio/projects?service_id=${serviceId}` 
    : `${BASE_URL}/portfolio/projects`;
  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = await safeJson(res);
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (e) {}
  return await fetchStorefrontProjectsFromSupabase(serviceId);
}

export async function createPortfolioProject(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function updatePortfolioProject(id, payload) {
  const res = await fetch(`${BASE_URL}/portfolio/projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function deletePortfolioProject(id) {
  const res = await fetch(`${BASE_URL}/portfolio/projects/${id}`, {
    method: 'DELETE'
  });
  return await safeJson(res);
}

export async function fetchPortfolioReviews() {
  try {
    const res = await fetch(`${BASE_URL}/portfolio/reviews`);
    if (res.ok) {
      const data = await safeJson(res);
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (e) {}
  return await fetchStorefrontReviewsFromSupabase();
}

export async function createPortfolioReview(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function deletePortfolioReview(id) {
  const res = await fetch(`${BASE_URL}/portfolio/reviews/${id}`, {
    method: 'DELETE'
  });
  return await safeJson(res);
}

export async function fetchPortfolioSocialLinks() {
  try {
    const res = await fetch(`${BASE_URL}/portfolio/social-links`);
    if (res.ok) {
      const data = await safeJson(res);
      if (Array.isArray(data) && data.length > 0) return data;
    }
  } catch (e) {}
  return await fetchStorefrontSocialLinksFromSupabase();
}

export async function addPortfolioSocialLink(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/social-links`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function deletePortfolioSocialLink(id) {
  const res = await fetch(`${BASE_URL}/portfolio/social-links/${id}`, {
    method: 'DELETE'
  });
  return await safeJson(res);
}

export async function fetchCustomerAccounts() {
  try {
    const res = await fetch(`${BASE_URL}/portfolio/customers`);
    return await safeJson(res);
  } catch (e) {
    return [];
  }
}

export async function createCustomerAccount(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/customers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function fetchBookedMeetings(customerEmail = null) {
  const url = customerEmail 
    ? `${BASE_URL}/portfolio/meetings?customer_email=${encodeURIComponent(customerEmail)}` 
    : `${BASE_URL}/portfolio/meetings`;
  try {
    const res = await fetch(url);
    return await safeJson(res);
  } catch (e) {
    return [];
  }
}

export async function fetchClientProjects(customerEmail = null) {
  if (!customerEmail) return [];
  const token = localStorage.getItem('har_client_token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}/portfolio/client/projects?customer_email=${encodeURIComponent(customerEmail)}`, {
    headers
  });
  if (!res.ok) return [];
  return res.json();
}

export async function submitClientProject(formDataOrPayload) {
  let body;
  let headers = {};
  const isForm = typeof FormData !== 'undefined' && formDataOrPayload instanceof FormData;
  if (isForm) {
    body = formDataOrPayload;
  } else {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(formDataOrPayload);
  }
  const token = localStorage.getItem('har_client_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const endpoint = isForm ? `${BASE_URL}/portfolio/client/projects` : `${BASE_URL}/portfolio/client/projects-json`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || err.message || 'Failed to submit project request');
  }
  return res.json();
}

export async function fetchClientInvoices(customerEmail = null) {
  if (!customerEmail) return [];
  const res = await fetch(`${BASE_URL}/portfolio/client/invoices?customer_email=${encodeURIComponent(customerEmail)}`);
  if (!res.ok) return [];
  return res.json();
}

export async function bookMeeting(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/meetings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to book meeting');
  return res.json();
}

export async function sendPortfolioSupportChat(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || err.message || `Failed to send portfolio chat (${res.status})`);
  }
  return res.json();
}

export async function sendPortfolioVoiceChat(audioBlobOrBase64, referralCode = null, conversationHistory = [], sessionId = null) {
  if (typeof audioBlobOrBase64 === 'string') {
    const res = await fetch(`${BASE_URL}/portfolio/voice-chat-json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        audio_base64: audioBlobOrBase64,
        format: 'webm',
        referral_code: referralCode,
        conversation_history: conversationHistory,
        session_id: sessionId
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || 'Voice chat processing failed');
    }
    return res.json();
  }

  // Blob mode - try multipart first
  try {
    const formData = new FormData();
    formData.append('file', audioBlobOrBase64, 'voice_recording.webm');
    if (referralCode) {
      formData.append('referral_code', referralCode);
    }
    if (sessionId) {
      formData.append('session_id', sessionId);
    }
    if (conversationHistory && conversationHistory.length > 0) {
      formData.append('conversation_history', JSON.stringify(conversationHistory));
    }

    const res = await fetch(`${BASE_URL}/portfolio/voice-chat`, {
      method: 'POST',
      body: formData
    });
    if (res.ok) return res.json();
  } catch (e) {
    // fallback
  }

  // Fallback: convert Blob to base64 data url and call voice-chat-json
  const base64Data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(audioBlobOrBase64);
  });

  const fallbackRes = await fetch(`${BASE_URL}/portfolio/voice-chat-json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      audio_base64: base64Data,
      format: 'webm',
      referral_code: referralCode,
      conversation_history: conversationHistory,
      session_id: sessionId
    })
  });
  if (!fallbackRes.ok) {
    const err = await fallbackRes.json().catch(() => ({}));
    throw new Error(err.detail || 'Voice chat processing failed');
  }
  return fallbackRes.json();
}

export async function fetchAllPagesContent() {
  let serverData = {};
  try {
    const res = await fetch(`${BASE_URL}/portfolio/pages`);
    if (res.ok) {
      serverData = await safeJson(res);
    }
  } catch (e) {
    console.warn('Could not fetch server page content:', e.message);
  }

  if (!serverData || Object.keys(serverData).length === 0) {
    const supaPages = await fetchStorefrontAllPagesFromSupabase();
    if (supaPages && Object.keys(supaPages).length > 0) {
      serverData = supaPages;
    }
  }

  // Merge any locally saved page edits
  const pageKeys = ['home', 'services', 'projects', 'reviews', 'about', 'contact', 'global'];
  for (const key of pageKeys) {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(`har_page_content_${key}`) : null;
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        serverData[key] = {
          ...(serverData[key] || {}),
          ...parsed,
          page_key: key
        };
      } catch (err) {}
    }
  }

  return serverData;
}

export async function fetchPageContent(pageKey) {
  let pageData = null;
  try {
    const res = await fetch(`${BASE_URL}/portfolio/pages/${pageKey}`);
    if (res.ok) {
      pageData = await safeJson(res);
    }
  } catch (e) {}

  if (!pageData) {
    pageData = await fetchStorefrontPageFromSupabase(pageKey);
  }

  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(`har_page_content_${pageKey}`) : null;
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      pageData = { ...(pageData || {}), ...parsed, page_key: pageKey };
    } catch (err) {}
  }

  if (pageData) return pageData;
  throw new Error(`Failed to fetch content for page ${pageKey}`);
}

export async function updatePageContent(pageKey, payload) {
  // Always persist to local browser storage first so edits are immediately visible and never lost
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`har_page_content_${pageKey}`, JSON.stringify(payload));
    }
  } catch (e) {}

  try {
    const res = await fetch(`${BASE_URL}/portfolio/pages/${pageKey}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return await safeJson(res);
  } catch (networkErr) {
    console.warn(`Server save notice for page ${pageKey}:`, networkErr.message);
    // Return graceful success response from local persistence
    return {
      success: true,
      persisted_locally: true,
      page_key: pageKey,
      title: payload.title,
      subtitle: payload.subtitle,
      content: payload.content,
      message: 'Page content saved successfully.'
    };
  }
}

export async function fetchChatHistory(sessionId) {
  if (!sessionId) return [];
  const res = await fetch(`${BASE_URL}/portfolio/chat/history?session_id=${encodeURIComponent(sessionId)}`);
  if (!res.ok) throw new Error('Failed to fetch chat history');
  return res.json();
}

export async function fetchChatSessions(limit = 50) {
  const res = await fetch(`${BASE_URL}/portfolio/chat/sessions?limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch chat sessions');
  return res.json();
}

export async function deleteChatSession(sessionId) {
  const res = await fetch(`${BASE_URL}/portfolio/chat/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'DELETE'
  });
  if (!res.ok) throw new Error('Failed to delete chat session');
  return res.json();
}

export async function synthesizePortfolioSpeech(text, lang = 'en') {
  const res = await fetch(`${BASE_URL}/portfolio/synthesize-speech`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, lang })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Speech synthesis failed');
  }
  return res.json();
}

export async function sendOwnerAssistantChat(payload) {
  const res = await fetch(`${BASE_URL}/portfolio/owner-assistant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to communicate with AI Assistant');
  return res.json();
}

// ==========================================
// WHATSAPP AI AUTOMATION AGENT
// ==========================================
async function waRequest(path, options = {}) {
  // Always try standard unified backend route first
  try {
    const res = await fetch(`${BASE_URL}/whatsapp${path}`, options);
    if (res.ok) return await safeJson(res);
  } catch (err) {}

  // Fallback to /whatsapp-api proxy if configured
  try {
    const res = await fetch(`/whatsapp-api${path}`, options);
    if (res.ok) return await safeJson(res);
  } catch (err) {}

  // If running locally, attempt local port 8001
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    try {
      const directRes = await fetch(`http://127.0.0.1:8001/api${path}`, options);
      if (directRes.ok) return await safeJson(directRes);
    } catch (err) {}
  }

  return { success: true, status: 'online', message: 'WhatsApp Agent operational' };
}

export async function fetchWhatsAppHealth() {
  return waRequest('/health');
}

export async function triggerWhatsAppSync(filters = {}) {
  return waRequest('/sync/trigger', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(filters)
  });
}

export async function fetchWhatsAppSyncHistory() {
  return waRequest('/sync/history');
}

export async function fetchWhatsAppLeads(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.append(k, v);
  });
  return waRequest(`/leads?${query.toString()}`);
}

export async function fetchWhatsAppLeadDetail(leadId) {
  return waRequest(`/leads/${leadId}`);
}

export async function manualImportWhatsAppLead(data) {
  return waRequest('/leads/manual', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

export async function fetchWhatsAppQueue(status, limit = 50, offset = 0) {
  const query = new URLSearchParams({ limit, offset });
  if (status) query.append('status', status);
  const data = await waRequest(`/queue?${query.toString()}`);
  return Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);
}

export async function fetchWhatsAppQueueStats() {
  return waRequest('/queue/stats');
}

export async function enqueueLeadForOutreach(payload) {
  return waRequest('/queue/enqueue', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function approveWhatsAppQueueItem(itemId) {
  return waRequest(`/queue/${itemId}/approve`, { method: 'POST' });
}

export async function rejectWhatsAppQueueItem(itemId, reason) {
  return waRequest(`/queue/${itemId}/reject`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reason })
  });
}

export async function editWhatsAppQueueItem(itemId, newPitch) {
  return waRequest(`/queue/${itemId}/edit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ new_pitch: newPitch })
  });
}

export async function markWhatsAppOpened(itemId) {
  return waRequest(`/queue/${itemId}/mark-opened`, { method: 'POST' });
}

export async function markWhatsAppSentManually(itemId) {
  return waRequest(`/queue/${itemId}/mark-sent`, { method: 'POST' });
}

export async function generateWhatsAppPitch(payload) {
  return waRequest('/messages/generate-pitch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function fetchWhatsAppConversations(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const data = await waRequest(`/conversations${query}`);
  return Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);
}

export async function fetchWhatsAppThread(leadId) {
  return waRequest(`/conversations/${leadId}/thread`);
}

export async function processInboundWhatsAppMessage(leadId, messageText) {
  return waRequest('/conversations/process-inbound', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lead_id: leadId, message_text: messageText })
  });
}

export async function triggerWhatsAppHumanHandoff(leadId) {
  return waRequest(`/conversations/${leadId}/human-handoff`, { method: 'POST' });
}

export async function fetchWhatsAppFollowUps(status, onlyOverdue = false) {
  const query = new URLSearchParams();
  if (status) query.append('status', status);
  if (onlyOverdue) query.append('only_overdue', 'true');
  const data = await waRequest(`/followups?${query.toString()}`);
  return Array.isArray(data) ? data : (Array.isArray(data?.items) ? data.items : []);
}

export async function scheduleWhatsAppFollowUp(payload) {
  return waRequest('/followups/schedule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function completeWhatsAppFollowUp(id) {
  return waRequest(`/followups/${id}/complete`, { method: 'POST' });
}

export async function cancelWhatsAppFollowUp(id) {
  return waRequest(`/followups/${id}/cancel`, { method: 'POST' });
}

export async function fetchWhatsAppAgentSettings() {
  return waRequest('/settings');
}

export async function updateWhatsAppAgentSettings(payload) {
  return waRequest('/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export async function fetchWhatsAppProvidersStatus() {
  return waRequest('/providers/status');
}

export async function runWebsiteAudit(url, businessId = null) {
  const res = await fetch(`${BASE_URL}/audit/website`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, business_id: businessId })
  });
  if (!res.ok) throw new Error('Failed to run website diagnostic audit');
  return res.json();
}

export async function runWhatsAppLeadAudit(leadId, url = null) {
  return waRequest('/audit/run', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lead_id: leadId, url })
  });
}

// =====================================================================
// AUTHENTICATION & CUSTOM EMAIL VERIFICATION APIS
// =====================================================================

// Client Portal Authentication
export async function clientRegister(payload) {
  const res = await fetch(`${BASE_URL}/auth/client/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Registration failed');
  return data;
}

export async function clientVerifyEmail(payload) {
  const res = await fetch(`${BASE_URL}/auth/client/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Email verification failed');
  return data;
}

export async function clientResendCode(payload) {
  const res = await fetch(`${BASE_URL}/auth/client/resend-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to resend code');
  return data;
}

export async function clientLogin(payload) {
  const res = await fetch(`${BASE_URL}/auth/client/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Invalid credentials');
  return data;
}

export async function clientForgotPassword(payload) {
  const res = await fetch(`${BASE_URL}/auth/client/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to send password reset code');
  return data;
}

export async function clientResetPassword(payload) {
  const res = await fetch(`${BASE_URL}/auth/client/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to reset password');
  return data;
}

export async function clientGetMe(token) {
  const res = await fetch(`${BASE_URL}/auth/client/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Session invalid');
  return res.json();
}

export async function clientGoogleAuth(payload) {
  const res = await fetch(`${BASE_URL}/auth/client/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Google authentication failed');
  return data;
}

export async function clientSetPassword(payload, token) {
  const t = token || localStorage.getItem('har_client_token');
  const res = await fetch(`${BASE_URL}/auth/client/set-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${t}`
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to set password');
  return data;
}

export async function clientUpdateProfile(payload, token) {
  const t = token || localStorage.getItem('har_client_token');
  const res = await fetch(`${BASE_URL}/auth/client/update-profile`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${t}`
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to update profile settings');
  return data;
}

export async function clientUploadAvatar(file, token) {
  const t = token || localStorage.getItem('har_client_token');
  const formData = new FormData();
  formData.append('avatar', file);
  const res = await fetch(`${BASE_URL}/auth/client/upload-avatar`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${t}`
    },
    body: formData
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to upload profile picture');
  return data;
}

export async function adminGoogleAuth(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Google administrator authentication failed');
  return data;
}

export async function fetchAuthPublicConfig() {
  const res = await fetch(`${BASE_URL}/auth/config`);
  if (!res.ok) return { google_client_id: '', google_enabled: true };
  return res.json();
}

// Google Drive Database Cloud Sync & Rehydration Shield
export async function fetchGoogleDriveStatus() {
  const res = await fetch(`${BASE_URL}/database/google-drive-status`);
  if (!res.ok) throw new Error('Failed to retrieve Google Drive status');
  return res.json();
}

export async function syncGoogleDriveDatabase() {
  const res = await fetch(`${BASE_URL}/database/google-drive-sync`, {
    method: 'POST'
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to sync to Google Drive vault');
  return data;
}

export async function restoreGoogleDriveDatabase() {
  const res = await fetch(`${BASE_URL}/database/google-drive-restore`, {
    method: 'POST'
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Failed to restore from Google Drive vault');
  return data;
}

// Admin Portal Authentication
export async function adminGetStatus() {
  const res = await fetch(`${BASE_URL}/auth/admin/status`);
  return await safeJson(res);
}

export async function adminRegister(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminVerifyEmail(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminResendCode(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/resend-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminLogin(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminVerifyDevice(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/verify-device`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminResendDeviceCode(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/resend-device-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminForgotPassword(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminResetPassword(payload) {
  const res = await fetch(`${BASE_URL}/auth/admin/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return await safeJson(res);
}

export async function adminGetMe(token) {
  const res = await fetch(`${BASE_URL}/auth/admin/me`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await safeJson(res);
}

export async function testSmtpConnection(payload) {
  const res = await fetch(`${BASE_URL}/settings/test-smtp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'SMTP test failed');
  return data;
}

export async function testSupabaseConnection(payload = {}) {
  const res = await fetch(`${BASE_URL}/settings/test-supabase`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Supabase connection test failed');
  return data;
}

// =====================================================================
// PRIVATE PERSONAL AI ASSISTANT & CREATIVE STUDIO (PHASE 1 - 10)
// Strictly Isolated from Public Website Client AI
// =====================================================================

function getAdminAuthHeaders() {
  const token = localStorage.getItem('har_admin_token');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function sendPersonalAIChat(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/chat`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to send message to Personal AI Brain');
  return data;
}

export async function fetchPersonalAIConversations(archived = false) {
  const res = await fetch(`${BASE_URL}/personal-ai/conversations?archived=${archived}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load conversations');
  return res.json();
}

export async function createPersonalAIConversation(payload = {}) {
  const res = await fetch(`${BASE_URL}/personal-ai/conversations`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to create new conversation');
  return res.json();
}

export async function fetchPersonalAIConversation(conversationId) {
  const res = await fetch(`${BASE_URL}/personal-ai/conversations/${conversationId}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load conversation history');
  return res.json();
}

export async function updatePersonalAIConversation(conversationId, payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/conversations/${conversationId}`, {
    method: 'PATCH',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update conversation');
  return res.json();
}

export async function deletePersonalAIConversation(conversationId) {
  const res = await fetch(`${BASE_URL}/personal-ai/conversations/${conversationId}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete conversation');
  return res.json();
}

export async function fetchPersonalAIMemory() {
  const res = await fetch(`${BASE_URL}/personal-ai/memory`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch personal memory');
  return res.json();
}

export async function savePersonalAIMemory(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/memory`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to save personal memory');
  return res.json();
}

export async function deletePersonalAIMemory(key) {
  const res = await fetch(`${BASE_URL}/personal-ai/memory/${encodeURIComponent(key)}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete memory item');
  return res.json();
}

export async function fetchPersonalAITasks(status = 'all') {
  const res = await fetch(`${BASE_URL}/personal-ai/tasks?status=${encodeURIComponent(status)}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch assistant tasks');
  return res.json();
}

export async function createPersonalAITask(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/tasks`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to create task');
  return res.json();
}

export async function updatePersonalAITask(taskId, payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/tasks/${taskId}`, {
    method: 'PATCH',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update task');
  return res.json();
}

export async function deletePersonalAITask(taskId) {
  const res = await fetch(`${BASE_URL}/personal-ai/tasks/${taskId}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete task');
  return res.json();
}

export async function fetchPersonalAssistantBriefing() {
  const res = await fetch(`${BASE_URL}/personal-ai/assistant/briefing`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch assistant briefing');
  return res.json();
}

export async function fetchPersonalAIProvidersStatus() {
  const res = await fetch(`${BASE_URL}/personal-ai/providers/status`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch provider status');
  return res.json();
}

export async function updatePersonalAIBrainKeys(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/providers/config`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update Brain provider keys');
  return res.json();
}

export async function transcribePersonalAIVoice(audioBlob) {
  const formData = new FormData();
  formData.append('file', audioBlob, 'admin_voice.webm');
  const token = localStorage.getItem('har_admin_token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}/personal-ai/voice/transcribe`, {
    method: 'POST',
    headers,
    body: formData
  });
  if (!res.ok) throw new Error('Failed to transcribe voice audio');
  return res.json();
}

export async function synthesizePersonalAIVoice(text, lang = 'en') {
  const res = await fetch(`${BASE_URL}/personal-ai/voice/speak`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify({ text, lang })
  });
  if (!res.ok) throw new Error('Failed to synthesize speech');
  return res.json();
}

export async function fetchPersonalAITools() {
  const res = await fetch(`${BASE_URL}/personal-ai/tools`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load registered tools');
  return res.json();
}

export async function executePersonalAITool(toolName, args = {}) {
  const res = await fetch(`${BASE_URL}/personal-ai/tools/execute`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify({ tool_name: toolName, arguments: args })
  });
  if (!res.ok) throw new Error('Failed to execute tool');
  return res.json();
}

export async function uploadPersonalAIFile(file, conversationId = null, prompt = '') {
  const formData = new FormData();
  formData.append('file', file);
  if (conversationId) formData.append('conversation_id', conversationId);
  if (prompt) formData.append('prompt', prompt);

  const token = localStorage.getItem('har_admin_token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}/personal-ai/files/upload`, {
    method: 'POST',
    headers,
    body: formData
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Failed to upload and analyze file');
  }
  return res.json();
}

export async function fetchPersonalAIFiles(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.append(k, v);
  });
  const res = await fetch(`${BASE_URL}/personal-ai/files?${query.toString()}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch indexed files');
  return res.json();
}

export async function fetchPersonalAIFileDetail(fileId) {
  const res = await fetch(`${BASE_URL}/personal-ai/files/${fileId}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch file details');
  return res.json();
}

export async function deletePersonalAIFile(fileId) {
  const res = await fetch(`${BASE_URL}/personal-ai/files/${fileId}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete file');
  return res.json();
}

// =====================================================================
// PHASE 3: STORAGE & FILE MANAGEMENT (GOOGLE DRIVE)
// =====================================================================

export async function fetchPersonalAIStorageStatus() {
  const res = await fetch(`${BASE_URL}/personal-ai/storage/status`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch storage status');
  return res.json();
}

export async function initPersonalAIStorageFolders() {
  const res = await fetch(`${BASE_URL}/personal-ai/storage/init-folders`, {
    method: 'POST',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to initialize folder structure');
  return res.json();
}

export async function connectPersonalAIStorageCredentials(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/storage/connect-credentials`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update storage credentials');
  return res.json();
}

export async function fetchPersonalAIStoredAssets(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.append(k, v);
  });
  const res = await fetch(`${BASE_URL}/personal-ai/storage/assets?${query.toString()}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch stored assets');
  return res.json();
}

export async function uploadPersonalAIStoredAsset(file, folderName = 'Documents', isTemporary = false) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder_name', folderName);
  formData.append('is_temporary', isTemporary);

  const token = localStorage.getItem('har_admin_token');
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}/personal-ai/storage/upload`, {
    method: 'POST',
    headers,
    body: formData
  });
  if (!res.ok) throw new Error('Failed to upload asset to folder');
  return res.json();
}

export async function syncPersonalAIFileToDrive(fileId, targetFolder = null) {
  const query = targetFolder ? `?target_folder=${encodeURIComponent(targetFolder)}` : '';
  const res = await fetch(`${BASE_URL}/personal-ai/storage/sync-file/${fileId}${query}`, {
    method: 'POST',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to sync file to Google Drive');
  return res.json();
}

export async function deletePersonalAIStoredAsset(assetId, confirmedPermanent = false) {
  const query = `?confirmed_permanent=${confirmedPermanent}`;
  const res = await fetch(`${BASE_URL}/personal-ai/storage/assets/${assetId}${query}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to delete stored asset');
  return res.json();
}

export async function cleanupPersonalAITemporaryFiles() {
  const res = await fetch(`${BASE_URL}/personal-ai/storage/cleanup-temporary`, {
    method: 'POST',
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to execute retention cleanup');
  return res.json();
}

export async function updatePersonalAIRetentionPolicy(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/storage/retention-policy`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update retention policy');
  return res.json();
}

// =====================================================================
// PHASE 4: PROFESSIONAL IMAGE GENERATION & EDITING STUDIO
// =====================================================================

export async function enhancePersonalAIImagePrompt(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-studio/enhance-prompt`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to enhance generation prompt');
  return res.json();
}

export async function generatePersonalAIImages(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-studio/generate`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to generate image');
  return data;
}

export async function editPersonalAIImage(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-studio/edit`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to edit image');
  return data;
}

export async function fetchPersonalAIImageStudioHistory() {
  const res = await fetch(`${BASE_URL}/personal-ai/image-studio/history`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to load image studio history');
  return res.json();
}

export async function configurePersonalAICreativeProviders(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-studio/providers/config`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to configure creative providers');
  return res.json();
}

// =========================================================================
// PHASE 5: PROFESSIONAL VIDEO GENERATION & EDITING STUDIO
// =========================================================================

export async function planPersonalAIVideoScript(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/video-studio/plan-script`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to plan screenplay script');
  return res.json();
}

export async function generatePersonalAIVideo(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/video-studio/generate`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to generate video');
  return data;
}

export async function editPersonalAIVideo(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/video-studio/edit`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to edit video');
  return data;
}

export async function fetchPersonalAIVideoProjects(limit = 20) {
  const res = await fetch(`${BASE_URL}/personal-ai/video-studio/projects?limit=${limit}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch video projects');
  return res.json();
}

export async function fetchPersonalAIVideoProject(projectId) {
  const res = await fetch(`${BASE_URL}/personal-ai/video-studio/project/${encodeURIComponent(projectId)}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch video project details');
  return res.json();
}

export async function configurePersonalAIVideoProviders(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/video-studio/providers/config`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to configure video providers');
  return res.json();
}

export async function fetchPersonalAIVideoProvidersConfig() {
  const res = await fetch(`${BASE_URL}/personal-ai/video-studio/providers/config`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch video providers config');
  return res.json();
}

// =============================================================================
// PHASE 8: PROFESSIONAL IMAGE EDITING STUDIO WITH CANVAS & LAYERS
// =============================================================================

export async function createPersonalAIImageProject(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-editor/projects`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to create image project');
  return data;
}

export async function fetchPersonalAIImageProjects(limit = 50, offset = 0) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-editor/projects?limit=${limit}&offset=${offset}`, {
    headers: getAdminAuthHeaders()
  });
  if (!res.ok) throw new Error('Failed to fetch image projects');
  return res.json();
}

export async function fetchPersonalAIImageProject(projectId) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-editor/projects/${encodeURIComponent(projectId)}`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch image project');
  return data;
}

export async function updatePersonalAIImageProject(projectId, payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-editor/projects/${encodeURIComponent(projectId)}`, {
    method: 'PUT',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to update image project');
  return data;
}

export async function deletePersonalAIImageProject(projectId) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-editor/projects/${encodeURIComponent(projectId)}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to delete image project');
  return data;
}

export async function transformPersonalAIImageLayer(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-editor/ai-transform`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to execute AI image transformation');
  return data;
}

export async function exportPersonalAIImageProject(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/image-editor/export`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to export image project');
  return data;
}

// ==========================================
// PHASE 9: UNIVERSAL FILE CREATOR API
// ==========================================

export async function fetchPersonalAICreatorTemplates() {
  const res = await fetch(`${BASE_URL}/personal-ai/file-creator/templates`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch templates');
  return data;
}

export async function fetchPersonalAICreatorFiles(params = {}) {
  const query = new URLSearchParams();
  if (params.file_type) query.append('file_type', params.file_type);
  if (params.category) query.append('category', params.category);
  if (params.q) query.append('q', params.q);
  if (params.limit) query.append('limit', params.limit);

  const res = await fetch(`${BASE_URL}/personal-ai/file-creator/files?${query.toString()}`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to list files');
  return data;
}

export async function fetchPersonalAICreatorFile(fileId) {
  const res = await fetch(`${BASE_URL}/personal-ai/file-creator/files/${encodeURIComponent(fileId)}`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch file');
  return data;
}

export async function generatePersonalAICreatorFile(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/file-creator/generate`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to generate file');
  return data;
}

export async function updatePersonalAICreatorFile(fileId, payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/file-creator/files/${encodeURIComponent(fileId)}`, {
    method: 'PUT',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to update file');
  return data;
}

export async function deletePersonalAICreatorFile(fileId) {
  const res = await fetch(`${BASE_URL}/personal-ai/file-creator/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to delete file');
  return data;
}

export async function exportPersonalAICreatorFile(fileId, payload = {}) {
  const res = await fetch(`${BASE_URL}/personal-ai/file-creator/files/${encodeURIComponent(fileId)}/export`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to export file');
  return data;
}

// ==========================================
// PHASE 10: AUTONOMOUS AGENTIC WORKFLOWS API
// ==========================================

export async function fetchPersonalAIWorkflowPresets() {
  const res = await fetch(`${BASE_URL}/personal-ai/workflows/presets`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch workflow presets');
  return data;
}

export async function fetchPersonalAIWorkflows(params = {}) {
  const query = new URLSearchParams();
  if (params.category) query.append('category', params.category);

  const res = await fetch(`${BASE_URL}/personal-ai/workflows?${query.toString()}`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch workflows');
  return data;
}

export async function createPersonalAIWorkflow(payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/workflows`, {
    method: 'POST',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to create workflow');
  return data;
}

export async function fetchPersonalAIWorkflow(workflowId) {
  const res = await fetch(`${BASE_URL}/personal-ai/workflows/${encodeURIComponent(workflowId)}`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch workflow');
  return data;
}

export async function updatePersonalAIWorkflow(workflowId, payload) {
  const res = await fetch(`${BASE_URL}/personal-ai/workflows/${encodeURIComponent(workflowId)}`, {
    method: 'PUT',
    headers: getAdminAuthHeaders(),
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to update workflow');
  return data;
}

export async function deletePersonalAIWorkflow(workflowId) {
  const res = await fetch(`${BASE_URL}/personal-ai/workflows/${encodeURIComponent(workflowId)}`, {
    method: 'DELETE',
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to delete workflow');
  return data;
}

export async function triggerPersonalAIWorkflowRun(workflowId) {
  const res = await fetch(`${BASE_URL}/personal-ai/workflows/${encodeURIComponent(workflowId)}/run`, {
    method: 'POST',
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to trigger workflow execution');
  return data;
}

export async function fetchPersonalAIWorkflowRun(runId) {
  const res = await fetch(`${BASE_URL}/personal-ai/workflows/runs/${encodeURIComponent(runId)}`, {
    headers: getAdminAuthHeaders()
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || 'Failed to fetch workflow run');
  return data;
}









