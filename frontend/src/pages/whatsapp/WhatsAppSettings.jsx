import React, { useState, useEffect } from 'react';
import { 
  fetchWhatsAppAgentSettings, 
  updateWhatsAppAgentSettings, 
  fetchWhatsAppProvidersStatus 
} from '../../api';
import { 
  Settings, 
  ShieldCheck, 
  Bot, 
  Server, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Key, 
  Layers,
  Lock,
  Copy,
  Check,
  Eye,
  EyeOff,
  Globe,
  ExternalLink
} from 'lucide-react';

export default function WhatsAppSettings() {
  const [settings, setSettings] = useState(null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Form editable states
  const [defaultProvider, setDefaultProvider] = useState('direct_wame');
  const [maxDailyOutreach, setMaxDailyOutreach] = useState(50);
  const [aiModel, setAiModel] = useState('llama-3.3-70b-versatile');
  const [metaEnabled, setMetaEnabled] = useState(false);
  const [metaPhoneId, setMetaPhoneId] = useState('');
  const [metaToken, setMetaToken] = useState('');
  const [metaVerifyToken, setMetaVerifyToken] = useState('har_whatsapp_verify_token_2026');
  const [showMetaToken, setShowMetaToken] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [publicDomainOverride, setPublicDomainOverride] = useState('');

  const loadSettings = async () => {
    setLoading(true);
    try {
      const [sRes, pRes] = await Promise.all([
        fetchWhatsAppAgentSettings(),
        fetchWhatsAppProvidersStatus()
      ]);
      setSettings(sRes);
      setProviders(pRes || []);

      setDefaultProvider(sRes.default_provider || 'direct_wame');
      setMaxDailyOutreach(sRes.max_daily_outreach || 50);
      setAiModel(sRes.ai_model || 'llama-3.3-70b-versatile');
      setMetaEnabled(sRes.meta_cloud_api_enabled || false);
      if (sRes.meta_verify_token) {
        setMetaVerifyToken(sRes.meta_verify_token);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const updatePayload = {
        default_provider: defaultProvider,
        max_daily_outreach: parseInt(maxDailyOutreach),
        ai_model: aiModel,
        meta_cloud_api_enabled: defaultProvider === 'meta_cloud_api' || metaEnabled
      };
      if (metaPhoneId) updatePayload.meta_phone_number_id = metaPhoneId;
      if (metaToken) updatePayload.meta_access_token = metaToken;
      if (metaVerifyToken) updatePayload.meta_verify_token = metaVerifyToken;

      const res = await updateWhatsAppAgentSettings(updatePayload);
      setSettings(res);
      setFeedback({ type: 'success', text: 'Agent settings saved successfully!' });
      loadSettings();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <span>WhatsApp Agent Settings</span>
          <span className="text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded-full">
            Config & Safety Engine
          </span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure active providers, anti-spam safeguards, AI models, and Meta WhatsApp Cloud API credentials.
        </p>
      </div>

      {feedback && (
        <div className={`p-3 rounded-xl text-xs flex items-center justify-between ${
          feedback.type === 'success' 
            ? 'bg-emerald-950/60 border border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-950/60 border border-rose-500/30 text-rose-300'
        }`}>
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white">&times;</button>
        </div>
      )}

      {loading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-slate-400 text-xs">
          Loading settings...
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Section 1: Provider Selection */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              <span>WhatsApp Provider Configuration</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Provider A */}
              <div 
                onClick={() => setDefaultProvider('direct_wame')}
                className={`p-4 rounded-xl border cursor-pointer transition space-y-2 ${
                  defaultProvider === 'direct_wame'
                    ? 'bg-emerald-950/30 border-emerald-500/50 shadow-md shadow-emerald-500/5'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">Provider A: Direct wa.me</span>
                  <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
                    Active ($0 Cost)
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Generates direct 1-click WhatsApp chat links. Desktop Web & mobile app compatible. Zero risk of account restriction because every dispatch is manually approved.
                </p>
              </div>

              {/* Provider B */}
              <div 
                onClick={() => setDefaultProvider('meta_cloud_api')}
                className={`p-4 rounded-xl border cursor-pointer transition space-y-2 ${
                  defaultProvider === 'meta_cloud_api'
                    ? 'bg-cyan-950/30 border-cyan-500/50 shadow-md shadow-cyan-500/5'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs">Provider B: Meta WhatsApp Cloud API</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    metaEnabled ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {metaEnabled ? 'Ready' : 'Disabled by Default'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Official Graph API background sender. Pre-architected for autonomous message dispatch and webhook ingestion when connected with a verified Meta Business Account.
                </p>
              </div>
            </div>

            {/* Provider B: Meta Cloud API & Webhook Settings */}
            {(defaultProvider === 'meta_cloud_api' || metaEnabled) && (
              <div className="pt-4 border-t border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <Key className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Meta Cloud API Credentials & Webhook</span>
                  </h3>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    settings?.meta_phone_number_id_configured 
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}>
                    {settings?.meta_phone_number_id_configured ? 'Meta API Connected' : 'Credentials Needed'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Meta Phone Number ID
                    </label>
                    <input
                      type="text"
                      value={metaPhoneId}
                      onChange={e => setMetaPhoneId(e.target.value)}
                      placeholder={settings?.meta_phone_number_id_configured ? "••••••••••••• (Saved)" : "e.g. 10982348572..."}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                    />
                    <p className="text-[10px] text-slate-500 mt-1">From Meta Developer Console &rarr; WhatsApp &rarr; API Setup</p>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">
                      Meta Permanent System Access Token
                    </label>
                    <div className="relative">
                      <input
                        type={showMetaToken ? "text" : "password"}
                        value={metaToken}
                        onChange={e => setMetaToken(e.target.value)}
                        placeholder="EAAB..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 pr-10 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowMetaToken(!showMetaToken)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                      >
                        {showMetaToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Permanent System User token with <code className="text-cyan-400">whatsapp_business_messaging</code></p>
                  </div>
                </div>

                {/* Webhook Connection Box */}
                <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold text-white">Incoming Webhook (Auto AI Voice & Text Dispatcher)</span>
                    </div>
                    <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-2 py-0.5 rounded">
                      Live on Port 8000 & 8001: /webhooks/whatsapp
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
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-cyan-300 font-mono select-all focus:outline-none"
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
                          className="px-3 py-2 bg-cyan-600/20 border border-cyan-500/40 hover:bg-cyan-600/30 text-cyan-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                        >
                          {copiedUrl ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedUrl ? 'Copied!' : 'Copy URL'}
                        </button>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                        <span>Tunnel or custom domain:</span>
                        <input
                          type="text"
                          placeholder="e.g. https://xyz.ngrok-free.app"
                          value={publicDomainOverride}
                          onChange={e => setPublicDomainOverride(e.target.value)}
                          className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[10px] text-slate-300 font-mono flex-1 focus:outline-none focus:border-cyan-500"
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
                          value={metaVerifyToken}
                          onChange={e => setMetaVerifyToken(e.target.value)}
                          placeholder="har_whatsapp_verify_token_2026"
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(metaVerifyToken || 'har_whatsapp_verify_token_2026');
                            setCopiedToken(true);
                            setTimeout(() => setCopiedToken(false), 2000);
                          }}
                          className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer"
                        >
                          {copiedToken ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedToken ? 'Copied!' : 'Copy Token'}
                        </button>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">Enter into Meta's Verify Token field, then click <strong>Verify and Save</strong>.</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold">3. Required Meta Field Subscription:</span>
                      <span className="bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] px-2 py-0.5 rounded">
                        messages
                      </span>
                    </div>
                    <a
                      href="https://developers.facebook.com/apps/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-cyan-400 hover:underline flex items-center gap-1 text-[10px]"
                    >
                      Open Meta Developer Portal <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Safety & Compliance Controls */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Anti-Spam & Compliance Safeguards</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">
                  Manual Approval Requirement
                </label>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between">
                  <span className="text-xs text-slate-300 font-mono">Enforce PENDING_APPROVAL</span>
                  <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
                    ENFORCED
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Guarantees zero outbound messages are ever dispatched without explicit user review.</p>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">
                  Maximum Daily Outreach Limit
                </label>
                <input
                  type="number"
                  min="5"
                  max="500"
                  value={maxDailyOutreach}
                  onChange={(e) => setMaxDailyOutreach(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-cyan-500"
                />
                <p className="text-[10px] text-slate-500 mt-1">Daily cap on outreach queue volume to maintain brand reputation.</p>
              </div>
            </div>
          </div>

          {/* Section 3: AI Configuration */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Bot className="w-4 h-4 text-purple-400" />
              <span>AI Message Generation Engine</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">AI Model</label>
                <select
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-white text-xs px-3 py-2.5 rounded-lg focus:outline-none focus:border-purple-500"
                >
                  <option value="llama-3.3-70b-versatile">Groq: llama-3.3-70b-versatile (Recommended)</option>
                  <option value="llama-3.1-8b-instant">Groq: llama-3.1-8b-instant (Ultra Fast)</option>
                  <option value="gpt-4o-mini">OpenAI: gpt-4o-mini</option>
                  <option value="gpt-4o">OpenAI: gpt-4o</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">AI Credential Status</label>
                <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">Inherited from Lead Generator</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    settings?.ai_configured ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {settings?.ai_configured ? 'Connected' : 'Rule-Based Fallback'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Agent Configuration'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
