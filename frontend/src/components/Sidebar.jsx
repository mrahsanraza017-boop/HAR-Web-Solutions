import React from 'react';
import { 
  LayoutDashboard, 
  Search, 
  Users, 
  Flame, 
  MessageSquare, 
  Globe2, 
  Layers, 
  DownloadCloud, 
  History, 
  Settings, 
  Sparkles, 
  Radio,
  Briefcase,
  Star,
  Link as LinkIcon,
  Bot,
  ExternalLink,
  Calendar,
  LogOut,
  ShieldCheck
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, agentStatus, onSwitchToPortfolio, adminUser, onAdminLogout }) {
  const leadNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'new_research', label: 'New Research', icon: Search },
    { id: 'all_prospects', label: 'All Prospects', icon: Users },
    { id: 'high_priority', label: 'High-Priority Leads', icon: Flame, badge: '80+' },
    { id: 'whatsapp_outreach', label: 'WhatsApp Outreach', icon: MessageSquare, badge: 'Groq' },
    { id: 'country_reports', label: 'Country Reports', icon: Globe2 },
    { id: 'categories', label: 'Business Niches', icon: Layers },
    { id: 'export_center', label: 'Export Center', icon: DownloadCloud },
    { id: 'research_history', label: 'Research History', icon: History }
  ];

  const portfolioCmsItems = [
    { id: 'pages_cms', label: 'All Pages Content CMS', icon: Layers, badge: 'All Pages' },
    { id: 'chat_inbox_manager', label: 'AI Chat Inquiries & Logs', icon: MessageSquare, badge: 'Saved' },
    { id: 'portfolio_cms', label: 'Packages & Services CMS', icon: Globe2, badge: '$80+' },
    { id: 'projects_manager', label: 'Projects & Video Demos', icon: Briefcase },
    { id: 'reviews_manager', label: 'Client Reviews', icon: Star },
    { id: 'social_links_manager', label: 'Universal Social Links', icon: LinkIcon, badge: 'Auto' },
    { id: 'customer_accounts_manager', label: 'Client Accounts & Meets', icon: Users },
    { id: 'owner_ai_assistant', label: 'Personal AI & Studio', icon: Bot, badge: 'Phase 1' }
  ];

  const whatsappNavItems = [
    { id: 'wa_overview', label: 'Agent Overview', icon: LayoutDashboard, badge: ':8001' },
    { id: 'wa_inbox', label: 'Verified Lead Inbox', icon: Users, badge: 'Sync' },
    { id: 'wa_studio', label: 'Sales Message Studio', icon: MessageSquare, badge: '4 Styles' },
    { id: 'wa_conversations', label: 'Live AI Assistant', icon: Bot, badge: 'Chat' },
    { id: 'wa_followups', label: 'Follow-up Reminders', icon: Calendar },
    { id: 'wa_settings', label: 'WhatsApp Agent Config', icon: Settings }
  ];

  const systemNavItems = [
    { id: 'settings', label: 'Settings & API Keys', icon: Settings }
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen select-none shrink-0">
      
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-teal-400 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/20 font-black text-slate-950 text-xs">
            HAR
          </div>
          <div>
            <h1 className="font-bold text-xs tracking-tight text-white flex items-center gap-1.5">
              HAR Web Solutions
            </h1>
            <p className="text-[10px] text-cyan-400 font-mono">Lead Intelligence & CMS</p>
          </div>
        </div>
      </div>

      {/* Switch to Public 3D Portfolio Button */}
      <div className="p-3 pb-1">
        <button
          onClick={onSwitchToPortfolio}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500/15 via-teal-500/15 to-emerald-500/15 hover:from-cyan-500/25 hover:to-emerald-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-bold transition-all shadow-sm cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>View 3D Portfolio</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
        </button>
      </div>

      {/* Agent Live Status Indicator */}
      <div className="px-3 py-2 mx-3 my-2 rounded-xl bg-slate-800/50 border border-slate-750 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${
            agentStatus === 'RUNNING' ? 'bg-emerald-400 animate-pulse' :
            agentStatus === 'PAUSED' ? 'bg-amber-400' : 'bg-slate-500'
          }`} />
          <span className="text-[11px] font-medium text-slate-300">
            Agent: <strong className={
              agentStatus === 'RUNNING' ? 'text-emerald-400' :
              agentStatus === 'PAUSED' ? 'text-amber-400' : 'text-slate-400'
            }>{agentStatus}</strong>
          </span>
        </div>
        {agentStatus === 'RUNNING' && (
          <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-mono bg-emerald-500/10 px-1.5 py-0.2 rounded">
            <Radio className="w-2.5 h-2.5 animate-spin" /> LIVE
          </span>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-3 space-y-4 overflow-y-auto pt-1 pb-4">
        
        {/* SECTION: HAR WEB SOLUTIONS CMS */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 px-3 block mb-1">
            HAR Portfolio & CMS
          </span>
          <div className="space-y-0.5">
            {portfolioCmsItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {item.badge && (
                      <span className="text-[9px] bg-cyan-500/20 text-cyan-300 px-1.5 py-0.2 rounded font-mono">
                        {item.badge}
                      </span>
                    )}
                    {item.id === 'owner_ai_assistant' && (
                      <a
                        href="/admin/Ai-Assistant"
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 rounded bg-cyan-500/10 hover:bg-cyan-500/30 text-cyan-400 hover:text-cyan-200 transition-colors"
                        title="Open Dedicated Full-Screen Page (/admin/Ai-Assistant)"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION: LEAD RESEARCH & OUTREACH */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 block mb-1">
            Lead Research & Outreach
          </span>
          <div className="space-y-0.5">
            {leadNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION: WHATSAPP AI AUTOMATION AGENT */}
        <div>
          <div className="flex items-center justify-between px-3 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              WhatsApp AI Agent
            </span>
            <span className="text-[9px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded">
              Port 8001
            </span>
          </div>
          <div className="space-y-0.5">
            {whatsappNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION: SETTINGS */}
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 block mb-1">
            System
          </span>
          <div className="space-y-0.5">
            {systemNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-slate-800 text-white border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </nav>

      {/* Target Markets Banner & Admin Logout Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/70 space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{adminUser?.name || 'Administrator'}</p>
              <p className="text-[10px] text-cyan-400 font-mono truncate">{adminUser?.role || 'OWNER'} CLEARANCE</p>
            </div>
          </div>

          {onAdminLogout && (
            <button
              onClick={onAdminLogout}
              title="Sign Out of Admin Control Room"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 border border-slate-700 hover:border-rose-500/30 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="text-[10.5px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-800/50">
          <span>Global Delivery</span>
          <div className="flex gap-1 text-xs">
            <span title="USA">🇺🇸</span>
            <span title="UK">🇬🇧</span>
            <span title="UAE">🇦🇪</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
