import React, { useState } from 'react';
import { 
  X, 
  MapPin, 
  Phone, 
  Mail, 
  ExternalLink, 
  ShieldCheck, 
  Sparkles, 
  Star, 
  AlertCircle,
  CheckCircle,
  Copy,
  Facebook,
  Instagram,
  Linkedin,
  FileCheck2,
  TrendingUp,
  Lightbulb,
  MessageSquare,
  Send,
  Smartphone
} from 'lucide-react';
import { verifyWhatsAppNumber, previewWhatsAppPitch, sendWhatsAppMessage } from '../api';

export default function ProspectModal({ prospect, onClose }) {
  if (!prospect) return null;

  const [waLoading, setWaLoading] = useState(false);
  const [waStatus, setWaStatus] = useState(prospect.whatsapp_status || 'UNVERIFIED');
  const [pitchData, setPitchData] = useState(null);
  const [pitchMsg, setPitchMsg] = useState('');
  const [sendingWa, setSendingWa] = useState(false);

  const handleVerify = async () => {
    setWaLoading(true);
    try {
      const res = await verifyWhatsAppNumber(prospect.id);
      setWaStatus(res.whatsapp_status);
      alert(`Phone Verified: ${res.phone_e164 || res.phone} (${res.whatsapp_status})`);
    } catch (e) {
      alert("Verification error: " + e.message);
    } finally {
      setWaLoading(false);
    }
  };

  const handleLoadPitch = async () => {
    try {
      const data = await previewWhatsAppPitch(prospect.id);
      setPitchData(data);
      setPitchMsg(data.message_text);
    } catch (e) {
      alert("Error: " + e.message);
    }
  };

  const handleSendPitch = async () => {
    setSendingWa(true);
    try {
      await sendWhatsAppMessage(prospect.id, pitchMsg);
      setWaStatus('MESSAGE_SENT');
      alert("WhatsApp outreach message sent successfully!");
    } catch (e) {
      alert("Failed to send: " + e.message);
    } finally {
      setSendingWa(false);
    }
  };

  const score = prospect.lead_score || 0;
  const tier = prospect.qualification_tier || 'LOW_PRIORITY';

  // Parse JSON data if needed
  let breakdown = {};
  if (prospect.score_breakdown) {
    try {
      breakdown = typeof prospect.score_breakdown === 'string' 
        ? JSON.parse(prospect.score_breakdown) 
        : prospect.score_breakdown;
    } catch (e) {}
  }

  let oppDossier = {};
  if (prospect.opportunity_dossier) {
    try {
      oppDossier = typeof prospect.opportunity_dossier === 'string'
        ? JSON.parse(prospect.opportunity_dossier)
        : prospect.opportunity_dossier;
    } catch (e) {}
  }

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copied to clipboard!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-start justify-between bg-slate-900/60 sticky top-0 z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                {prospect.category_name}
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                prospect.website_status === 'NO_WEBSITE' 
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
              }`}>
                {(prospect.website_status || 'UNCERTAIN').replace(/_/g, ' ')}
              </span>
              <span className="text-xs text-slate-400">
                {prospect.country_name}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              {prospect.name}
            </h2>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              {prospect.address || `${prospect.city}, ${prospect.country_name}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Score Pill */}
            <div className="text-right">
              <div className="text-2xl font-black text-emerald-400 leading-none">
                {score}<span className="text-xs font-normal text-slate-500">/100</span>
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                tier === 'HIGH_PRIORITY' ? 'text-emerald-400' :
                tier === 'GOOD_PROSPECT' ? 'text-sky-400' : 'text-amber-400'
              }`}>
                {tier.replace('_', ' ')}
              </span>
            </div>

            <button 
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Quick Contact & Action Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Phone */}
            <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-750 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[10px] uppercase font-semibold text-slate-400">Phone</div>
                  <div className="text-xs font-bold text-white">
                    {prospect.phone || 'Unavailable'}
                  </div>
                </div>
              </div>
              {prospect.phone && (
                <button
                  onClick={() => copyToClipboard(prospect.phone, 'Phone number')}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700/50"
                  title="Copy Phone"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Email */}
            <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-750 flex items-center justify-between">
              <div className="flex items-center gap-3 truncate">
                <div className="p-2 rounded-xl bg-sky-500/10 text-sky-400 shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="text-[10px] uppercase font-semibold text-slate-400">Email</div>
                  <div className="text-xs font-bold text-white truncate">
                    {prospect.email || 'None publicly listed'}
                  </div>
                </div>
              </div>
              {prospect.email && (
                <button
                  onClick={() => copyToClipboard(prospect.email, 'Email address')}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700/50 shrink-0"
                  title="Copy Email"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Exact Google Maps Profile Link & Socials */}
            <div className="p-3.5 rounded-2xl bg-slate-800/40 border border-slate-750 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  {prospect.google_maps_url && (
                    <a
                      href={prospect.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold text-emerald-300 transition-colors"
                      title={prospect.google_maps_url}
                    >
                      <ExternalLink className="w-3 h-3 text-emerald-400" />
                      Open Google Maps Profile
                    </a>
                  )}
                  {prospect.facebook_url && (
                    <a
                      href={prospect.facebook_url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors"
                      title="Facebook Page"
                    >
                      <Facebook className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {prospect.instagram_url && (
                    <a
                      href={prospect.instagram_url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 transition-colors"
                      title="Instagram Profile"
                    >
                      <Instagram className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1 text-xs text-amber-400 font-bold shrink-0">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {prospect.rating} <span className="text-[10px] text-slate-400">({prospect.review_count})</span>
                </div>
              </div>
              {prospect.google_maps_url && (
                <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <a
                    href={prospect.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-mono text-sky-400 hover:text-sky-300 hover:underline truncate"
                    title={prospect.google_maps_url}
                  >
                    {prospect.google_maps_url}
                  </a>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(prospect.google_maps_url, 'Google Maps profile link')}
                    className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 shrink-0 cursor-pointer"
                    title="Copy exact Google Maps URL"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* WhatsApp Direct Outreach & Verification Panel */}
          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-500/20 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-2">
                    WhatsApp Automation & Contact
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      waStatus === 'MESSAGE_SENT' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                      waStatus === 'WHATSAPP_VERIFIED' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                      waStatus === 'LANDLINE_FIXED' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {waStatus.replace('_', ' ')}
                    </span>
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    Phone E.164: <strong className="text-slate-200">{prospect.phone_e164 || prospect.phone || 'Not provided'}</strong>
                    {prospect.phone_line_type && ` • Type: ${prospect.phone_line_type}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleVerify}
                  disabled={waLoading || !prospect.phone}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="w-3.5 h-3.5 inline mr-1 text-teal-400" />
                  {waLoading ? 'Checking...' : 'Verify Number'}
                </button>
                <button
                  onClick={handleLoadPitch}
                  disabled={!prospect.phone}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm shadow-emerald-600/30 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 inline mr-1" />
                  Compose Pitch
                </button>
              </div>
            </div>

            {/* If Pitch is loaded */}
            {pitchData && (
              <div className="space-y-3 pt-1">
                <textarea
                  rows="5"
                  value={pitchMsg}
                  onChange={e => setPitchMsg(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 font-sans leading-relaxed resize-none"
                />
                <div className="flex flex-wrap items-center gap-2 justify-end">
                  {pitchData.wa_link && (
                    <a
                      href={pitchData.wa_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold border border-slate-700 transition-colors"
                    >
                      <ExternalLink className="w-3 h-3 inline mr-1" />
                      Open WhatsApp Web (1-Click)
                    </a>
                  )}
                  <button
                    onClick={handleSendPitch}
                    disabled={sendingWa}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-3 h-3 inline mr-1" />
                    {sendingWa ? 'Sending...' : 'Send Message Now'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* AI Website Opportunity Dossier */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-800/60 to-slate-850/60 border border-slate-750 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Sparkles className="w-4 h-4" />
                AI Website Opportunity & Strategic Pitch Dossier
              </div>
              <span className="text-[10px] font-mono bg-emerald-500/15 text-emerald-300 px-2 py-0.5 rounded-full">
                Archetype: {oppDossier.website_archetype || 'Professional Service Portal'}
              </span>
            </div>

            {/* Why Needs Website */}
            <div>
              <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-1 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                1. Why does this business need a website?
              </h4>
              <p className="text-xs leading-relaxed text-slate-300">
                {oppDossier.why_needs_website || prospect.opportunity_summary || 'No custom analysis available.'}
              </p>
            </div>

            {/* Problems & Features Two-Column */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {/* Problems */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <h5 className="text-[11px] font-bold uppercase text-rose-400 tracking-wider mb-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Problems Faced Without Website
                </h5>
                <ul className="text-xs space-y-1.5 text-slate-300">
                  {(Array.isArray(oppDossier.problems_faced_without_website) ? oppDossier.problems_faced_without_website : [
                    'Invisible to organic Google searches in local metro area',
                    'High friction phone-only quote intake',
                    'Zero digital lead automation or conversion tracking'
                  ]).map((p, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-rose-400 shrink-0">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Features */}
              <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <h5 className="text-[11px] font-bold uppercase text-emerald-400 tracking-wider mb-2 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Recommended High-ROI Website Features
                </h5>
                <ul className="text-xs space-y-1.5 text-slate-300">
                  {(Array.isArray(oppDossier.recommended_features) ? oppDossier.recommended_features : [
                    'Interactive Online Quote Request Form',
                    'Before & After Portfolio Showcase',
                    'Verified Google Reviews Carousel',
                    'Mobile Click-to-Call Emergency Dispatch'
                  ]).map((f, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-400 shrink-0">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Pitch Angle */}
            {oppDossier.suggested_pitch_angle && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <div className="text-[11px] font-bold uppercase text-emerald-400 tracking-wider mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Recommended Cold Outreach Opening Angle
                </div>
                <p className="text-xs text-slate-200 italic">
                  "{oppDossier.suggested_pitch_angle}"
                </p>
              </div>
            )}
          </div>

          {/* Lead Scoring Breakdown Grid */}
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2.5 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Verified Qualification Criteria Breakdown ({score}/100)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {Object.entries(breakdown).map(([k, pts]) => (
                <div key={k} className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-400 capitalize truncate mr-2">
                    {k.replace(/_/g, ' ')}
                  </span>
                  <span className={`font-mono font-bold px-1.5 py-0.5 rounded ${
                    pts > 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-700/40 text-slate-500'
                  }`}>
                    +{pts}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Traceable Verification Evidence Audit Trail */}
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2.5 flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-sky-400" />
              Independent Verification Evidence Log ({prospect.evidence?.length || 0} signals)
            </h4>
            <div className="space-y-2">
              {(Array.isArray(prospect.evidence) ? prospect.evidence : []).map((ev, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-800/30 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[11px] text-sky-400 font-semibold">
                      [{ev.evidence_type}]
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                      ev.verification_result === 'CONFIRMED_ABSENT' 
                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                        : ev.verification_result === 'CONFIRMED_SOCIAL' 
                        ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {ev.verification_result}
                    </span>
                  </div>
                  <p className="text-slate-300 mb-1">{ev.finding}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span className="truncate max-w-sm">Query: <code className="text-slate-400">{ev.query_used}</code></span>
                    <span>{ev.created_at ? new Date(ev.created_at).toLocaleString() : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Recorded in persistent research database (ID: #{prospect.id})
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
          >
            Close View
          </button>
        </div>

      </div>
    </div>
  );
}

