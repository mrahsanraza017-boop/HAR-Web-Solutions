import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Calendar, 
  Clock, 
  User, 
  Zap, 
  CheckCircle2, 
  Key, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  Radio,
  Eye,
  EyeOff
} from 'lucide-react';
import { sendOwnerAssistantChat, fetchSettings, updateSettings } from '../api';

export default function OwnerAIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "👋 Welcome, Hafiz Ahmad Raza! I am your Executive AI Chief of Staff at HAR Web Solutions.\n\nI monitor your lead generation research swarms, WhatsApp outreach pipeline, website customer support chat, and Google Meet calendar bookings. How can I assist you right now?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [settingsData, setSettingsData] = useState(null);

  // Settings State for Quick Update
  const [waAgentKey, setWaAgentKey] = useState('');
  const [showWaAgentKey, setShowWaAgentKey] = useState(false);
  const [availability, setAvailability] = useState('');
  const [meetLink, setMeetLink] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const chatBottomRef = useRef(null);

  const loadSettings = async () => {
    try {
      const s = await fetchSettings();
      setSettingsData(s);
      setAvailability(s.owner_availability || 'Monday - Friday, 10:00 AM - 6:00 PM EST');
      setMeetLink(s.google_meet_default_link || 'https://meet.google.com/wdw-gpfr-bez');
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend = null) => {
    const msg = (textToSend || input).trim();
    if (!msg || loading) return;

    const userEntry = {
      role: 'user',
      text: msg,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...messages, userEntry];
    setMessages(newHistory);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await sendOwnerAssistantChat({
        message: msg,
        conversation_history: newHistory.map(m => ({
          role: m.role,
          content: m.text
        }))
      });

      if (res.success) {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: res.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: `Command Assistant Notice: ${e.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveControlSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const payload = {
        owner_availability: availability.trim(),
        google_meet_default_link: meetLink.trim()
      };
      if (waAgentKey.trim()) {
        payload.whatsapp_ai_agent_api_key = waAgentKey.trim();
      }
      await updateSettings(payload);
      alert("Executive settings updated successfully!");
      setWaAgentKey('');
      loadSettings();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  const quickPrompts = [
    "📊 Generate Executive Lead & Outreach Report",
    "📅 How many Google Meet sessions are booked?",
    "💰 Summarize Website Packages ($80+) and AI Services",
    "⚡ What should we do next to attract more customers?"
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 text-slate-950 font-black">
            <Bot className="w-6 h-6" />
          </span>
          Hafiz Ahmad Raza AI Command Center
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Chat directly with your autonomous AI Chief of Staff. Assign research tasks, get instant business analytics, manage WhatsApp AI Agent keys, and configure Google Meet availability.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Command Chat (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl flex flex-col h-[600px] overflow-hidden">
            
            {/* Chat Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-bold text-white">Groq AI Chief of Staff (LLaMA 3.3 70B)</span>
              </div>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                Direct Line: Hafiz Ahmad Raza
              </span>
            </div>

            {/* Chat Feed */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3.5 text-xs">
              {messages.map((m, i) => {
                const isAssistant = m.role === 'assistant';
                return (
                  <div
                    key={i}
                    className={`flex gap-2.5 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAssistant && (
                      <div className="w-7 h-7 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 flex items-center justify-center shrink-0 mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed text-[11.5px] ${
                        isAssistant
                          ? 'bg-slate-950 border border-slate-800 text-slate-100 rounded-tl-sm'
                          : 'bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 font-semibold rounded-tr-sm'
                      }`}
                    >
                      <p className="whitespace-pre-line">{m.text}</p>
                      <span className="block text-[9px] text-slate-400 mt-1 text-right">
                        {m.timestamp}
                      </span>
                    </div>

                    {!isAssistant && (
                      <div className="w-7 h-7 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5 font-black text-xs">
                        AR
                      </div>
                    )}
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-2 text-slate-400 text-xs py-1">
                  <div className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center">
                    <Zap className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <span className="italic text-[11px]">Assistant is synthesizing intelligence...</span>
                </div>
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-1 pb-2 flex items-center gap-1.5 overflow-x-auto text-[10.5px]">
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(p)}
                  disabled={loading}
                  className="px-2.5 py-1 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-2 bg-slate-950 rounded-2xl border border-slate-800 flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Instruct your AI Assistant (e.g. 'Show me hot leads', 'Fix availability')..."
                disabled={loading}
                className="flex-1 bg-transparent px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-3 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

          </div>
        </div>

        {/* Right Column: Key Integrations & Availability Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          <form onSubmit={handleSaveControlSettings} className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
                <Key className="w-4 h-4 text-cyan-400" />
                WhatsApp AI Agent & Meeting Settings
              </h3>
            </div>

            {/* WhatsApp AI Agent API Key */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  WhatsApp AI Agent API Key
                </label>
                {settingsData?.whatsapp_ai_agent_api_key_configured ? (
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-mono">
                    Active ({settingsData.whatsapp_ai_agent_api_key_masked})
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500 font-mono">Not Set</span>
                )}
              </div>
              <div className="relative">
                <input
                  type={showWaAgentKey ? "text" : "password"}
                  value={waAgentKey}
                  onChange={(e) => setWaAgentKey(e.target.value)}
                  placeholder="Paste your WhatsApp AI Agent API key (gsk_...)"
                  autoComplete="new-password"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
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
              <p className="text-[10px] text-slate-400">
                <span className="text-cyan-400 font-semibold">Unified Integration:</span> Connects your personal WhatsApp AI Agent and automatically powers the website live customer AI Chatbot.
              </p>
            </div>

            {/* Owner Availability */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                Google Meet Client Availability
              </label>
              <input
                type="text"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                placeholder="e.g. Monday - Friday, 10:00 AM - 6:00 PM EST"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* Google Meet Link */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                Default Google Meet URL
              </label>
              <input
                type="url"
                value={meetLink}
                onChange={(e) => setMeetLink(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
            >
              {savingSettings ? 'Saving Settings...' : 'Save Executive Settings'}
            </button>
          </form>

          {/* Quick Intelligence Summary Box */}
          <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3 text-xs">
            <h4 className="font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Automated Customer Attraction Pipeline
            </h4>
            <p className="text-slate-400 text-[11.5px] leading-relaxed">
              When the Google Maps Agent finds businesses without websites, it queues them for WhatsApp outreach. 
              The Groq pitch includes your <strong>HAR Web Solutions portfolio link</strong>. 
              When prospects land on your site, the <strong>Live Customer Chatbot</strong> greets them with their existing context and guides them to book a <strong>Google Meet</strong> with you.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

