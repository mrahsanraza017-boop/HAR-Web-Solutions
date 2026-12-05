import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  PhoneCall, 
  Sparkles, 
  RefreshCw, 
  Play, 
  Smartphone, 
  Phone, 
  ExternalLink, 
  Clock, 
  ShieldCheck, 
  Sliders, 
  Copy, 
  Check,
  Bot,
  User,
  Zap,
  CornerDownLeft,
  Trash2,
  Wand2,
  ArrowRight
} from 'lucide-react';
import { 
  fetchWhatsAppStats, 
  fetchProspects, 
  verifyWhatsAppNumber, 
  verifyAllWhatsAppNumbers, 
  previewWhatsAppPitch, 
  sendWhatsAppMessage, 
  startWhatsAppCampaign, 
  fetchWhatsAppSettings, 
  updateWhatsAppSettings,
  sendGroqChatReply,
  generateGroqPitch
} from '../api';

export default function WhatsAppOutreach({ onSelectProspect }) {
  const [stats, setStats] = useState(null);
  const [prospects, setProspects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [verifyingAll, setVerifyingAll] = useState(false);
  const [campaignRunning, setCampaignRunning] = useState(false);
  const [campaignDelay, setCampaignDelay] = useState(8);
  const [selectedLead, setSelectedLead] = useState(null);
  const [pitchPreview, setPitchPreview] = useState(null);
  const [customMsg, setCustomMsg] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoOutreach, setAutoOutreach] = useState(false);

  // Right Panel Sub-tab ('pitch' | 'chatbot')
  const [rightTab, setRightTab] = useState('pitch');

  // Groq AI Pitch generation state
  const [generatingPitch, setGeneratingPitch] = useState(false);
  const [pitchStyle, setPitchStyle] = useState('consultative');

  // Groq AI Chatbot Simulator state
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: "👋 Hi! I'm your Groq-powered AI WhatsApp Sales Consultant.\n\nSelect any business on the left, then click an objection below or type any message as the customer to see how I close leads into website preview meetings!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatBottomRef = useRef(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, leadsData, settingsData] = await Promise.all([
        fetchWhatsAppStats(),
        fetchProspects({ page: 1, page_size: 100, qualified_only: true }),
        fetchWhatsAppSettings()
      ]);
      setStats(statsData && typeof statsData === 'object' ? statsData : null);
      const items = Array.isArray(leadsData?.items) ? leadsData.items : [];
      setProspects(items);
      setAutoOutreach(Boolean(settingsData?.whatsapp_auto_outreach));

      // Auto-select first lead if none selected
      if (!selectedLead && items.length > 0) {
        handleOpenPreview(items[0].id, items);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(() => {
      fetchWhatsAppStats().then(setStats).catch(() => {});
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  const handleVerifyAll = async () => {
    setVerifyingAll(true);
    try {
      await verifyAllWhatsAppNumbers();
      await loadData();
    } catch (e) {
      alert("Error during verification: " + e.message);
    } finally {
      setVerifyingAll(false);
    }
  };

  const handleVerifySingle = async (bizId) => {
    try {
      await verifyWhatsAppNumber(bizId);
      await loadData();
      if (selectedLead && selectedLead.id === bizId) {
        handleOpenPreview(bizId);
      }
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const handleOpenPreview = async (bizId, leadList = null) => {
    try {
      const data = await previewWhatsAppPitch(bizId);
      setPitchPreview(data);
      setCustomMsg(data.message_text);
      const list = leadList || prospects;
      const lead = list.find(p => p.id === bizId);
      setSelectedLead(lead || null);
    } catch (e) {
      console.error("Error previewing pitch: ", e);
    }
  };

  const handleSendMessage = async () => {
    if (!pitchPreview) return;
    setSendingMsg(true);
    try {
      await sendWhatsAppMessage(pitchPreview.business_id, customMsg);
      await loadData();
      const updated = await previewWhatsAppPitch(pitchPreview.business_id);
      setPitchPreview(updated);
      alert("WhatsApp message processed successfully!");
    } catch (e) {
      alert("Failed to send: " + e.message);
    } finally {
      setSendingMsg(false);
    }
  };

  const handleGenerateGroqPitch = async (style = pitchStyle) => {
    if (!selectedLead) {
      alert("Please select a business from the table first.");
      return;
    }
    setGeneratingPitch(true);
    try {
      const res = await generateGroqPitch({
        business_id: selectedLead.id,
        pitch_style: style
      });
      if (res.success && res.pitch) {
        setCustomMsg(res.pitch);
      } else {
        alert(res.pitch || "Failed to generate pitch with Groq.");
      }
    } catch (e) {
      alert("Groq generation failed: " + e.message + "\nCheck your Groq API key in Settings.");
    } finally {
      setGeneratingPitch(false);
    }
  };

  const handleSendChatMessage = async (overrideText = null) => {
    const textToSend = (overrideText !== null ? overrideText : chatInput).trim();
    if (!textToSend || chatLoading) return;

    const userEntry = {
      role: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...chatMessages, userEntry];
    setChatMessages(newHistory);
    if (!overrideText) setChatInput('');
    setChatLoading(true);

    try {
      const res = await sendGroqChatReply({
        business_id: selectedLead ? selectedLead.id : null,
        incoming_message: textToSend,
        conversation_history: newHistory.map(m => ({
          role: m.role,
          content: m.text
        }))
      });

      if (res.success) {
        setChatMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: res.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        setChatMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: `⚠️ Groq Notice: ${res.reply}\nPlease configure your Groq API key in Settings.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (e) {
      setChatMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: `⚠️ Groq Chatbot Error: ${e.message}. (Ensure your Groq API key is valid in Settings)`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleStartCampaign = async () => {
    if (!window.confirm(`Start automated WhatsApp outreach campaign for all verified prospects with a ${campaignDelay}s delay between contacts?`)) return;
    setCampaignRunning(true);
    try {
      await startWhatsAppCampaign({ delay_seconds: Number(campaignDelay), limit: 100 });
      alert("WhatsApp automated campaign launched in background! Messages will be dispatched steadily.");
      setTimeout(loadData, 2000);
    } catch (e) {
      alert("Error starting campaign: " + e.message);
    } finally {
      setCampaignRunning(false);
    }
  };

  const handleToggleAuto = async () => {
    const newVal = !autoOutreach;
    setAutoOutreach(newVal);
    try {
      await updateWhatsAppSettings({ whatsapp_auto_outreach: newVal });
    } catch (e) {
      setAutoOutreach(!newVal);
      alert("Error saving setting: " + e.message);
    }
  };

  const filteredProspects = (Array.isArray(prospects) ? prospects : []).filter(p => {
    if (filterStatus === 'VERIFIED' && p.whatsapp_status !== 'WHATSAPP_VERIFIED') return false;
    if (filterStatus === 'SENT' && p.whatsapp_status !== 'MESSAGE_SENT') return false;
    if (filterStatus === 'PENDING' && (p.whatsapp_status === 'MESSAGE_SENT' || p.whatsapp_status === 'INVALID_PHONE')) return false;
    if (searchTerm) {
      const s = searchTerm.toLowerCase();
      return (p.name || '').toLowerCase().includes(s) || (p.city || '').toLowerCase().includes(s) || (p.phone || '').includes(s);
    }
    return true;
  });

  const objectionPrompts = [
    { label: "💰 How much does a website cost?", text: "How much does a website usually cost with you guys? We don't have a huge budget." },
    { label: "📱 We already have a Facebook page", text: "We already have an active Facebook and Instagram page. Why would we need a separate website?" },
    { label: "👥 Word-of-mouth is enough", text: "We get most of our clients through word of mouth and referrals. Not sure if we really need a website." },
    { label: "🖼️ Can I see your past work?", text: "Can you send me some examples of websites you've built for businesses like ours?" },
    { label: "⏳ Too busy right now", text: "We're completely booked out for the next few months right now. Maybe check back next year." }
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <MessageSquare className="w-6 h-6" />
            </span>
            WhatsApp Automation & Groq AI Agent
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Validate phone numbers, compose tailored website proposals with Groq LLM, and let the Groq AI Chatbot handle live objection responses.
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleToggleAuto}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              autoOutreach 
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-500/10' 
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
            title="Automatically dispatch personalized WhatsApp message immediately upon discovering a qualified lead"
          >
            <span className={`w-2 h-2 rounded-full ${autoOutreach ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
            Auto-Contact on Discovery: {autoOutreach ? 'ON' : 'OFF'}
          </button>

          <button
            onClick={handleVerifyAll}
            disabled={verifyingAll}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <ShieldCheck className={`w-3.5 h-3.5 text-teal-400 ${verifyingAll ? 'animate-spin' : ''}`} />
            {verifyingAll ? 'Verifying Numbers...' : 'Verify All Numbers'}
          </button>

          <button
            onClick={handleStartCampaign}
            disabled={campaignRunning}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            Launch Outreach Campaign
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Smartphone className="w-3.5 h-3.5 text-blue-400" /> Total Qualified
          </p>
          <p className="text-xl font-black text-white mt-1">{stats?.total_qualified || 0}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Phone Formatted
          </p>
          <p className="text-xl font-black text-emerald-400 mt-1">{stats?.phone_valid || 0}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5 text-teal-400" /> WhatsApp Verified
          </p>
          <p className="text-xl font-black text-teal-300 mt-1">{stats?.verified_on_whatsapp || 0}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Send className="w-3.5 h-3.5 text-cyan-400" /> Messages Sent
          </p>
          <p className="text-xl font-black text-cyan-400 mt-1">{stats?.messages_sent || 0}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" /> Groq AI Engine
          </p>
          <p className="text-xl font-black text-amber-300 mt-1">Llama 3.3</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-red-400" /> Invalid/Missing
          </p>
          <p className="text-xl font-black text-red-400 mt-1">{stats?.invalid_phone || 0}</p>
        </div>
      </div>

      {/* Main Grid: Prospects Table (7 cols) & Tabbed Outreach/Chatbot Panel (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Prospects List (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            
            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {[
                  { id: 'ALL', label: 'All Qualified' },
                  { id: 'VERIFIED', label: '🟢 WhatsApp Ready' },
                  { id: 'SENT', label: '💬 Contacted' },
                  { id: 'PENDING', label: '⏳ Pending' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setFilterStatus(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      filterStatus === tab.id
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'text-slate-400 hover:text-white bg-slate-800/40 border border-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Filter by name, city, phone..."
                className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Prospects Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="text-[11px] font-semibold text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="pb-2.5">Business & Niche</th>
                    <th className="pb-2.5">Location</th>
                    <th className="pb-2.5">Phone (E.164)</th>
                    <th className="pb-2.5">WhatsApp Status</th>
                    <th className="pb-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredProspects.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-500">
                        No businesses found matching this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredProspects.map(biz => {
                      const isSelected = selectedLead?.id === biz.id;
                      return (
                        <tr 
                          key={biz.id}
                          className={`hover:bg-slate-800/40 transition-colors ${isSelected ? 'bg-emerald-950/20' : ''}`}
                        >
                          <td className="py-3 pr-2">
                            <button
                              onClick={() => {
                                handleOpenPreview(biz.id);
                                if (onSelectProspect) onSelectProspect(biz);
                              }}
                              className="font-bold text-white hover:text-emerald-400 text-left line-clamp-1 cursor-pointer"
                            >
                              {biz.name}
                            </button>
                            <span className="text-[10px] text-emerald-400/80 font-medium">
                              {biz.category_name}
                            </span>
                          </td>

                          <td className="py-3 pr-2 text-slate-400 whitespace-nowrap">
                            {biz.city}, {biz.country_code}
                          </td>

                          <td className="py-3 pr-2 whitespace-nowrap">
                            {biz.phone_e164 ? (
                              <span className="font-mono text-slate-200">{biz.phone_e164}</span>
                            ) : biz.phone ? (
                              <span className="font-mono text-slate-400">{biz.phone}</span>
                            ) : (
                              <span className="text-slate-500 italic">No phone</span>
                            )}
                            {biz.phone_line_type && biz.phone_line_type !== 'UNKNOWN' && (
                              <span className="block text-[9px] text-slate-500 uppercase">
                                {biz.phone_line_type}
                              </span>
                            )}
                          </td>

                          <td className="py-3 pr-2 whitespace-nowrap">
                            {biz.whatsapp_status === 'MESSAGE_SENT' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                <CheckCircle2 className="w-3 h-3" /> Contacted
                              </span>
                            ) : biz.whatsapp_status === 'WHATSAPP_VERIFIED' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                <CheckCircle2 className="w-3 h-3" /> Verified
                              </span>
                            ) : biz.whatsapp_status === 'LANDLINE_FIXED' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                <Phone className="w-3 h-3" /> Landline
                              </span>
                            ) : biz.whatsapp_status === 'INVALID_PHONE' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                                <AlertCircle className="w-3 h-3" /> Invalid
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                                <Clock className="w-3 h-3" /> Unverified
                              </span>
                            )}
                          </td>

                          <td className="py-3 text-right whitespace-nowrap space-x-1.5">
                            {biz.google_maps_url && (
                              <a
                                href={biz.google_maps_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-[11px] font-semibold border border-sky-500/30"
                                title="Open exact Google Maps profile"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Maps
                              </a>
                            )}
                            <button
                              onClick={() => handleVerifySingle(biz.id)}
                              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold border border-slate-700 cursor-pointer"
                              title="Verify phone & WhatsApp readiness"
                            >
                              Verify
                            </button>
                            <button
                              onClick={() => handleOpenPreview(biz.id)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                              title="Open tailored WhatsApp pitch preview"
                            >
                              Pitch
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </div>

        {/* Right Column: Tabbed Pitch Composer & Groq AI Chatbot Simulator (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 sticky top-4">
            
            {/* Header with Sub-tabs */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setRightTab('pitch')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    rightTab === 'pitch'
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Pitch Composer
                </button>
                <button
                  onClick={() => setRightTab('chatbot')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    rightTab === 'chatbot'
                      ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-sm shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Bot className="w-3.5 h-3.5" />
                  Groq Chatbot
                </button>
              </div>

              {selectedLead && (
                <div className="flex items-center gap-1.5">
                  {selectedLead.google_maps_url && (
                    <a
                      href={selectedLead.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[10px] font-semibold"
                      title="Open exact Google Maps profile"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Maps
                    </a>
                  )}
                  <span className="text-[10px] font-mono px-2 py-1 rounded bg-slate-800 text-emerald-400 border border-slate-700 max-w-[130px] truncate" title={selectedLead.name}>
                    {selectedLead.name}
                  </span>
                </div>
              )}
            </div>

            {/* TAB 1: Pitch Composer */}
            {rightTab === 'pitch' && (
              <div className="space-y-4">
                {pitchPreview ? (
                  <>
                    {/* Groq Dynamic AI Generator Bar */}
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-slate-300 flex items-center gap-1.5">
                          <Wand2 className="w-3.5 h-3.5 text-cyan-400" />
                          Generate Proposal with Groq AI
                        </span>
                        <div className="flex items-center gap-1">
                          {[
                            { id: 'consultative', label: 'Consultative' },
                            { id: 'direct_roi', label: 'Direct ROI' },
                            { id: 'competitive', label: 'Competitive' }
                          ].map(s => (
                            <button
                              key={s.id}
                              onClick={() => {
                                setPitchStyle(s.id);
                                handleGenerateGroqPitch(s.id);
                              }}
                              disabled={generatingPitch}
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer transition-colors ${
                                pitchStyle === s.id
                                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                                  : 'text-slate-400 hover:text-white bg-slate-900 border border-slate-800'
                              }`}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => handleGenerateGroqPitch(pitchStyle)}
                        disabled={generatingPitch}
                        className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-cyan-300 text-xs font-semibold border border-cyan-500/20 cursor-pointer disabled:opacity-50"
                      >
                        <Zap className={`w-3.5 h-3.5 text-cyan-400 ${generatingPitch ? 'animate-spin' : ''}`} />
                        {generatingPitch ? 'Writing Custom Proposal with Groq...' : 'Re-Write Pitch with Groq LLM'}
                      </button>
                    </div>

                    {/* WhatsApp Message Draft Area */}
                    <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2 relative">
                      <div className="flex items-center justify-between text-[11px] text-emerald-400 font-mono">
                        <span>WhatsApp Pitch Draft</span>
                        <span className="text-[10px] text-slate-500">{pitchPreview.phone_e164 || 'No Phone'}</span>
                      </div>

                      <textarea
                        rows="9"
                        value={customMsg}
                        onChange={e => setCustomMsg(e.target.value)}
                        className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 font-sans leading-relaxed resize-none"
                        placeholder="Enter custom proposal message..."
                      />

                      <div className="text-[10px] text-slate-500 flex items-center justify-between">
                        <span>{customMsg.length} characters</span>
                        <span>Direct WhatsApp Format</span>
                      </div>
                    </div>

                    {/* Dispatch Controls */}
                    <div className="space-y-2">
                      <button
                        onClick={handleSendMessage}
                        disabled={sendingMsg}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Send className={`w-3.5 h-3.5 ${sendingMsg ? 'animate-spin' : ''}`} />
                        {sendingMsg ? 'Sending Message...' : 'Send WhatsApp Message via API'}
                      </button>

                      {pitchPreview.wa_link && (
                        <a
                          href={pitchPreview.wa_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open in WhatsApp Web (1-Click)
                        </a>
                      )}

                      {pitchPreview.wa_link && (
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(pitchPreview.wa_link);
                            setCopiedLink(true);
                            setTimeout(() => setCopiedLink(false), 2000);
                          }}
                          className="w-full flex items-center justify-center gap-1.5 py-1.5 text-[11px] text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                        >
                          {copiedLink ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          {copiedLink ? 'Copied wa.me link!' : 'Copy wa.me link to clipboard'}
                        </button>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="py-16 text-center text-slate-500 space-y-2">
                    <MessageSquare className="w-8 h-8 mx-auto text-slate-600" />
                    <p className="text-xs">Select any prospect from the table and click <strong>"Pitch"</strong> to compose proposals.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: Groq AI Sales Chatbot Simulator */}
            {rightTab === 'chatbot' && (
              <div className="space-y-3">
                {/* Simulator Context Bar */}
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <Bot className="w-4 h-4 text-cyan-400" />
                    <span>Lead: <strong>{selectedLead ? selectedLead.name : 'Sample Trade Business'}</strong></span>
                  </div>
                  <button
                    onClick={() => setChatMessages([
                      {
                        role: 'assistant',
                        text: "Conversation reset. Ask any objection or test how Groq AI handles customer replies!",
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                      }
                    ])}
                    className="text-[10px] text-slate-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer"
                    title="Reset chat history"
                  >
                    <Trash2 className="w-3 h-3" /> Clear
                  </button>
                </div>

                {/* Chat Feed */}
                <div className="h-[280px] overflow-y-auto p-3 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                  {chatMessages.map((msg, idx) => {
                    const isAssistant = msg.role === 'assistant';
                    return (
                      <div
                        key={idx}
                        className={`flex gap-2.5 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                      >
                        {isAssistant && (
                          <div className="w-6 h-6 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-300 flex items-center justify-center shrink-0 mt-0.5">
                            <Bot className="w-3.5 h-3.5" />
                          </div>
                        )}
                        <div
                          className={`max-w-[85%] rounded-2xl p-3 leading-relaxed ${
                            isAssistant
                              ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-sm'
                              : 'bg-emerald-600 text-white rounded-tr-sm'
                          }`}
                        >
                          <p className="whitespace-pre-line text-[11.5px]">{msg.text}</p>
                          <div className="flex items-center justify-between gap-3 mt-1.5 pt-1 border-t border-slate-800/50 text-[9px] text-slate-400">
                            <span>{msg.timestamp}</span>
                            {isAssistant && idx > 0 && (
                              <button
                                onClick={() => {
                                  setCustomMsg(msg.text);
                                  setRightTab('pitch');
                                }}
                                className="text-cyan-400 hover:underline cursor-pointer flex items-center gap-1"
                              >
                                Use in Pitch <ArrowRight className="w-2.5 h-2.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        {!isAssistant && (
                          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                            <User className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                  {chatLoading && (
                    <div className="flex items-center gap-2 text-slate-400 text-xs py-1">
                      <div className="w-6 h-6 rounded-lg bg-teal-500/20 border border-teal-500/40 text-teal-300 flex items-center justify-center shrink-0">
                        <Zap className="w-3.5 h-3.5 animate-spin" />
                      </div>
                      <span className="italic text-[11px]">Groq AI is typing response...</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Objection Suggestion Chips */}
                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                    Test Customer Objections:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {objectionPrompts.map((obj, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendChatMessage(obj.text)}
                        disabled={chatLoading}
                        className="px-2 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10.5px] text-slate-300 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors disabled:opacity-50"
                      >
                        {obj.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Input */}
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    handleSendChatMessage();
                  }}
                  className="flex items-center gap-2 pt-1"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Type prospect message or objection..."
                    disabled={chatLoading}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !chatInput.trim()}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 text-white text-xs font-bold shadow-md shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}

            {/* Campaign Config Helper */}
            <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-2">
              <div className="flex items-center justify-between">
                <span>Anti-Spam Delay Between Contacts:</span>
                <span className="font-mono text-emerald-400 font-bold">{campaignDelay}s</span>
              </div>
              <input
                type="range"
                min="3"
                max="30"
                value={campaignDelay}
                onChange={e => setCampaignDelay(e.target.value)}
                className="w-full accent-emerald-500"
              />
              <p className="text-[10px] text-slate-500">
                A 5–15 second pause between contacts protects your WhatsApp business sender reputation.
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
