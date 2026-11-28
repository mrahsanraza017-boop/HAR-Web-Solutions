import React, { useState, useEffect } from 'react';
import { 
  fetchChatSessions, 
  fetchChatHistory, 
  deleteChatSession 
} from '../api';
import { 
  MessageSquare, 
  RefreshCw, 
  Trash2, 
  User, 
  Bot, 
  Globe, 
  Mic, 
  Calendar, 
  ExternalLink, 
  Search, 
  Clock, 
  CheckCircle2, 
  ShieldCheck, 
  Database,
  ArrowRight
} from 'lucide-react';

export default function ChatInboxManager() {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [activeMessages, setActiveMessages] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadSessions = async () => {
    setLoadingSessions(true);
    try {
      const data = await fetchChatSessions(100);
      setSessions(data || []);
      if (data && data.length > 0 && !selectedSessionId) {
        setSelectedSessionId(data[0].session_id);
      }
    } catch (err) {
      console.error('Failed to load chat sessions:', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (!selectedSessionId) {
      setActiveMessages([]);
      return;
    }
    setLoadingMessages(true);
    fetchChatHistory(selectedSessionId)
      .then(msgs => {
        setActiveMessages(msgs || []);
      })
      .catch(err => {
        console.error('Failed to load chat history:', err);
      })
      .finally(() => {
        setLoadingMessages(false);
      });
  }, [selectedSessionId]);

  const handleDeleteSession = async (sid, e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete chat session ${sid}?`)) return;
    setDeletingId(sid);
    try {
      await deleteChatSession(sid);
      setSessions(prev => prev.filter(s => s.session_id !== sid));
      if (selectedSessionId === sid) {
        setSelectedSessionId(null);
        setActiveMessages([]);
      }
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredSessions = sessions.filter(s => {
    const q = searchTerm.toLowerCase();
    return (
      (s.session_id || '').toLowerCase().includes(q) ||
      (s.visitor_name || '').toLowerCase().includes(q) ||
      (s.last_message || '').toLowerCase().includes(q) ||
      (s.referral_code || '').toLowerCase().includes(q)
    );
  });

  const selectedSessionMeta = sessions.find(s => s.session_id === selectedSessionId);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-3">
            <Database className="w-3.5 h-3.5" />
            <span>100% Local SQLite DB • Cross-LLM Invariant</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            AI Chat Inquiries & Memory Logs
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Complete record of every text conversation, voice note recording, and live calling transcript from the public website. Preserved permanently in local SQLite.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={loadSessions}
            disabled={loadingSessions}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 text-xs font-bold flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingSessions ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main Container: Session List (Left) + Chat Transcript View (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[720px]">
        
        {/* Left: Chat Sessions List */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col overflow-hidden shadow-xl">
          <div className="p-2 border-b border-slate-800/80 mb-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search inquiries by text, ID, or referral..."
                className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 px-1">
              <span>{filteredSessions.length} Chat Sessions</span>
              <span>Local SQLite Memory</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {loadingSessions ? (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-2">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                <span className="text-xs">Loading SQLite sessions...</span>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="text-center py-20 text-slate-500 text-xs">
                No chat sessions found in database.
              </div>
            ) : (
              filteredSessions.map(sess => {
                const isSelected = sess.session_id === selectedSessionId;
                return (
                  <div
                    key={sess.session_id}
                    onClick={() => setSelectedSessionId(sess.session_id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative group ${
                      isSelected
                        ? 'bg-blue-600/15 border-blue-500/80 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-850'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-white">
                          {sess.visitor_name || 'Website Visitor'}
                        </span>
                        {sess.language && sess.language !== 'en' && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 font-mono">
                            {sess.language.toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {sess.updated_at ? new Date(sess.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                        <button
                          onClick={(e) => handleDeleteSession(sess.session_id, e)}
                          disabled={deletingId === sess.session_id}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-rose-400 rounded transition-all cursor-pointer"
                          title="Delete Session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {sess.last_message || 'Session started'}
                    </p>

                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-800/50 text-[10px] text-slate-500">
                      <span className="font-mono text-[9.5px] truncate max-w-[140px]">
                        {sess.session_id}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold">
                        {sess.message_count} messages
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Selected Session Transcript */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col overflow-hidden shadow-xl">
          {selectedSessionMeta ? (
            <>
              {/* Transcript Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-black text-sm text-white">
                      {selectedSessionMeta.visitor_name || 'Website Visitor'}
                    </h2>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-mono">
                      {selectedSessionMeta.session_id}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {selectedSessionMeta.referral_code ? `WhatsApp Lead Ref: ${selectedSessionMeta.referral_code}` : 'Direct Website Visitor'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Saved in SQLite</span>
                  </span>
                </div>
              </div>

              {/* Message Transcript Stream */}
              <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
                {loadingMessages ? (
                  <div className="flex flex-col items-center justify-center py-24 text-slate-500 gap-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                    <span className="text-xs">Loading SQLite chat transcript...</span>
                  </div>
                ) : activeMessages.length === 0 ? (
                  <div className="text-center py-24 text-slate-500 text-xs">
                    No messages recorded for this session yet.
                  </div>
                ) : (
                  activeMessages.map((msg, idx) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id || idx}
                        className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          isUser ? 'bg-blue-600 text-white' : 'bg-gradient-to-tr from-amber-400 to-orange-500 text-slate-950 font-black text-xs'
                        }`}>
                          {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                        </div>

                        <div className={`space-y-1 ${isUser ? 'text-right' : 'text-left'}`}>
                          <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                            isUser 
                              ? 'bg-blue-600 text-white rounded-tr-none' 
                              : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'
                          }`}>
                            {msg.is_voice && (
                              <div className="flex items-center gap-1.5 text-[10px] text-orange-400 font-bold mb-1.5 uppercase">
                                <Mic className="w-3 h-3" />
                                <span>Voice Note / Spoken Audio</span>
                              </div>
                            )}
                            {msg.content}
                          </div>

                          <div className="flex items-center gap-2 text-[10px] text-slate-500 px-1">
                            <span>{msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                            {msg.model_used && (
                              <span className="font-mono text-[9px] text-slate-600">
                                • {msg.model_used}
                              </span>
                            )}
                            {msg.detected_language && msg.detected_language !== 'en' && (
                              <span className="text-blue-400 font-bold">
                                • {msg.detected_language.toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 gap-3">
              <MessageSquare className="w-12 h-12 text-slate-700" />
              <p className="text-xs">Select a chat session from the left to view the complete saved conversation.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}