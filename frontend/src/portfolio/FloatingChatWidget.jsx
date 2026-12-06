import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  Calendar,
  CheckCircle2,
  ExternalLink,
  CornerDownLeft,
  User,
  Zap,
  PhoneCall
} from 'lucide-react';
import { sendPortfolioSupportChat } from '../api';

export default function FloatingChatWidget({ onBookMeeting }) {
  const [isOpen, setIsOpen] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [referredBizName, setReferredBizName] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "👋 Hi there! I'm your AI Solutions Consultant at HAR Web Solutions (founded by Hafiz Ahmad Raza).\n\nHow can I help you today? Ask me about our Hostinger web plans (from $80), Third-party cloud systems (from $140), AI agents, or multi-service bundle discounts (-25%)!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatBottomRef = useRef(null);

  // Check URL search params for referral tracking (?ref=wa_123 or ?cid=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref') || params.get('cid');
    if (ref) {
      setReferralCode(ref);
      // Auto-open chat after 2 seconds to greet referred customer
      const timer = setTimeout(() => {
        setIsOpen(true);
        // Dispatch initial greeting with referral context
        sendPortfolioSupportChat({
          message: "Hello! I clicked your link from our WhatsApp message.",
          referral_code: ref,
          conversation_history: []
        }).then(res => {
          if (res.success) {
            if (res.referred_business_name) {
              setReferredBizName(res.referred_business_name);
            }
            setMessages(prev => [
              ...prev,
              {
                role: 'user',
                text: "Hi, following up on our WhatsApp chat!",
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              },
              {
                role: 'assistant',
                text: res.reply,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                suggest_meeting: res.suggest_meeting,
                google_meet_url: res.google_meet_url
              }
            ]);
          }
        }).catch(() => { });
      }, 2000);
      return () => clearTimeout(timer);
    }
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
      const res = await sendPortfolioSupportChat({
        message: msg,
        referral_code: referralCode || undefined,
        conversation_history: newHistory.map(m => ({
          role: m.role,
          content: m.text
        }))
      });

      if (res.success) {
        if (res.referred_business_name && !referredBizName) {
          setReferredBizName(res.referred_business_name);
        }
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: res.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggest_meeting: res.suggest_meeting,
            google_meet_url: res.google_meet_url
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: "I'm having a brief connection issue, but you can schedule a Google Meet consultation with Hafiz Ahmad Raza directly using the button above!",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: `Support Assistant Notice: ${e.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    "What are your Hostinger pricing plans?",
    "How does the 25% bundle discount work?",
    "Can you book a Google Meet with Hafiz Ahmad Raza?",
    "Tell me about your AI calling voice agents"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 select-none">

      {/* Floating Toggle Bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-3 p-3.5 pr-4 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black shadow-2xl shadow-orange-500/30 hover:scale-105 transition-all duration-300 cursor-pointer"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-950 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-slate-950" />
          </span>
          <MessageSquare className="w-5 h-5 fill-slate-950" />
          <span className="text-xs tracking-tight">
            {referredBizName ? `Chat with ${referredBizName}` : 'Live AI Support'}
          </span>
        </button>
      )}

      {/* Floating Chat Dialogue Window */}
      {isOpen && (
        <div className="w-[360px] sm:w-[420px] h-[550px] bg-slate-950 border border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl">

          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Bot className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-xs font-bold text-white">HAR Solutions Consultant</h4>
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                </div>
                <p className="text-[10px] text-slate-400 font-mono">
                  {referredBizName ? `Linked: ${referredBizName}` : 'Powered by Groq LLaMA 3.3'}
                  {referredBizName ? `Linked: ${referredBizName}` : 'AI Chatbot Assistant'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Cross-Channel Referral Notification Banner if present */}
          {referralCode && (
            <div className="p-2 px-3 bg-blue-950/40 border-b border-blue-500/20 text-[10.5px] text-blue-300 flex items-center justify-between">
              <span>Connected to your WhatsApp outreach record!</span>
              <span className="font-mono text-[9px] bg-blue-500/20 px-1.5 py-0.5 rounded font-bold">
                {referralCode}
              </span>
            </div>
          )}

          {/* Chat Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {messages.map((msg, i) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div
                  key={i}
                  className={`flex gap-2.5 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                >
                  {isAssistant && (
                    <div className="w-6 h-6 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5 text-orange-400" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-3 leading-relaxed text-[11.5px] ${isAssistant
                      ? 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-sm'
                      : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-tr-sm shadow-md shadow-blue-600/30'
                      }`}
                  >
                    <p className="whitespace-pre-line">{msg.text}</p>

                    {/* Meeting CTA if suggested by bot */}
                    {msg.suggest_meeting && (
                      <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center gap-2">
                        <button
                          onClick={() => {
                            if (onBookMeeting) onBookMeeting();
                            setIsOpen(false);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:opacity-90 text-slate-950 font-black text-[10.5px] flex items-center gap-1.5 shadow-md shadow-orange-500/20 cursor-pointer"
                        >
                          <Calendar className="w-3 h-3" />
                          <span>Book Meeting with Hafiz Ahmad Raza</span>
                        </button>
                      </div>
                    )}

                    <span className="block text-[9px] text-slate-400 mt-1 text-right">
                      {msg.timestamp}
                    </span>
                  </div>

                  {!isAssistant && (
                    <div className="w-6 h-6 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-slate-400 text-xs py-1">
                <div className="w-6 h-6 rounded-lg bg-blue-500/20 border border-blue-500/40 text-blue-300 flex items-center justify-center shrink-0">
                  <Zap className="w-3.5 h-3.5 animate-spin text-orange-400" />
                </div>
                <span className="italic text-[11px]">Groq AI is formulating response...</span>
                <span className="italic text-[11px]">AI Chatbot is formulating response...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Quick Suggestion Chips */}
          <div className="px-3 pb-2 flex items-center gap-1.5 overflow-x-auto text-[10.5px]">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                disabled={loading}
                className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-blue-500/40 whitespace-nowrap cursor-pointer transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-slate-900/90 border-t border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about packages, $80 Hostinger, AI..."
              disabled={loading}
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold shadow-md shadow-orange-500/20 cursor-pointer disabled:opacity-50 hover:opacity-90"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}

