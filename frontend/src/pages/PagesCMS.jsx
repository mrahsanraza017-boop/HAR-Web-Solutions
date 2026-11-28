import React, { useState, useEffect } from 'react';
import { 
  fetchAllPagesContent, 
  updatePageContent 
} from '../api';
import { 
  Layers, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Home, 
  Globe2, 
  Briefcase, 
  Star, 
  User, 
  Mail, 
  Settings,
  Sparkles,
  ShieldCheck,
  Database
} from 'lucide-react';

export default function PagesCMS() {
  const [pagesData, setPagesData] = useState({});
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  // Form states for the currently active tab
  const [currentTitle, setCurrentTitle] = useState('');
  const [currentSubtitle, setCurrentSubtitle] = useState('');
  const [currentContent, setCurrentContent] = useState({});

  const tabList = [
    { key: 'home', label: 'Home Page', icon: Home, desc: 'Hero headline, capability pillars & why choose us' },
    { key: 'services', label: 'Services Page', icon: Globe2, desc: 'Commercial packages, $80 starter pricing & bundle calculator' },
    { key: 'projects', label: 'Projects Page', icon: Briefcase, desc: 'Portfolio showcases, video previews & filter tags' },
    { key: 'reviews', label: 'Reviews Page', icon: Star, desc: 'Client testimonials, verified badges & ratings' },
    { key: 'about', label: 'About Founder', icon: User, desc: 'Hafiz Ahmad Raza biography, vision & key metrics' },
    { key: 'contact', label: 'Contact & Meet', icon: Mail, desc: 'Inquiry details, Google Meet consultation & channels' },
    { key: 'global', label: 'Global Brand Info', icon: Settings, desc: 'HAR Web Solutions identity, founder titles & meet link' },
  ];

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchAllPagesContent();
      setPagesData(data || {});
      if (data && data[activeTab]) {
        setCurrentTitle(data[activeTab].title || '');
        setCurrentSubtitle(data[activeTab].subtitle || '');
        setCurrentContent(data[activeTab].content || {});
      }
    } catch (err) {
      console.error('Failed to load page contents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Whenever user switches tab, populate form with that page's data
  const handleSelectTab = (key) => {
    setActiveTab(key);
    setStatusMessage(null);
    const p = pagesData[key];
    if (p) {
      setCurrentTitle(p.title || '');
      setCurrentSubtitle(p.subtitle || '');
      setCurrentContent(p.content || {});
    } else {
      setCurrentTitle('');
      setCurrentSubtitle('');
      setCurrentContent({});
    }
  };

  const handleFieldChange = (fieldKey, value) => {
    setCurrentContent(prev => ({
      ...prev,
      [fieldKey]: value
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await updatePageContent(activeTab, {
        title: currentTitle,
        subtitle: currentSubtitle,
        content: currentContent
      });

      // Update local state
      setPagesData(prev => ({
        ...prev,
        [activeTab]: {
          ...(prev[activeTab] || {}),
          title: currentTitle,
          subtitle: currentSubtitle,
          content: currentContent,
          updated_at: new Date().toISOString()
        }
      }));

      setStatusMessage({
        type: 'success',
        text: `Page "${tabList.find(t => t.key === activeTab)?.label}" saved permanently to local SQLite database!`
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: `Save failed: ${err.message}`
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-xs font-semibold mb-3">
            <Database className="w-3.5 h-3.5" />
            <span>100% Secured Local SQLite CMS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            All Pages Content CMS
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Live editable content editor for every public website page. All edits persist permanently in your local, encrypted SQLite database.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={loadData}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reload</span>
          </button>
        </div>
      </div>

      {/* Status Alert Toast */}
      {statusMessage && (
        <div className={`p-4 rounded-2xl border flex items-center gap-3 text-xs font-semibold transition-all ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300' 
            : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" /> : <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main CMS Layout: Navigation Tabs (Left) + Form Editor (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Tab Selector */}
        <div className="space-y-2 lg:col-span-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2 mb-2">
            Editable Pages ({tabList.length})
          </p>
          {tabList.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => handleSelectTab(tab.key)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                  isActive
                    ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
                    : 'bg-slate-900/80 border-slate-800/80 text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                }`}
              >
                <div className={`p-2 rounded-xl shrink-0 ${
                  isActive ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-xs text-white flex items-center gap-1.5">
                    {tab.label}
                  </div>
                  <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                    {tab.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Dynamic Content Editor */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <span>Editing: {tabList.find(t => t.key === activeTab)?.label}</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Changes update the live public website and are saved in local SQLite.
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-blue-600/25 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>

            {/* Core Page Metadata: Title & Subtitle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  Page Main Title / Headline
                </label>
                <input
                  type="text"
                  value={currentTitle}
                  onChange={(e) => setCurrentTitle(e.target.value)}
                  placeholder="e.g. HAR Web Solutions"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  Page Subtitle / Tagline
                </label>
                <input
                  type="text"
                  value={currentSubtitle}
                  onChange={(e) => setCurrentSubtitle(e.target.value)}
                  placeholder="e.g. Enterprise AI & Digital Architecture"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-medium focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Specific Fields depending on activeTab */}
            <div className="pt-2 border-t border-slate-800/80 space-y-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Page Content Details & Copy
              </h3>

              {/* HOME PAGE FIELDS */}
              {activeTab === 'home' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Hero Badge Pill</label>
                    <input
                      type="text"
                      value={currentContent.hero_badge || ''}
                      onChange={(e) => handleFieldChange('hero_badge', e.target.value)}
                      placeholder="e.g. Next-Gen Web & AI Engineering"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Hero Description Paragraph</label>
                    <textarea
                      rows={3}
                      value={currentContent.hero_desc || ''}
                      onChange={(e) => handleFieldChange('hero_desc', e.target.value)}
                      placeholder="Describe the company's core offering..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Why Choose Us Headline</label>
                    <input
                      type="text"
                      value={currentContent.why_choose_us_headline || ''}
                      onChange={(e) => handleFieldChange('why_choose_us_headline', e.target.value)}
                      placeholder="e.g. Why Global Businesses Choose HAR Web Solutions"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>
                </div>
              )}

              {/* SERVICES PAGE FIELDS */}
              {activeTab === 'services' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Commercial Pricing Notice</label>
                    <input
                      type="text"
                      value={currentContent.pricing_notice || ''}
                      onChange={(e) => handleFieldChange('pricing_notice', e.target.value)}
                      placeholder="e.g. Starting from $80 • Transparent & Scalable • All Plans Exclude Hosting"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Bundle Discount Callout</label>
                    <input
                      type="text"
                      value={currentContent.bundle_badge || ''}
                      onChange={(e) => handleFieldChange('bundle_badge', e.target.value)}
                      placeholder="e.g. Combine 2 services: Save 10% | Combine 3: Save 15% | All 4: Save 25%"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Services Intro Paragraph</label>
                    <textarea
                      rows={3}
                      value={currentContent.services_intro || ''}
                      onChange={(e) => handleFieldChange('services_intro', e.target.value)}
                      placeholder="Explain your service philosophy and delivery guarantees..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>
                </div>
              )}

              {/* PROJECTS PAGE FIELDS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Live Mockup & Demo Notice</label>
                    <input
                      type="text"
                      value={currentContent.preview_notice || ''}
                      onChange={(e) => handleFieldChange('preview_notice', e.target.value)}
                      placeholder="e.g. Click 'Live Preview' on any project to explore interactive sandbox prototypes"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Portfolio Mission Summary</label>
                    <textarea
                      rows={3}
                      value={currentContent.projects_intro || ''}
                      onChange={(e) => handleFieldChange('projects_intro', e.target.value)}
                      placeholder="Summary of completed projects and engineering standards..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>
                </div>
              )}

              {/* REVIEWS PAGE FIELDS */}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Average Rating Display</label>
                      <input
                        type="text"
                        value={currentContent.avg_rating || ''}
                        onChange={(e) => handleFieldChange('avg_rating', e.target.value)}
                        placeholder="e.g. 5.0 / 5.0"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Total Verified Reviews</label>
                      <input
                        type="text"
                        value={currentContent.total_reviews_count || ''}
                        onChange={(e) => handleFieldChange('total_reviews_count', e.target.value)}
                        placeholder="e.g. 100% Client Satisfaction"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ABOUT FOUNDER FIELDS */}
              {activeTab === 'about' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Founder Name</label>
                      <input
                        type="text"
                        value={currentContent.founder_name || ''}
                        onChange={(e) => handleFieldChange('founder_name', e.target.value)}
                        placeholder="e.g. Hafiz Ahmad Raza"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Founder Titles & Roles</label>
                      <input
                        type="text"
                        value={currentContent.founder_titles || ''}
                        onChange={(e) => handleFieldChange('founder_titles', e.target.value)}
                        placeholder="e.g. AI Architect & Lead Full-Stack Engineer"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Biography Paragraph 1</label>
                    <textarea
                      rows={3}
                      value={currentContent.bio_paragraph_1 || ''}
                      onChange={(e) => handleFieldChange('bio_paragraph_1', e.target.value)}
                      placeholder="Founder story and background..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Biography Paragraph 2</label>
                    <textarea
                      rows={3}
                      value={currentContent.bio_paragraph_2 || ''}
                      onChange={(e) => handleFieldChange('bio_paragraph_2', e.target.value)}
                      placeholder="Technical philosophy and client focus..."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300">Experience</label>
                      <input
                        type="text"
                        value={currentContent.years_experience || ''}
                        onChange={(e) => handleFieldChange('years_experience', e.target.value)}
                        placeholder="6+ Years"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300">Projects</label>
                      <input
                        type="text"
                        value={currentContent.projects_completed || ''}
                        onChange={(e) => handleFieldChange('projects_completed', e.target.value)}
                        placeholder="120+"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300">Countries</label>
                      <input
                        type="text"
                        value={currentContent.countries_served || ''}
                        onChange={(e) => handleFieldChange('countries_served', e.target.value)}
                        placeholder="15+ Countries"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-slate-300">Satisfaction</label>
                      <input
                        type="text"
                        value={currentContent.client_satisfaction || ''}
                        onChange={(e) => handleFieldChange('client_satisfaction', e.target.value)}
                        placeholder="99.4%"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* CONTACT PAGE FIELDS */}
              {activeTab === 'contact' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Direct Support Email</label>
                      <input
                        type="email"
                        value={currentContent.direct_email || ''}
                        onChange={(e) => handleFieldChange('direct_email', e.target.value)}
                        placeholder="support@harwebsolutions.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Direct Phone / WhatsApp</label>
                      <input
                        type="text"
                        value={currentContent.direct_phone || ''}
                        onChange={(e) => handleFieldChange('direct_phone', e.target.value)}
                        placeholder="+92 300 1234567"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Google Meet Consultation Headline</label>
                    <input
                      type="text"
                      value={currentContent.meet_headline || ''}
                      onChange={(e) => handleFieldChange('meet_headline', e.target.value)}
                      placeholder="e.g. Schedule a 1-on-1 Google Meet Consultation with Hafiz Ahmad Raza"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>
                </div>
              )}

              {/* GLOBAL BRAND SETTINGS */}
              {activeTab === 'global' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Company Brand Name</label>
                      <input
                        type="text"
                        value={currentContent.business_name || ''}
                        onChange={(e) => handleFieldChange('business_name', e.target.value)}
                        placeholder="HAR Web Solutions"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-bold text-blue-400"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-300">Google Meet Permanent Link</label>
                      <input
                        type="url"
                        value={currentContent.google_meet_link || ''}
                        onChange={(e) => handleFieldChange('google_meet_link', e.target.value)}
                        placeholder="https://meet.google.com/wdw-gpfr-bez"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs text-orange-400 font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-300">Footer Tagline / Disclaimer</label>
                    <input
                      type="text"
                      value={currentContent.footer_tagline || ''}
                      onChange={(e) => handleFieldChange('footer_tagline', e.target.value)}
                      placeholder="All web development packages exclude third-party hosting. Clients choose their own hosting provider."
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>
                </div>
              )}

            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 hover:from-blue-500 hover:to-indigo-400 text-white text-xs font-black shadow-xl shadow-blue-600/30 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Changes to SQLite...' : 'Save & Publish to Live Website'}</span>
              </button>
            </div>

          </form>
        </div>

      </div>

    </div>
  );
}