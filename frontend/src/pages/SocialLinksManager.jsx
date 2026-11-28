import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  ExternalLink, 
  Linkedin, 
  Twitter, 
  Github, 
  Youtube, 
  Facebook, 
  Instagram, 
  MessageCircle, 
  Send, 
  Sparkles, 
  Palette, 
  BookOpen, 
  Video 
} from 'lucide-react';
import { fetchPortfolioSocialLinks, addPortfolioSocialLink, deletePortfolioSocialLink } from '../api';

export default function SocialLinksManager() {
  const [links, setLinks] = useState([]);
  const [urlInput, setUrlInput] = useState('');
  const [customName, setCustomName] = useState('');
  const [loading, setLoading] = useState(false);

  // Client-side detection helper for live UI preview
  const detectClientPlatform = (url) => {
    const u = url.toLowerCase();
    if (u.includes('linkedin.com')) return { name: 'LinkedIn', icon: 'linkedin' };
    if (u.includes('twitter.com') || u.includes('x.com')) return { name: 'Twitter / X', icon: 'twitter' };
    if (u.includes('github.com')) return { name: 'GitHub', icon: 'github' };
    if (u.includes('youtube.com') || u.includes('youtu.be')) return { name: 'YouTube', icon: 'youtube' };
    if (u.includes('facebook.com') || u.includes('fb.com')) return { name: 'Facebook', icon: 'facebook' };
    if (u.includes('instagram.com')) return { name: 'Instagram', icon: 'instagram' };
    if (u.includes('tiktok.com')) return { name: 'TikTok', icon: 'tiktok' };
    if (u.includes('discord.')) return { name: 'Discord', icon: 'discord' };
    if (u.includes('t.me') || u.includes('telegram.')) return { name: 'Telegram', icon: 'telegram' };
    if (u.includes('wa.me') || u.includes('whatsapp.')) return { name: 'WhatsApp', icon: 'whatsapp' };
    if (u.includes('medium.com')) return { name: 'Medium', icon: 'medium' };
    if (u.includes('dribbble.com')) return { name: 'Dribbble', icon: 'dribbble' };
    if (u.includes('behance.net')) return { name: 'Behance', icon: 'behance' };
    return { name: 'Website', icon: 'globe' };
  };

  const detected = detectClientPlatform(urlInput);

  const loadLinks = async () => {
    try {
      const data = await fetchPortfolioSocialLinks();
      setLinks(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadLinks();
  }, []);

  const handleAddLink = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setLoading(true);
    try {
      await addPortfolioSocialLink({
        url: urlInput.trim(),
        platform_name: customName.trim() || undefined
      });
      setUrlInput('');
      setCustomName('');
      loadLinks();
    } catch (err) {
      alert("Error adding link: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deletePortfolioSocialLink(id);
      loadLinks();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const renderIcon = (iconName) => {
    switch (iconName?.toLowerCase()) {
      case 'linkedin': return <Linkedin className="w-5 h-5 text-blue-400" />;
      case 'twitter': return <Twitter className="w-5 h-5 text-sky-400" />;
      case 'github': return <Github className="w-5 h-5 text-purple-400" />;
      case 'youtube': return <Youtube className="w-5 h-5 text-red-400" />;
      case 'facebook': return <Facebook className="w-5 h-5 text-blue-500" />;
      case 'instagram': return <Instagram className="w-5 h-5 text-pink-400" />;
      case 'whatsapp': return <MessageCircle className="w-5 h-5 text-emerald-400" />;
      case 'telegram': return <Send className="w-5 h-5 text-cyan-400" />;
      case 'tiktok': return <Video className="w-5 h-5 text-rose-400" />;
      default: return <Globe className="w-5 h-5 text-teal-400" />;
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Globe className="w-6 h-6" />
          </span>
          Universal Social Links & Auto-Logo Detection
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Paste any profile or channel link (LinkedIn, Twitter/X, GitHub, YouTube, TikTok, Telegram, WhatsApp, etc.). The system automatically detects the brand and assigns the official logo.
        </p>
      </div>

      {/* Add Link Form */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
        <h3 className="text-xs font-bold uppercase text-slate-300 tracking-wider flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Add Any Social Media Link
        </h3>

        <form onSubmit={handleAddLink} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            
            <div className="sm:col-span-8">
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Paste URL (Auto Logo Detection) *
              </label>
              <input
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://linkedin.com/in/... or https://x.com/... or https://github.com/..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Custom Title (Optional)
              </label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={detected.name}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
              />
            </div>

          </div>

          {/* Live Detection Badge */}
          {urlInput.trim() && (
            <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/30 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-cyan-300 font-bold">
                {renderIcon(detected.icon)}
                <span>Auto-Detected Brand: {customName || detected.name}</span>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                Logo Confirmed
              </span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !urlInput.trim()}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Detecting Brand & Adding...' : 'Add Link to Portfolio & Footer'}
          </button>
        </form>
      </div>

      {/* Active Links Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {links.map((link) => (
          <div
            key={link.id}
            className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                {renderIcon(link.platform_key || link.icon_name)}
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">{link.platform_name}</h4>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-cyan-400 hover:underline max-w-[160px] truncate block font-mono"
                >
                  {link.url}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                title="Open Link"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => handleDelete(link.id)}
                className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                title="Remove"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}

