import React, { useState, useEffect, Suspense, lazy } from 'react';
import Sidebar from './components/Sidebar';
import LiveResearchBar from './components/LiveResearchBar';
import ProspectModal from './components/ProspectModal';
import AdminAuthGuard from './components/AdminAuthGuard';
import { fetchResearchStatus, BASE_URL } from './api';
import { Sparkles, Globe, ExternalLink, RefreshCw } from 'lucide-react';

// Code-split / Lazy loaded Admin & Management Pages
const PagesCMS = lazy(() => import('./pages/PagesCMS'));
const ChatInboxManager = lazy(() => import('./pages/ChatInboxManager'));
const PortfolioCMS = lazy(() => import('./pages/PortfolioCMS'));
const ProjectsManager = lazy(() => import('./pages/ProjectsManager'));
const ReviewsManager = lazy(() => import('./pages/ReviewsManager'));
const SocialLinksManager = lazy(() => import('./pages/SocialLinksManager'));
const CustomerAccountsManager = lazy(() => import('./pages/CustomerAccountsManager'));
const PersonalAIStudio = lazy(() => import('./pages/PersonalAIStudio'));

// Code-split Lead Intelligence Pages
const Dashboard = lazy(() => import('./pages/Dashboard'));
const NewResearch = lazy(() => import('./pages/NewResearch'));
const ProspectsList = lazy(() => import('./pages/ProspectsList'));
const HighPriority = lazy(() => import('./pages/HighPriority'));
const WhatsAppOutreach = lazy(() => import('./pages/WhatsAppOutreach'));
const CountryReports = lazy(() => import('./pages/CountryReports'));
const NichesView = lazy(() => import('./pages/NichesView'));
const ExportCenter = lazy(() => import('./pages/ExportCenter'));
const ResearchHistory = lazy(() => import('./pages/ResearchHistory'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

// Code-split WhatsApp AI Automation Agent Pages
const WhatsAppAgentOverview = lazy(() => import('./pages/whatsapp/WhatsAppAgentOverview'));
const WhatsAppLeadInbox = lazy(() => import('./pages/whatsapp/WhatsAppLeadInbox'));
const WhatsAppMessageStudio = lazy(() => import('./pages/whatsapp/WhatsAppMessageStudio'));
const WhatsAppConversations = lazy(() => import('./pages/whatsapp/WhatsAppConversations'));
const WhatsAppFollowups = lazy(() => import('./pages/whatsapp/WhatsAppFollowups'));
const WhatsAppSettings = lazy(() => import('./pages/whatsapp/WhatsAppSettings'));

class TabErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Failed to render module.' };
  }
  componentDidUpdate(prevProps) {
    if (prevProps.tabKey !== this.props.tabKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 max-w-2xl mx-auto my-8 rounded-3xl bg-slate-900 border border-rose-500/30 text-center space-y-3">
          <p className="text-sm font-bold text-rose-400">Section encountered a rendering error</p>
          <p className="text-xs text-slate-400 font-mono">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
          >
            Retry Module
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AdminLoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400 gap-3">
      <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
      <span className="text-xs font-semibold">Loading console module...</span>
    </div>
  );
}

export default function AdminWorkspace({ isAiAssistant, onExitAdmin }) {
  const [activeTab, setActiveTab] = useState('pages_cms');
  const [tabFilter, setTabFilter] = useState({});
  const [selectedProspect, setSelectedProspect] = useState(null);
  const [agentStatus, setAgentStatus] = useState('IDLE');
  const [researchStatus, setResearchStatus] = useState(null);

  const refreshAgentStatus = async () => {
    try {
      const statusData = await fetchResearchStatus();
      setAgentStatus(statusData.status || 'IDLE');
      setResearchStatus(statusData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (isAiAssistant) return;

    refreshAgentStatus();
    const interval = setInterval(refreshAgentStatus, 4000);

    const eventSource = new EventSource(`${BASE_URL}/research/events`);
    eventSource.addEventListener('status_change', (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.status) setAgentStatus(data.status);
      } catch (err) {}
      refreshAgentStatus();
    });

    return () => {
      clearInterval(interval);
      eventSource.close();
    };
  }, [isAiAssistant]);

  const handleNavigateTab = (tab, filter = {}) => {
    setTabFilter(filter);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isAiAssistant) {
    return (
      <AdminAuthGuard onExitAdmin={() => { window.location.href = '/admin'; }}>
        {({ onAdminLogout }) => (
          <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
            <header className="h-12 bg-slate-900/90 backdrop-blur border-b border-slate-800/80 px-4 flex items-center justify-between z-30 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-cyan-500/20">
                  HAR
                </div>
                <div>
                  <div className="text-xs font-black text-white tracking-wider flex items-center gap-2">
                    <span>PERSONAL AI ASSISTANT &amp; STUDIO</span>
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 uppercase font-semibold">
                      Dedicated Suite
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Hafiz Ahmad Raza &bull; Sovereign Creative &amp; Intelligence Room
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="/admin"
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/80 text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                  <span>Admin Console</span>
                </a>

                <a
                  href="/"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Public Site</span>
                  <ExternalLink className="w-3 h-3 text-cyan-400" />
                </a>

                <button
                  onClick={onAdminLogout}
                  className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold transition-all cursor-pointer"
                  title="Lock Portal"
                >
                  Lock Portal
                </button>
              </div>
            </header>

            <main className="flex-1 overflow-hidden relative">
              <Suspense fallback={<AdminLoadingSpinner />}>
                <PersonalAIStudio isStandalonePage={true} />
              </Suspense>
            </main>
          </div>
        )}
      </AdminAuthGuard>
    );
  }

  return (
    <AdminAuthGuard onExitAdmin={onExitAdmin}>
      {({ adminUser, onAdminLogout }) => (
        <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={(tab) => {
              setTabFilter({});
              setActiveTab(tab);
            }}
            agentStatus={agentStatus}
            onSwitchToPortfolio={onExitAdmin}
            adminUser={adminUser}
            onAdminLogout={onAdminLogout}
          />

          <div className="flex-1 flex flex-col h-screen overflow-y-auto min-w-0">
            <div className="relative">
              <LiveResearchBar
                agentStatus={agentStatus}
                researchStatus={researchStatus}
                onActionSuccess={refreshAgentStatus}
              />
              <button
                onClick={onExitAdmin}
                className="absolute right-4 top-3 px-3 py-1 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm z-20"
              >
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Public 3D Website</span>
                <ExternalLink className="w-3 h-3 text-cyan-400" />
              </button>
            </div>

            <main className="flex-1 pb-16">
              <TabErrorBoundary tabKey={activeTab}>
                <Suspense fallback={<AdminLoadingSpinner />}>
                {activeTab === 'pages_cms' && <PagesCMS />}
                {activeTab === 'chat_inbox_manager' && <ChatInboxManager />}
                {activeTab === 'portfolio_cms' && <PortfolioCMS />}
                {activeTab === 'projects_manager' && <ProjectsManager />}
                {activeTab === 'reviews_manager' && <ReviewsManager />}
                {activeTab === 'social_links_manager' && <SocialLinksManager />}
                {activeTab === 'customer_accounts_manager' && <CustomerAccountsManager />}
                {(activeTab === 'owner_ai_assistant' || activeTab === 'personal_ai_studio') && <PersonalAIStudio />}
                {activeTab === 'dashboard' && (
                  <Dashboard onSelectProspect={setSelectedProspect} onNavigateTab={handleNavigateTab} />
                )}
                {activeTab === 'new_research' && (
                  <NewResearch
                    onResearchStarted={() => {
                      refreshAgentStatus();
                      setActiveTab('research_history');
                    }}
                  />
                )}
                {activeTab === 'all_prospects' && (
                  <ProspectsList onSelectProspect={setSelectedProspect} initialFilter={tabFilter} />
                )}
                {activeTab === 'high_priority' && <HighPriority onSelectProspect={setSelectedProspect} />}
                {activeTab === 'whatsapp_outreach' && <WhatsAppOutreach onSelectProspect={setSelectedProspect} />}
                {activeTab === 'country_reports' && <CountryReports onNavigateTab={handleNavigateTab} />}
                {activeTab === 'categories' && <NichesView onNavigateTab={handleNavigateTab} />}
                {activeTab === 'export_center' && <ExportCenter />}
                {activeTab === 'research_history' && <ResearchHistory />}
                {activeTab === 'settings' && <SettingsPage />}
                {activeTab === 'wa_overview' && <WhatsAppAgentOverview onNavigate={handleNavigateTab} />}
                {activeTab === 'wa_inbox' && <WhatsAppLeadInbox onNavigate={handleNavigateTab} />}
                {activeTab === 'wa_studio' && <WhatsAppMessageStudio />}
                {activeTab === 'wa_conversations' && <WhatsAppConversations />}
                {activeTab === 'wa_followups' && <WhatsAppFollowups />}
                {activeTab === 'wa_settings' && <WhatsAppSettings />}
              </Suspense>
              </TabErrorBoundary>
            </main>
          </div>

          <ProspectModal prospect={selectedProspect} onClose={() => setSelectedProspect(null)} />
        </div>
      )}
    </AdminAuthGuard>
  );
}
