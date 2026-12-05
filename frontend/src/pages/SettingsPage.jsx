import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Key, Shield, Clock, Check, Save, MessageSquare, Bot, Zap, Sparkles, RefreshCw, User, Calendar, Video, Briefcase, Globe, Eye, EyeOff, ExternalLink, Copy, Mail, Send, Database } from 'lucide-react';
import { fetchSettings, updateSettings, testGroqKey, fetchGroqModels, testWhatsAppAgentKey, testSmtpConnection, testSupabaseConnection, testGoogleMapsKey } from '../api';

export default function SettingsPage() {
  const [current, setCurrent] = useState(null);
  const [googleKey, setGoogleKey] = useState('');
  const [googleClientIdInput, setGoogleClientIdInput] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [strictness, setStrictness] = useState('strict');
  const [delay, setDelay] = useState(1.0);
  const [testingGoogleMaps, setTestingGoogleMaps] = useState(false);
  const [googleMapsTestResult, setGoogleMapsTestResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState('');

  // WhatsApp configuration state
  const [waAutoOutreach, setWaAutoOutreach] = useState(false);
  const [waProvider, setWaProvider] = useState('direct');
  const [waPhoneId, setWaPhoneId] = useState('');
  const [waAccessToken, setWaAccessToken] = useState('');
  const [waVerifyToken, setWaVerifyToken] = useState('har_whatsapp_verify_token_2026');
  const [showWaToken, setShowWaToken] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [publicDomainOverride, setPublicDomainOverride] = useState('');
  const [waTwilioSid, setWaTwilioSid] = useState('');
  const [waTwilioToken, setWaTwilioToken] = useState('');
  const [waTwilioFrom, setWaTwilioFrom] = useState('');
  const [waGatewayUrl, setWaGatewayUrl] = useState('');
  const [waGatewayKey, setWaGatewayKey] = useState('');
  const [waDelay, setWaDelay] = useState(8.0);
  const [waTemplate, setWaTemplate] = useState('');

  // Groq AI Chatbot state
  const [groqKey, setGroqKey] = useState('');
  const [showGroqKey, setShowGroqKey] = useState(false);
  const [groqModel, setGroqModel] = useState('llama-3.3-70b-versatile');
  const [chatbotEnabled, setChatbotEnabled] = useState(true);
  const [chatbotPersona, setChatbotPersona] = useState('');
  const [testingGroq, setTestingGroq] = useState(false);
  const [groqTestResult, setGroqTestResult] = useState(null);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [accountModels, setAccountModels] = useState([]);

  // HAR Web Solutions & WhatsApp AI Agent State
  const [waAgentKey, setWaAgentKey] = useState('');
  const [showWaAgentKey, setShowWaAgentKey] = useState(false);
  const [testingWaAgent, setTestingWaAgent] = useState(false);
  const [waAgentTestResult, setWaAgentTestResult] = useState(null);
  const [bizName, setBizName] = useState('HAR Web Solutions');
  const [bizOwner, setBizOwner] = useState('Hafiz Ahmad Raza');
  const [ownerTitles, setOwnerTitles] = useState('Senior Full-Stack AI Engineer & Autonomous Agent Architect');
  const [ownerAvailability, setOwnerAvailability] = useState('Monday - Friday, 10:00 AM - 6:00 PM EST');
  const [googleMeetLink, setGoogleMeetLink] = useState('https://meet.google.com/wdw-gpfr-bez');

  // Custom SMTP Email Server State
  const [smtpHost, setSmtpHost] = useState('');
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPassword, setSmtpPassword] = useState('');
  const [smtpFrom, setSmtpFrom] = useState('');
  const [smtpTls, setSmtpTls] = useState(true);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [smtpTestResult, setSmtpTestResult] = useState(null);

  // Supabase Cloud & Postgres Connection State
  const [supabaseUrl, setSupabaseUrl] = useState('https://vwcyffwwyzktjfojjzit.supabase.co');
  const [supabasePublishableKey, setSupabasePublishableKey] = useState('sb_publishable_s1GRHapYcOIP80DSj1GxHg_TX_OGp7n');
  const [supabaseSecretKey, setSupabaseSecretKey] = useState('');
  const [databaseUrlInput, setDatabaseUrlInput] = useState('');
  const [testingSupabase, setTestingSupabase] = useState(false);
  const [supabaseTestResult, setSupabaseTestResult] = useState(null);

  useEffect(() => {
    fetchSettings().then(data => {
      setCurrent(data);
      setStrictness(data.verification_strictness || 'strict');
      setDelay(data.default_delay_seconds || 1.0);
      setWaAutoOutreach(data.whatsapp_auto_outreach || false);
      setWaProvider(data.whatsapp_provider || 'direct');
      setWaDelay(data.whatsapp_delay_seconds || 8.0);
      setWaTemplate(data.whatsapp_custom_template || '');
      if (data.whatsapp_verify_token) {
        setWaVerifyToken(data.whatsapp_verify_token);
      }
      if (data.whatsapp_twilio_from) setWaTwilioFrom(data.whatsapp_twilio_from);
      if (data.whatsapp_gateway_url) setWaGatewayUrl(data.whatsapp_gateway_url);
      const currentModel = (data.groq_model || '').toLowerCase();
      if (!data.groq_model || currentModel.includes('whisper') || currentModel.includes('guard')) {
        setGroqModel('openai/gpt-oss-120b');
      } else {
        setGroqModel(data.groq_model);
      }
      setChatbotEnabled(data.whatsapp_chatbot_enabled !== false);
      setChatbotPersona(data.whatsapp_chatbot_persona || '');
      setBizName(data.business_name || 'HAR Web Solutions');
      setBizOwner(data.business_owner || 'Hafiz Ahmad Raza');
      setOwnerTitles(data.owner_titles || 'Senior Full-Stack AI Engineer & Autonomous Agent Architect');
      setOwnerAvailability(data.owner_availability || 'Monday - Friday, 10:00 AM - 6:00 PM EST');
      setGoogleMeetLink(data.google_meet_default_link || 'https://meet.google.com/wdw-gpfr-bez');
      if (data.google_client_id) setGoogleClientIdInput(data.google_client_id);
      if (data.smtp_host) setSmtpHost(data.smtp_host);
      if (data.smtp_port) setSmtpPort(data.smtp_port);
      if (data.smtp_user) setSmtpUser(data.smtp_user);
      if (data.smtp_from) setSmtpFrom(data.smtp_from);
      if (data.smtp_tls !== undefined) setSmtpTls(data.smtp_tls);
      if (data.supabase_url) setSupabaseUrl(data.supabase_url);
      if (data.supabase_publishable_key) setSupabasePublishableKey(data.supabase_publishable_key);
    }).catch(console.error);
  }, []);

  const handleFetchModels = async () => {
    setFetchingModels(true);
    try {
      const res = await fetchGroqModels({
        groq_api_key: groqKey.trim() || undefined
      });
      if (res.success && res.models && res.models.length > 0) {
        // Exclude audio and guard models so only chat completion models appear
        const chatModels = res.models.filter(m => {
          const l = m.toLowerCase();
          return !l.includes('whisper') && !l.includes('guard') && !l.includes('tts') && !l.includes('embed');
        });
        const finalModels = chatModels.length > 0 ? chatModels : res.models;
        setAccountModels(finalModels);
        if (!finalModels.includes(groqModel)) {
          setGroqModel(finalModels.includes('openai/gpt-oss-120b') ? 'openai/gpt-oss-120b' : finalModels[0]);
        }
      } else {
        alert(res.message || "Could not fetch models. Verify your API key.");
      }
    } catch (e) {
      alert("Error fetching models: " + e.message);
    } finally {
      setFetchingModels(false);
    }
  };

  const handleTestGroq = async () => {
    setTestingGroq(true);
    setGroqTestResult(null);
    try {
      const res = await testGroqKey({
        groq_api_key: groqKey.trim() || undefined,
        groq_model: groqModel
      });
      setGroqTestResult(res);
      // If test succeeded and accountModels is empty, fetch models
      if (res.success && accountModels.length === 0) {
        handleFetchModels();
      }
    } catch (e) {
      setGroqTestResult({ success: false, message: e.message });
    } finally {
      setTestingGroq(false);
    }
  };

  const handleTestWaAgent = async () => {
    setTestingWaAgent(true);
    setWaAgentTestResult(null);
    try {
      const res = await testWhatsAppAgentKey({
        whatsapp_ai_agent_api_key: waAgentKey.trim() || undefined,
        groq_model: groqModel
      });
      setWaAgentTestResult(res);
    } catch (e) {
      setWaAgentTestResult({ success: false, message: e.message });
    } finally {
      setTestingWaAgent(false);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    setSmtpTestResult(null);
    try {
      const res = await testSmtpConnection({
        smtp_host: smtpHost.trim() || undefined,
        smtp_port: Number(smtpPort),
        smtp_user: smtpUser.trim() || undefined,
        smtp_password: smtpPassword.trim() || undefined,
        smtp_from: smtpFrom.trim() || undefined,
        smtp_tls: smtpTls
      });
      setSmtpTestResult({
        success: res.sent_via_smtp || res.success,
        message: res.sent_via_smtp 
          ? `Verification email delivered successfully to ${res.email} via SMTP!` 
          : `SMTP not connected (${res.delivery_error || 'Credentials incomplete'}). Simulation mode active with preview code: ${res.debug_code}`
      });
    } catch (e) {
      setSmtpTestResult({ success: false, message: e.message });
    } finally {
      setTestingSmtp(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        verification_strictness: strictness,
        default_delay_seconds: Number(delay),
        whatsapp_auto_outreach: waAutoOutreach,
        whatsapp_provider: waProvider,
        whatsapp_delay_seconds: Number(waDelay),
        whatsapp_custom_template: waTemplate || undefined,
        groq_model: groqModel,
        whatsapp_chatbot_enabled: chatbotEnabled,
        whatsapp_chatbot_persona: chatbotPersona || undefined,
        smtp_host: smtpHost.trim() || undefined,
        smtp_port: Number(smtpPort),
        smtp_user: smtpUser.trim() || undefined,
        smtp_from: smtpFrom.trim() || undefined,
        smtp_tls: smtpTls
      };
      if (smtpPassword.trim()) payload.smtp_password = smtpPassword.trim();
      if (googleKey.trim()) payload.google_maps_api_key = googleKey.trim();
      if (geminiKey.trim()) payload.gemini_api_key = geminiKey.trim();
      if (groqKey.trim()) payload.groq_api_key = groqKey.trim();
      if (waPhoneId.trim()) payload.whatsapp_phone_number_id = waPhoneId.trim();
      if (waAccessToken.trim()) payload.whatsapp_access_token = waAccessToken.trim();
      if (waVerifyToken.trim()) payload.whatsapp_verify_token = waVerifyToken.trim();
      if (waTwilioSid.trim()) payload.whatsapp_twilio_sid = waTwilioSid.trim();
      if (waTwilioToken.trim()) payload.whatsapp_twilio_token = waTwilioToken.trim();
      if (waTwilioFrom.trim()) payload.whatsapp_twilio_from = waTwilioFrom.trim();
      if (waGatewayUrl.trim()) payload.whatsapp_gateway_url = waGatewayUrl.trim();
      if (waGatewayKey.trim()) payload.whatsapp_gateway_key = waGatewayKey.trim();
      if (waAgentKey.trim()) payload.whatsapp_ai_agent_api_key = waAgentKey.trim();
      if (bizName.trim()) payload.business_name = bizName.trim();
      if (bizOwner.trim()) payload.business_owner = bizOwner.trim();
      if (ownerTitles.trim()) payload.owner_titles = ownerTitles.trim();
      if (ownerAvailability.trim()) payload.owner_availability = ownerAvailability.trim();
      if (googleMeetLink.trim()) payload.google_meet_default_link = googleMeetLink.trim();
      if (googleClientIdInput !== undefined) payload.google_client_id = googleClientIdInput.trim();
      if (supabaseUrl.trim()) payload.supabase_url = supabaseUrl.trim();
      if (supabasePublishableKey.trim()) payload.supabase_publishable_key = supabasePublishableKey.trim();
      if (supabaseSecretKey.trim()) payload.supabase_secret_key = supabaseSecretKey.trim();
      if (databaseUrlInput.trim()) payload.database_url = databaseUrlInput.trim();

      const saveRes = await updateSettings(payload);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);

      const updated = saveRes?.settings || await fetchSettings();
      setCurrent(updated);
      if (updated?.google_client_id !== undefined) {
        setGoogleClientIdInput(updated.google_client_id || '');
      }
      setGoogleKey('');
      setGeminiKey('');
      setGroqKey('');
      setWaPhoneId('');
      setWaAccessToken('');
      setWaTwilioSid('');
      setWaTwilioToken('');
      setWaGatewayKey('');
      setWaAgentKey('');
      setSmtpPassword('');
      setSupabaseSecretKey('');
      setDatabaseUrlInput('');
    } catch (err) {
      setSaveError(err.message || 'Failed to save settings');
      alert('Error updating settings: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-emerald-400" />
          Agent Configuration & API Integrations
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage API keys for Google Maps/Places, Gemini AI synthesis, verification strictness, and network rate throttling.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* API Credentials */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
            <Key className="w-4 h-4 text-emerald-400" /> External Discovery & AI APIs (Optional)
          </h2>
          <p className="text-xs text-slate-400">
            LeadGen AI comes equipped with autonomous open discovery & fallback search engines out of the box. Adding official API keys unlocks high-volume Google Places rate limits and dynamic Gemini LLM pitch generation.
          </p>

          <div className="space-y-4 pt-2">
            {/* Google Maps API Key */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  Google Maps / Places API Key (Places API New &amp; Legacy Supported)
                </label>
                {current?.google_maps_api_key_configured ? (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
                    Configured ({current.google_maps_api_key_masked}) + Free OSM Fallback
                  </span>
                ) : (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    Free OSM Nominatim + Photon Active
                  </span>
                )}
              </div>
              <div className="flex gap-2.5">
                <input
                  type="password"
                  value={googleKey}
                  onChange={(e) => setGoogleKey(e.target.value)}
                  placeholder={current?.google_maps_api_key_configured ? current.google_maps_api_key_masked : "AIzaSy... (Optional — Free OSM routes active even without key)"}
                  autoComplete="new-password"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
                <button
                  type="button"
                  disabled={testingGoogleMaps}
                  onClick={async () => {
                    setTestingGoogleMaps(true);
                    setGoogleMapsTestResult(null);
                    try {
                      const res = await testGoogleMapsKey({
                        google_maps_api_key: googleKey.trim() || undefined
                      });
                      setGoogleMapsTestResult(res);
                    } catch (err) {
                      setGoogleMapsTestResult({ success: false, message: err.message });
                    } finally {
                      setTestingGoogleMaps(false);
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                >
                  <Zap className={`w-3.5 h-3.5 text-emerald-400 ${testingGoogleMaps ? 'animate-spin' : ''}`} />
                  {testingGoogleMaps ? 'Testing...' : 'Test Places Key'}
                </button>
              </div>
              {googleMapsTestResult && (
                <div className={`mt-2 p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  googleMapsTestResult.success
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                    : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                }`}>
                  {googleMapsTestResult.success ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />}
                  <span>{googleMapsTestResult.message}</span>
                </div>
              )}
              <p className="text-[10px] text-slate-500 mt-1">
                Supports Google Places API (New) and Legacy Places API. When no key is supplied or quota is reached, free zero-key OpenStreetMap Nominatim Bounded + Photon discovery routes run automatically.
              </p>
            </div>

            {/* Gemini API Key */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  Google Gemini API Key
                </label>
                {current?.gemini_api_key_configured ? (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
                    Configured ({current.gemini_api_key_masked})
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500">Not set (using Domain Knowledge Engine)</span>
                )}
              </div>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder={current?.gemini_api_key_configured ? current.gemini_api_key_masked : "AIzaSy..."}
                autoComplete="new-password"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            {/* Google OAuth Client ID */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  Google OAuth Client ID (Client Portal "Continue with Google")
                </label>
                {current?.google_client_id ? (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono truncate max-w-[220px]">
                    Configured ({current.google_client_id.substring(0, 16)}...)
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500">Optional (Google Cloud Console OAuth 2.0 Web ID)</span>
                )}
              </div>
              <input
                type="text"
                value={googleClientIdInput}
                onChange={(e) => setGoogleClientIdInput(e.target.value)}
                placeholder="xxxx.apps.googleusercontent.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono text-[11px]"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Powers real-time Google authentication in the Client Portal to automatically synchronize client Gmail, Full Name, and Google profile picture.
              </p>
            </div>
          </div>
        </div>

        {/* Supabase Cloud & Storage Configuration */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" /> Supabase Project & Storage
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Connects PostgreSQL database persistence, Storage buckets (avatars &amp; project uploads), and the frontend Supabase SDK.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${current?.database_backend === 'postgresql' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'}`}>
                {current?.database_backend === 'postgresql' ? 'Postgres Active' : 'SQLite + Cloud SDK'}
              </span>
              <button
                type="button"
                onClick={async () => {
                  setTestingSupabase(true);
                  setSupabaseTestResult(null);
                  try {
                    const res = await testSupabaseConnection({
                      supabase_url: supabaseUrl.trim() || undefined,
                      supabase_publishable_key: supabasePublishableKey.trim() || undefined,
                      supabase_secret_key: supabaseSecretKey.trim() || undefined,
                      database_url: databaseUrlInput.trim() || undefined,
                    });
                    setSupabaseTestResult(res);
                  } catch (err) {
                    setSupabaseTestResult({ success: false, messages: [err.message || 'Connection test failed'] });
                  } finally {
                    setTestingSupabase(false);
                  }
                }}
                disabled={testingSupabase}
                className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testingSupabase ? 'animate-spin' : ''}`} />
                {testingSupabase ? 'Testing...' : 'Test Supabase'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Supabase Project URL</label>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://vwcyffwwyzktjfojjzit.supabase.co"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Supabase Publishable Key (Frontend SDK)</label>
              <input
                type="text"
                value={supabasePublishableKey}
                onChange={(e) => setSupabasePublishableKey(e.target.value)}
                placeholder="sb_publishable_..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">Supabase Secret Key (Storage / REST)</label>
                {current?.supabase_secret_key_configured ? (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">Configured</span>
                ) : (
                  <span className="text-[10px] text-slate-500">Optional for Storage buckets</span>
                )}
              </div>
              <input
                type="password"
                value={supabaseSecretKey}
                onChange={(e) => setSupabaseSecretKey(e.target.value)}
                placeholder={current?.supabase_secret_key_configured ? current.supabase_secret_key_masked : 'sb_secret_... (from Supabase Settings -> API Keys)'}
                autoComplete="new-password"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">PostgreSQL Connection URI (`DATABASE_URL`)</label>
                {current?.database_url_configured ? (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">Postgres Set</span>
                ) : (
                  <span className="text-[10px] text-amber-400">Paste URI from Supabase Connect modal</span>
                )}
              </div>
              <input
                type="password"
                value={databaseUrlInput}
                onChange={(e) => setDatabaseUrlInput(e.target.value)}
                placeholder={current?.database_url_configured ? current.database_url_masked : 'postgresql://postgres.vwcyffwwyzktjfojjzit:[PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres'}
                autoComplete="new-password"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          {supabaseTestResult && (
            <div className={`p-3 rounded-xl border text-xs space-y-1 ${supabaseTestResult.success ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200' : 'bg-amber-950/40 border-amber-500/40 text-amber-200'}`}>
              {(supabaseTestResult.messages || []).map((msg, idx) => (
                <div key={idx}>• {msg}</div>
              ))}
            </div>
          )}
        </div>

        {/* GROQ AI Chatbot for WhatsApp Automation */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" /> Groq AI Chatbot for WhatsApp Automation
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Power your WhatsApp automation with Groq's ultra-fast LLM inference. Automatically answers lead inquiries, crafts dynamic pitches, and handles client objections over WhatsApp.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={chatbotEnabled}
                onChange={e => setChatbotEnabled(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
              Chatbot Active
            </label>
          </div>

          <div className="space-y-4 pt-1">
            {/* Groq API Key Input & Test Connection */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-amber-400" />
                  Groq API Key
                </label>
                {current?.groq_api_key_configured ? (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
                    Configured ({current.groq_api_key_masked})
                  </span>
                ) : (
                  <span className="text-[10px] text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded">
                    Key Required for Groq Chatbot
                  </span>
                )}
              </div>

              <div className="flex gap-2.5">
                <div className="relative flex-1">
                  <input
                    type={showGroqKey ? "text" : "password"}
                    value={groqKey}
                    onChange={(e) => setGroqKey(e.target.value)}
                    placeholder={current?.groq_api_key_configured ? current.groq_api_key_masked : "gsk_..."}
                    autoComplete="new-password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGroqKey(!showGroqKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                    title={showGroqKey ? "Hide key" : "Show key"}
                  >
                    {showGroqKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={handleTestGroq}
                  disabled={testingGroq}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                >
                  <Zap className={`w-3.5 h-3.5 text-amber-400 ${testingGroq ? 'animate-spin' : ''}`} />
                  {testingGroq ? 'Testing...' : 'Test Connection'}
                </button>
              </div>

              {groqTestResult && (
                <div className={`mt-2 p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  groqTestResult.success 
                    ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' 
                    : 'bg-red-500/10 text-red-300 border-red-500/20'
                }`}>
                  {groqTestResult.success ? <Check className="w-4 h-4 text-emerald-400" /> : <Shield className="w-4 h-4 text-red-400" />}
                  <span>{groqTestResult.message}</span>
                </div>
              )}
            </div>

            {/* Model & Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Groq LLM Model
                  </label>
                  <button
                    type="button"
                    onClick={handleFetchModels}
                    disabled={fetchingModels}
                    className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    title="Query Groq API to retrieve active models for your API key"
                  >
                    <RefreshCw className={`w-3 h-3 ${fetchingModels ? 'animate-spin' : ''}`} />
                    {fetchingModels ? 'Loading...' : 'Fetch Account Models'}
                  </button>
                </div>
                <select
                  value={groqModel}
                  onChange={(e) => setGroqModel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="openai/gpt-oss-120b">OpenAI GPT-OSS 120B (Recommended: Flagship Reasoning)</option>
                  <option value="openai/gpt-oss-20b">OpenAI GPT-OSS 20B (Fast Reasoning)</option>
                  <option value="llama-3.3-70b-versatile">LLaMA 3.3 70B Versatile (High Accuracy & Sales Logic)</option>
                  <option value="llama3-70b-8192">LLaMA 3 70B 8k (High Performance)</option>
                  <option value="llama3-8b-8192">LLaMA 3 8B 8k (High Speed & Low Latency)</option>
                  <option value="mixtral-8x7b-32768">Mixtral 8x7B 32k (High Context Window)</option>
                  <option value="gemma2-9b-it">Google Gemma 2 9B IT</option>
                  {accountModels
                    .filter(m => !["openai/gpt-oss-120b", "openai/gpt-oss-20b", "llama-3.3-70b-versatile", "llama3-70b-8192", "llama3-8b-8192", "mixtral-8x7b-32768", "gemma2-9b-it"].includes(m))
                    .map(m => (
                      <option key={m} value={m}>{m} (Account Active)</option>
                    ))
                  }
                </select>
                <span className="text-[11px] text-slate-500 block mt-1">
                  💡 Note: <strong>llama-3.3-70b-versatile</strong> is the active flagship model on all Groq accounts.
                </span>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Chatbot Web Agency Persona
                </label>
                <textarea
                  rows="3"
                  value={chatbotPersona}
                  onChange={(e) => setChatbotPersona(e.target.value)}
                  placeholder="Optional custom agency persona or pricing instructions (leave blank for recommended sales consultant persona)..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 resize-none font-sans"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Runtime Rules */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <h2 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" /> Verification Strictness & Safety Controls
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Website Absence Strictness
              </label>
              <select
                value={strictness}
                onChange={(e) => setStrictness(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="strict">Strict (Multiple Independent Negative Search Signals)</option>
                <option value="standard">Standard (Google Maps Field + Name Search)</option>
              </select>
              <span className="text-[11px] text-slate-500 block mt-1">
                Strict mode never classifies a business as without website based only on Google Maps.
              </span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Network Query Delay (Throttling)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={delay}
                  onChange={(e) => setDelay(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
                <span className="font-mono font-bold text-emerald-400 text-sm w-12">
                  {delay}s
                </span>
              </div>
              <span className="text-[11px] text-slate-500 block mt-1">
                Polite delay between automated web requests to respect source endpoints.
              </span>
            </div>
          </div>
        </div>

        {/* WhatsApp Outreach & Automation Settings */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h2 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" /> WhatsApp Automation & Outreach Controls
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure auto-contact triggers, WhatsApp API providers, anti-spam delay, and custom outreach templates.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={waAutoOutreach}
                onChange={e => setWaAutoOutreach(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
              Auto-Contact on Discovery
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                WhatsApp Dispatch Provider
              </label>
              <select
                value={waProvider}
                onChange={e => setWaProvider(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="direct">Direct wa.me (1-Click Instant Web WhatsApp)</option>
                <option value="meta_cloud_api">Official Meta WhatsApp Cloud API</option>
                <option value="twilio">Twilio for WhatsApp</option>
                <option value="custom_gateway">Custom Gateway / Webhook</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center justify-between">
                <span>Anti-Spam Delay Between Messages</span>
                <span className="font-mono text-emerald-400 font-bold">{waDelay}s</span>
              </label>
              <input
                type="range"
                min="3"
                max="30"
                value={waDelay}
                onChange={e => setWaDelay(Number(e.target.value))}
                className="w-full accent-emerald-500 mt-2"
              />
            </div>
          </div>

          {/* Provider Specific Inputs */}
          {waProvider === 'meta_cloud_api' && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
                    <span>Meta Phone Number ID</span>
                    {current?.whatsapp_phone_number_id_configured && (
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                        <Check className="w-3 h-3" /> Configured
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={waPhoneId}
                    onChange={e => setWaPhoneId(e.target.value)}
                    placeholder={current?.whatsapp_phone_number_id_configured ? current.whatsapp_phone_number_id_masked : "e.g. 10982348572..."}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Found under Meta Developer Portal &rarr; WhatsApp &rarr; API Setup</p>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
                    <span>Meta Permanent System Access Token</span>
                    {current?.whatsapp_access_token_configured && (
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                        <Check className="w-3 h-3" /> Saved
                      </span>
                    )}
                  </label>
                  <div className="relative">
                    <input
                      type={showWaToken ? "text" : "password"}
                      value={waAccessToken}
                      onChange={e => setWaAccessToken(e.target.value)}
                      placeholder={current?.whatsapp_access_token_configured ? current.whatsapp_access_token_masked : "EAAB..."}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 pr-10 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowWaToken(!showWaToken)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    >
                      {showWaToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">Permanent System User Token with <code className="text-emerald-400">whatsapp_business_messaging</code></p>
                </div>
              </div>

              {/* Webhook Configuration & 1-Click Copy Card */}
              <div className="bg-slate-950/80 border border-emerald-500/30 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white">Meta Webhook Configuration (Inbound Messages & Audio)</span>
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded">
                    Endpoint Live: /webhooks/whatsapp
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {/* Callback URL */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      1. Webhook Callback URL
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={
                          publicDomainOverride.trim()
                            ? `${publicDomainOverride.trim().replace(/\/$/, '')}/webhooks/whatsapp`
                            : `${window.location.origin}/webhooks/whatsapp`
                        }
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-emerald-300 font-mono select-all focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const url = publicDomainOverride.trim()
                            ? `${publicDomainOverride.trim().replace(/\/$/, '')}/webhooks/whatsapp`
                            : `${window.location.origin}/webhooks/whatsapp`;
                          navigator.clipboard.writeText(url);
                          setCopiedUrl(true);
                          setTimeout(() => setCopiedUrl(false), 2000);
                        }}
                        className="px-3 py-2 bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-emerald-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                      >
                        {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedUrl ? 'Copied!' : 'Copy URL'}
                      </button>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                      <span>Tunnel or custom domain?</span>
                      <input
                        type="text"
                        placeholder="e.g. https://xyz.ngrok-free.app"
                        value={publicDomainOverride}
                        onChange={e => setPublicDomainOverride(e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-slate-300 font-mono flex-1 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Verify Token */}
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      2. Webhook Verify Token
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={waVerifyToken}
                        onChange={e => setWaVerifyToken(e.target.value)}
                        placeholder="har_whatsapp_verify_token_2026"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(waVerifyToken || 'har_whatsapp_verify_token_2026');
                          setCopiedToken(true);
                          setTimeout(() => setCopiedToken(false), 2000);
                        }}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                      >
                        {copiedToken ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedToken ? 'Copied!' : 'Copy Token'}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Paste this exact value into Meta's "Verify Token" field and click <strong>Verify and Save</strong>.</p>
                  </div>
                </div>

                {/* Subscribed fields instruction */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-semibold">3. Required Meta Field:</span>
                    <span className="bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] px-2 py-0.5 rounded">
                      messages
                    </span>
                    <span className="text-slate-500 text-[10px]">(Under Webhook Fields in Meta Console)</span>
                  </div>
                  <a
                    href="https://developers.facebook.com/apps/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-400 hover:underline flex items-center gap-1 text-[10px]"
                  >
                    Open Meta Developer Portal <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {waProvider === 'twilio' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
                  <span>Twilio Account SID</span>
                  {current?.whatsapp_twilio_sid_configured && (
                    <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                      <Check className="w-3 h-3" /> Saved
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={waTwilioSid}
                  onChange={e => setWaTwilioSid(e.target.value)}
                  placeholder={current?.whatsapp_twilio_sid_configured ? current.whatsapp_twilio_sid_masked : "AC..."}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
                  <span>Twilio Auth Token</span>
                  {current?.whatsapp_twilio_token_configured && (
                    <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                      <Check className="w-3 h-3" /> Saved
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  value={waTwilioToken}
                  onChange={e => setWaTwilioToken(e.target.value)}
                  placeholder={current?.whatsapp_twilio_token_configured ? current.whatsapp_twilio_token_masked : "********"}
                  autoComplete="new-password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Twilio From Number</label>
                <input
                  type="text"
                  value={waTwilioFrom}
                  onChange={e => setWaTwilioFrom(e.target.value)}
                  placeholder="+14155238886"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {waProvider === 'custom_gateway' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Gateway Endpoint URL</label>
                <input
                  type="text"
                  value={waGatewayUrl}
                  onChange={e => setWaGatewayUrl(e.target.value)}
                  placeholder="https://api.mygateway.com/v1"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center justify-between">
                  <span>Gateway API Key</span>
                  {current?.whatsapp_gateway_key_configured && (
                    <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                      <Check className="w-3 h-3" /> Saved
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  value={waGatewayKey}
                  onChange={e => setWaGatewayKey(e.target.value)}
                  placeholder={current?.whatsapp_gateway_key_configured ? current.whatsapp_gateway_key_masked : "Bearer / API key"}
                  autoComplete="new-password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* HAR Web Solutions Identity & WhatsApp AI Agent Key */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950/20 to-slate-900 border border-indigo-500/30 space-y-5 shadow-xl shadow-indigo-950/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-2">
            <div>
              <h2 className="text-xs font-bold uppercase text-indigo-400 tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" /> HAR Web Solutions Brand & WhatsApp AI Agent
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure your agency branding, founder titles, meeting booking parameters, and private WhatsApp AI Agent key.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                current?.whatsapp_ai_agent_api_key_configured
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}>
                {current?.whatsapp_ai_agent_api_key_configured ? 'WhatsApp AI Agent Connected' : 'Agent Key Needed'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                Agency / Business Name
              </label>
              <input
                type="text"
                value={bizName}
                onChange={e => setBizName(e.target.value)}
                placeholder="HAR Web Solutions"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-indigo-400" />
                Founder / Business Owner
              </label>
              <input
                type="text"
                value={bizOwner}
                onChange={e => setBizOwner(e.target.value)}
                placeholder="Hafiz Ahmad Raza"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
              Owner Professional Titles & Credentials
            </label>
            <input
              type="text"
              value={ownerTitles}
              onChange={e => setOwnerTitles(e.target.value)}
              placeholder="Senior Full-Stack AI Engineer, Autonomous Agent Architect & Digital Solutions Consultant"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-indigo-400" />
                WhatsApp AI Agent & Chatbot API Key
              </label>
              {current?.whatsapp_ai_agent_api_key_configured ? (
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full font-mono border border-emerald-500/20">
                  Active & Connected ({current.whatsapp_ai_agent_api_key_masked})
                </span>
              ) : (
                <span className="text-[10px] text-amber-400/80 bg-amber-500/10 px-2 py-0.5 rounded">
                  Key Needed
                </span>
              )}
            </div>

            <div className="flex gap-2.5">
              <div className="relative flex-1">
                <input
                  type={showWaAgentKey ? "text" : "password"}
                  value={waAgentKey}
                  onChange={e => setWaAgentKey(e.target.value)}
                  placeholder={current?.whatsapp_ai_agent_api_key_configured ? current.whatsapp_ai_agent_api_key_masked : 'Paste your API key (starts with gsk_ for Groq, sk- for OpenAI)...'}
                  autoComplete="new-password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowWaAgentKey(!showWaAgentKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  title={showWaAgentKey ? "Hide key" : "Show key"}
                >
                  {showWaAgentKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <button
                type="button"
                onClick={handleTestWaAgent}
                disabled={testingWaAgent}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5 shrink-0"
              >
                <Zap className={`w-3.5 h-3.5 text-amber-300 ${testingWaAgent ? 'animate-spin' : ''}`} />
                {testingWaAgent ? 'Testing...' : 'Test Connection'}
              </button>
            </div>

            {waAgentTestResult && (
              <div className={`mt-2 p-3.5 rounded-xl text-xs border ${
                waAgentTestResult.success 
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' 
                  : 'bg-red-500/10 text-red-300 border-red-500/20'
              }`}>
                <div className="flex items-start gap-2.5">
                  {waAgentTestResult.success ? (
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Shield className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1.5">
                    <p className="font-semibold leading-relaxed">{waAgentTestResult.message}</p>
                    {waAgentTestResult.success ? (
                      <p className="text-[11px] text-emerald-400/90 font-medium">
                        ✓ Both WhatsApp AI Agent and Website Live Customer Support Chatbot are actively connected and ready!
                      </p>
                    ) : (
                      <div className="pt-1 text-[11px] text-red-200 space-y-1">
                        <p>
                          Tip: If you need a new, 100% free high-speed Groq API key:
                        </p>
                        <a 
                          href="https://console.groq.com/keys" 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200 underline"
                        >
                          <span>Generate a Free Groq API Key at console.groq.com/keys</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-2 p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/80 flex items-start gap-2">
              <Bot className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
              <p className="text-[11px] text-slate-400 leading-relaxed">
                <strong className="text-white">Unified AI Key:</strong> Connecting your WhatsApp AI Agent API key automatically activates and powers the public website AI Chatbot with sub-second response times. Supports Groq (<code className="text-amber-300">gsk_...</code>), OpenAI, OpenRouter, and Gemini.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                Owner Availability Schedule
              </label>
              <input
                type="text"
                value={ownerAvailability}
                onChange={e => setOwnerAvailability(e.target.value)}
                placeholder="Monday - Friday, 10:00 AM - 6:00 PM EST"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1 flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-indigo-400" />
                Google Meet Booking Link
              </label>
              <input
                type="text"
                value={googleMeetLink}
                onChange={e => setGoogleMeetLink(e.target.value)}
                placeholder="https://meet.google.com/wdw-gpfr-bez"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Custom Email Verification & SMTP Mail Server Card */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-cyan-400" /> Custom Email Verification & SMTP Server
            </h2>
            {current?.smtp_configured ? (
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-mono flex items-center gap-1">
                <Check className="w-3 h-3" /> Live SMTP Active ({current.smtp_host})
              </span>
            ) : (
              <span className="text-[10px] text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-mono flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Auto Code Generator Active
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Powers one-time 6-digit email verification codes for Client Portal accounts and Admin Control Room access. Connect any SMTP provider (Gmail, Google Workspace, SendGrid, Hostinger, Mailgun, Amazon SES). When SMTP is not configured, codes are generated and previewed on screen.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                SMTP Host / Server
              </label>
              <input
                type="text"
                value={smtpHost}
                onChange={e => setSmtpHost(e.target.value)}
                placeholder="e.g. smtp.gmail.com or mail.yourdomain.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                SMTP Port
              </label>
              <input
                type="number"
                value={smtpPort}
                onChange={e => setSmtpPort(Number(e.target.value))}
                placeholder="587 (TLS) or 465 (SSL)"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  SMTP Username / Email
                </label>
                {current?.smtp_user && (
                  <span className="text-[10px] text-slate-400 font-mono">Current: {current.smtp_user}</span>
                )}
              </div>
              <input
                type="text"
                value={smtpUser}
                onChange={e => setSmtpUser(e.target.value)}
                placeholder="noreply@harwebsolutions.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-300">
                  SMTP Password / App Password
                </label>
                {current?.smtp_password_configured && (
                  <span className="text-[10px] text-emerald-400 font-mono">Saved ({current.smtp_password_masked})</span>
                )}
              </div>
              <input
                type="password"
                value={smtpPassword}
                onChange={e => setSmtpPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Sender Display & From Address (Optional)
              </label>
              <input
                type="text"
                value={smtpFrom}
                onChange={e => setSmtpFrom(e.target.value)}
                placeholder="HAR Web Solutions <noreply@harwebsolutions.com>"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Test SMTP Button */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              disabled={testingSmtp}
              onClick={handleTestSmtp}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-cyan-400" />
              <span>{testingSmtp ? 'Testing Email Dispatch...' : 'Send Test Verification Email'}</span>
            </button>

            {smtpTestResult && (
              <span className={`text-xs font-medium flex items-center gap-1.5 ${
                smtpTestResult.success ? 'text-emerald-400' : 'text-amber-400'
              }`}>
                {smtpTestResult.success ? <Check className="w-4 h-4 text-emerald-400" /> : <Sparkles className="w-4 h-4 text-amber-400" />}
                {smtpTestResult.message}
              </span>
            )}
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {saveError && (
            <span className="flex items-center gap-1 text-xs text-red-400 font-semibold">
              <Shield className="w-4 h-4" /> {saveError}
            </span>
          )}
          {savedSuccess && (
            <span className="flex items-center gap-1 text-xs text-emerald-400 font-bold">
              <Check className="w-4 h-4" /> Settings &amp; keys saved permanently
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

      </form>
    </div>
  );
}

