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
  User, 
  Zap,
  PhoneCall,
  PhoneOff,
  Mic,
  MicOff,
  Play,
  Pause,
  Trash2,
  Volume2,
  VolumeX,
  Radio,
  RotateCcw,
  Globe,
  Languages,
  ChevronDown,
  Image as ImageIcon,
  Paperclip,
  FileText,
  FileCode,
  AlertCircle
} from 'lucide-react';
import { 
  sendPortfolioSupportChat, 
  sendPortfolioVoiceChat, 
  synthesizePortfolioSpeech,
  fetchChatHistory 
} from '../api';

export const SUPPORTED_LANGUAGES = [
  { code: 'auto', label: 'Auto-Detect', flag: '🌐', speechLang: 'en-US' },
  { code: 'ur', label: 'اردو (Urdu)', flag: '🇵🇰', speechLang: 'ur-PK' },
  { code: 'ar', label: 'العربية (Arabic)', flag: '🇸🇦', speechLang: 'ar-SA' },
  { code: 'en', label: 'English', flag: '🇬🇧', speechLang: 'en-US' },
  { code: 'es', label: 'Español (Spanish)', flag: '🇪🇸', speechLang: 'es-ES' },
  { code: 'fr', label: 'Français (French)', flag: '🇫🇷', speechLang: 'fr-FR' },
  { code: 'de', label: 'Deutsch (German)', flag: '🇩🇪', speechLang: 'de-DE' },
  { code: 'tr', label: 'Türkçe (Turkish)', flag: '🇹🇷', speechLang: 'tr-TR' },
  { code: 'hi', label: 'हिन्दी (Hindi)', flag: '🇮🇳', speechLang: 'hi-IN' },
  { code: 'zh', label: '中文 (Chinese)', flag: '🇨🇳', speechLang: 'zh-CN' },
  { code: 'ru', label: 'Русский (Russian)', flag: '🇷🇺', speechLang: 'ru-RU' },
  { code: 'it', label: 'Italiano', flag: '🇮🇹', speechLang: 'it-IT' },
  { code: 'pt', label: 'Português', flag: '🇵🇹', speechLang: 'pt-PT' }
];

/**
 * Strips special words, markdown tokens, asterisks, bullet points, emojis,
 * raw URLs, and technical markup so the Calling Agent ONLY speaks natural,
 * human, conversational text and completely ignores/filters out special symbols.
 */
export function cleanTextForCallingAgent(rawText) {
  if (!rawText || typeof rawText !== 'string') return '';
  
  let clean = rawText;

  // 1. Remove markdown links [anchor](url) -> keep anchor text
  clean = clean.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

  // 2. Remove raw URLs (https://..., http://..., wa.me/..., meet.google.com/...)
  clean = clean.replace(/(?:https?|ftp):\/\/\S+/gi, '');
  clean = clean.replace(/\b(?:www\.)[a-z0-9\-._~:/?#[\]@!$&'()*+,;=]+/gi, '');
  clean = clean.replace(/wa\.me\/\S+/gi, 'WhatsApp');
  clean = clean.replace(/meet\.google\.com\/\S+/gi, 'Google Meet');

  // 3. Spoken format for email addresses
  clean = clean.replace(/support@harwebsolutions\.site/gi, 'support at har web solutions dot site');
  clean = clean.replace(/[\w.-]+@[\w.-]+\.\w+/gi, '');

  // 4. Natural spoken currency conversion ($80 -> 80 dollars)
  clean = clean.replace(/\$(\d+(?:\.\d+)?)/g, '$1 dollars');

  // 5. Convert common symbols to spoken words
  clean = clean.replace(/&/g, ' and ');
  clean = clean.replace(/%/g, ' percent');
  clean = clean.replace(/@/g, ' at ');
  clean = clean.replace(/\+/g, ' plus ');

  // 6. Strip bullet points, list numbers (e.g. "1. ", "• ", "- ", "* ")
  clean = clean.replace(/^[\s*•\-–—►▪▫✓✔★\d+.)]+\s+/gm, '');
  clean = clean.replace(/[\n\r]+[\s*•\-–—►▪▫✓✔★\d+.)]+\s+/g, '. ');

  // 7. Strip emojis and unicode pictorial symbols completely
  clean = clean.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F018}-\u{1F270}\u{2388}-\u{2B55}\u{FE00}-\u{FE0F}\u{1FA00}-\u{1FAFF}]/gu, '');

  // 8. Strip markdown symbols (*, **, _, __, ~, ~~, `, ```, #, ##, ###, >, ---)
  clean = clean.replace(/```[\s\S]*?```/g, '');
  clean = clean.replace(/`([^`]+)`/g, '$1');
  clean = clean.replace(/[*_~`#>]+/g, '');
  clean = clean.replace(/[-–—]{2,}/g, '');

  // 9. Strip brackets, braces, parentheses, pipes, slashes, backslashes, quotes
  clean = clean.replace(/[[\]{}()|\\/<>^~]/g, ' ');
  clean = clean.replace(/["'“”‘’]/g, '');

  // 10. Collapse repeated punctuation to single
  clean = clean.replace(/\.{2,}/g, '.');
  clean = clean.replace(/!{2,}/g, '!');
  clean = clean.replace(/\?{2,}/g, '?');

  // 11. Normalize whitespace into smooth conversational text
  clean = clean.replace(/\s+/g, ' ').trim();

  return clean;
}

// Sub-component: Audio Player for Voice Note Chat Bubbles
function AudioBubblePlayer({ audioUrl, isUser = false, detectedLanguage = null }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);

    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
    };
  }, []);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => console.warn('Audio play notice:', e));
    }
  };

  const formatSecs = (sec) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const langObj = SUPPORTED_LANGUAGES.find(l => l.code === detectedLanguage);

  return (
    <div className={`flex items-center gap-2.5 py-1 px-1.5 rounded-xl ${
      isUser ? 'bg-blue-700/40' : 'bg-slate-800/60'
    } border border-white/10 my-1`}>
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      
      {/* Play/Pause Button */}
      <button
        onClick={togglePlay}
        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-md transition-transform active:scale-90 cursor-pointer ${
          isUser 
            ? 'bg-white text-blue-600 hover:bg-slate-100' 
            : 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:brightness-110'
        }`}
      >
        {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
      </button>

      {/* Waveform Animation Bars */}
      <div className="flex items-center gap-0.5 flex-1 h-5 px-1">
        {[40, 75, 55, 90, 60, 85, 45, 95, 50, 70].map((h, idx) => (
          <span
            key={idx}
            className={`w-1 rounded-full transition-all duration-300 ${
              isUser ? 'bg-blue-200' : 'bg-orange-400'
            } ${isPlaying ? 'animate-pulse' : 'opacity-60'}`}
            style={{
              height: isPlaying ? `${Math.max(20, (h * (idx % 2 === 0 ? 1 : 0.8)))}%` : `${h * 0.4}%`,
              animationDelay: `${idx * 80}ms`
            }}
          />
        ))}
      </div>

      {/* Language Flag Badge if non-English */}
      {langObj && langObj.code !== 'en' && langObj.code !== 'auto' && (
        <span className="text-[10px] px-1 rounded bg-slate-700/60 text-slate-200" title={`Language: ${langObj.label}`}>
          {langObj.flag}
        </span>
      )}

      {/* Time Indicator */}
      <span className="text-[9.5px] font-mono text-slate-300 shrink-0">
        {formatSecs(currentTime > 0 ? currentTime : duration)}
      </span>
    </div>
  );
}

export default function FloatingChatWidget({ onBookMeeting }) {
  const [isOpen, setIsOpen] = useState(false);
  const [referralCode, setReferralCode] = useState('');
  const [referredBizName, setReferredBizName] = useState(null);
  const [selectedLang, setSelectedLang] = useState('auto');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "👋 Hi there! I'm your AI Solutions Consultant at HAR Web Solutions (founded by Hafiz Ahmad Raza).\n\n🌍 I speak and understand all languages (English, اردو, العربية, Español, Français, Deutsch, Türkçe, हिन्दी, and more). Type, record a voice note, or click 'Live Call' to talk directly!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const chatBottomRef = useRef(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Persistent Chat Session ID for SQLite DB persistence across restarts / LLM switches
  const [sessionId, setSessionId] = useState(() => {
    let sid = localStorage.getItem('har_chat_session_id');
    if (!sid) {
      sid = 'sess_' + Math.random().toString(36).substring(2, 12);
      localStorage.setItem('har_chat_session_id', sid);
    }
    return sid;
  });

  // Load persistent chat history from local SQLite database on mount
  useEffect(() => {
    if (!sessionId) return;
    fetchChatHistory(sessionId).then(dbMsgs => {
      if (Array.isArray(dbMsgs) && dbMsgs.length > 0) {
        const formatted = dbMsgs.map(m => ({
          role: m.role,
          text: m.content,
          timestamp: m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
          isVoice: m.is_voice,
          audioUrl: m.audio_url,
          suggest_meeting: m.suggest_meeting,
          detected_language: m.detected_language
        }));
        setMessages(formatted);
      }
    }).catch(err => {
      console.warn("Could not load chat history from SQLite:", err);
    });
  }, [sessionId]);

  // --- Voice Messaging States ---
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordIntervalRef = useRef(null);
  const audioStreamRef = useRef(null);

  // --- Live Calling States ---
  const [isCallActive, setIsCallActive] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [callState, setCallState] = useState('connected'); // 'connected' | 'listening' | 'thinking' | 'speaking'
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [liveUserTranscript, setLiveUserTranscript] = useState('');
  const [liveAiTranscript, setLiveAiTranscript] = useState("Connected! I understand and speak all languages. Speak naturally in any language.");
  
  const callTimerRef = useRef(null);
  const speechRecognitionRef = useRef(null);
  const callAudioRef = useRef(new Audio());
  const callHistoryRef = useRef([]);
  const activeDetectedLangRef = useRef('en');

  // Check URL search params for referral tracking (?ref=wa_123 or ?cid=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref') || params.get('cid');
    if (ref) {
      setReferralCode(ref);
      const timer = setTimeout(() => {
        setIsOpen(true);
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
                google_meet_url: res.google_meet_url,
                detected_language: res.detected_language
              }
            ]);
          }
        }).catch(() => {});
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Update speech recognition language if user changes language while call is live
  useEffect(() => {
    if (speechRecognitionRef.current && isCallActive) {
      const langObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLang) || SUPPORTED_LANGUAGES[0];
      speechRecognitionRef.current.lang = langObj.speechLang;
    }
  }, [selectedLang, isCallActive]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
      if (callTimerRef.current) clearInterval(callTimerRef.current);
      if (audioStreamRef.current) {
        audioStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (speechRecognitionRef.current) {
        try { speechRecognitionRef.current.stop(); } catch (e) {}
      }
    };
  }, []);

  // -------------------------------------------------------------
  // ATTACHMENT SELECTION & PROCESSING (Images + Any File Type)
  // -------------------------------------------------------------
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploadError('');

    const maxFileSize = 15 * 1024 * 1024; // 15MB limit

    files.forEach(file => {
      if (file.size > maxFileSize) {
        setUploadError(`File "${file.name}" exceeds the 15MB limit.`);
        return;
      }

      const isImg = file.type.startsWith('image/');
      const reader = new FileReader();

      reader.onload = (event) => {
        const fullDataUrl = event.target.result;
        const base64Data = fullDataUrl.includes(';base64,') 
          ? fullDataUrl.split(';base64,')[1] 
          : fullDataUrl;

        setAttachments(prev => [
          ...prev,
          {
            id: Math.random().toString(36).substring(2, 9),
            name: file.name,
            size: file.size,
            mime_type: file.type || 'application/octet-stream',
            base64: base64Data,
            previewUrl: isImg ? fullDataUrl : null,
            isImage: isImg
          }
        ]);
      };

      reader.onerror = () => {
        setUploadError(`Could not read file "${file.name}".`);
      };

      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const removeAttachment = (idToRemove) => {
    setAttachments(prev => prev.filter(att => att.id !== idToRemove));
  };

  // -------------------------------------------------------------
  // TEXT CHAT SEND (MULTILINGUAL + MULTIMODAL ATTACHMENTS)
  // -------------------------------------------------------------
  const handleSendMessage = async (textToSend = null) => {
    const msg = (textToSend || input).trim();
    const currentAttachments = [...attachments];
    if ((!msg && currentAttachments.length === 0) || loading) return;

    const userEntry = {
      role: 'user',
      text: msg || (currentAttachments.length > 0 ? (currentAttachments.length === 1 ? `📎 Uploaded file: ${currentAttachments[0].name}` : `📎 Uploaded ${currentAttachments.length} files`) : ''),
      attachments: currentAttachments.length > 0 ? currentAttachments : undefined,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...messages, userEntry];
    setMessages(newHistory);
    if (!textToSend) setInput('');
    setAttachments([]);
    setUploadError('');
    setLoading(true);

    try {
      const attachmentsPayload = currentAttachments.map(att => ({
        filename: att.name,
        file_name: att.name,
        data_base64: att.base64,
        mime_type: att.mime_type,
        file_size: att.size,
        size_bytes: att.size
      }));

      const res = await sendPortfolioSupportChat({
        message: msg || "Please analyze the attached file(s) / image(s) and provide your recommendations as our Senior Sales Manager.",
        session_id: sessionId,
        referral_code: referralCode || undefined,
        conversation_history: newHistory.map(m => ({
          role: m.role,
          content: m.text
        })),
        attachments: attachmentsPayload.length > 0 ? attachmentsPayload : undefined
      });

      if (res.session_id && res.session_id !== sessionId) {
        setSessionId(res.session_id);
        localStorage.setItem('har_chat_session_id', res.session_id);
      }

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
            google_meet_url: res.google_meet_url,
            detected_language: res.detected_language,
            attachment_analysis: res.attachment_analysis
          }
        ]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: res.reply || "I'm having a brief connection issue, but you can schedule a Google Meet consultation with Hafiz Ahmad Raza directly using the button above!",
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

  // -------------------------------------------------------------
  // VOICE NOTE RECORDING (MediaRecorder + Whisper in any language)
  // -------------------------------------------------------------
  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      audioChunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') 
        ? 'audio/webm;codecs=opus' 
        : 'audio/webm';
      const recorder = new MediaRecorder(stream, { mimeType });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        if (audioBlob.size > 0 && !recorder._cancelled) {
          await handleSendVoiceBlob(audioBlob);
        }
        stream.getTracks().forEach(t => t.stop());
      };

      recorder.start(250);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordSeconds(0);

      recordIntervalRef.current = setInterval(() => {
        setRecordSeconds(s => s + 1);
      }, 1000);
    } catch (err) {
      console.error('Microphone access denied or error:', err);
      alert('Microphone permission is required to record voice notes. Please allow microphone access in your browser.');
    }
  };

  const cancelVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current._cancelled = true;
      mediaRecorderRef.current.stop();
    }
    if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
    setIsRecording(false);
    setRecordSeconds(0);
  };

  const stopAndSendVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current._cancelled = false;
      mediaRecorderRef.current.stop();
    }
    if (recordIntervalRef.current) clearInterval(recordIntervalRef.current);
    setIsRecording(false);
    setRecordSeconds(0);
  };

  const handleSendVoiceBlob = async (blob) => {
    const localAudioUrl = URL.createObjectURL(blob);
    const userMsg = {
      role: 'user',
      text: '🎤 Voice message',
      audioUrl: localAudioUrl,
      isVoice: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setLoading(true);

    try {
      const historyPayload = newHistory.map(m => ({
        role: m.role,
        content: m.text
      }));

      const res = await sendPortfolioVoiceChat(blob, referralCode || undefined, historyPayload, sessionId);

      if (res.session_id && res.session_id !== sessionId) {
        setSessionId(res.session_id);
        localStorage.setItem('har_chat_session_id', res.session_id);
      }

      if (res.success) {
        if (res.referred_business_name && !referredBizName) {
          setReferredBizName(res.referred_business_name);
        }
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            text: res.reply,
            audioUrl: res.audio_base64 || null,
            isVoice: !!res.audio_base64,
            userTranscript: res.transcript,
            detected_language: res.detected_language,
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
            text: "Could not transcribe audio clearly, but I'm here! You can ask your question via text or schedule a call with Hafiz Ahmad Raza.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (e) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: `Voice Note notice: ${e.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // -------------------------------------------------------------
  // LIVE MULTILINGUAL AI VOICE CALLING
  // -------------------------------------------------------------
  const startLiveCall = async () => {
    setIsCallActive(true);
    setCallDuration(0);
    setCallState('listening');
    setLiveUserTranscript('');
    
    // Localized initial greeting based on selected language
    let initialGreeting = "Hello! I am your AI Consultant for HAR Web Solutions. I can understand and speak all languages. How can I assist you with your project today?";
    if (selectedLang === 'ur') {
      initialGreeting = "السلام علیکم! میں ہار ویب سلوشنز کا سینئر اے آئی کنسلٹنٹ ہوں۔ میں آپ کی زبان بخوبی سمجھ سکتا ہوں۔ فرمائیے میں آپ کی کیا مدد کر سکتا ہوں؟";
    } else if (selectedLang === 'ar') {
      initialGreeting = "مرحباً بك! أنا مستشار الذكاء الاصطناعي لحلول HAR للويب. أفهم وأتحدث جميع اللغات. كيف يمكنني مساعدتك في مشروعك اليوم؟";
    } else if (selectedLang === 'es') {
      initialGreeting = "¡Hola! Soy su consultor de IA para HAR Web Solutions. Entiendo y hablo todos los idiomas. ¿En qué puedo ayudarle hoy con su proyecto?";
    } else if (selectedLang === 'fr') {
      initialGreeting = "Bonjour ! Je suis votre consultant IA pour HAR Web Solutions. Je parle et comprends toutes les langues. Comment puis-je vous aider aujourd'hui ?";
    } else if (selectedLang === 'de') {
      initialGreeting = "Hallo! Ich bin Ihr KI-Berater für HAR Web Solutions. Ich verstehe und spreche alle Sprachen. Wie kann ich Ihnen heute bei Ihrem Projekt helfen?";
    } else if (selectedLang === 'tr') {
      initialGreeting = "Merhaba! HAR Web Solutions yapay zeka danışmanıyım. Tüm dilleri anlıyor ve konuşabiliyorum. Bugün projenizde size nasıl yardımcı olabilirim?";
    } else if (selectedLang === 'hi') {
      initialGreeting = "नमस्ते! मैं HAR Web Solutions का AI कंसल्टेंट हूँ। मैं सभी भाषाएं समझता और बोलता हूँ। आज मैं आपके प्रोजेक्ट में कैसे सहायता कर सकता हूँ?";
    }

    setLiveAiTranscript(initialGreeting);
    callHistoryRef.current = [...messages.map(m => ({ role: m.role, content: m.text }))];

    if (callTimerRef.current) clearInterval(callTimerRef.current);
    callTimerRef.current = setInterval(() => {
      setCallDuration(d => d + 1);
    }, 1000);

    // Speak greeting in native language
    speakCallMessage(initialGreeting, selectedLang);

    // Start live speech recognition
    initLiveSpeechRecognition();
  };

  const endLiveCall = () => {
    if (callTimerRef.current) clearInterval(callTimerRef.current);
    if (speechRecognitionRef.current) {
      try { speechRecognitionRef.current.abort(); } catch (e) {}
    }
    if (callAudioRef.current) {
      callAudioRef.current.pause();
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsCallActive(false);
    setCallDuration(0);

    setMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        text: `📞 Live Call Ended (${Math.floor(callDuration / 60)}m ${callDuration % 60}s). It was a pleasure speaking with you in your language! You can continue chatting here or book a Google Meet session with Hafiz Ahmad Raza.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggest_meeting: true
      }
    ]);
  };

  const initLiveSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.warn('Web Speech API not supported in this browser. Fallback to Voice Notes.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    
    // Set speech recognition language based on selected language
    const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLang) || SUPPORTED_LANGUAGES[0];
    recognition.lang = currentLangObj.speechLang;

    recognition.onstart = () => {
      setCallState('listening');
    };

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      const activeText = final || interim;
      if (activeText) {
        setLiveUserTranscript(activeText);
      }

      if (final && final.trim().length > 1) {
        processUserSpokenInput(final.trim());
      }
    };

    recognition.onerror = (e) => {
      if (e.error !== 'no-speech') {
        console.warn('SpeechRecognition error:', e.error);
      }
    };

    recognition.onend = () => {
      if (isCallActive && callState !== 'speaking' && callState !== 'thinking') {
        try { recognition.start(); } catch (err) {}
      }
    };

    try {
      recognition.start();
      speechRecognitionRef.current = recognition;
    } catch (e) {
      console.warn('Recognition start notice:', e);
    }
  };

  const processUserSpokenInput = async (spokenText) => {
    if (!spokenText || !spokenText.trim()) return;

    if (speechRecognitionRef.current) {
      try { speechRecognitionRef.current.abort(); } catch (e) {}
    }

    setCallState('thinking');
    callHistoryRef.current.push({ role: 'user', content: spokenText });

    try {
      const res = await sendPortfolioSupportChat({
        message: spokenText,
        session_id: sessionId,
        referral_code: referralCode || undefined,
        conversation_history: callHistoryRef.current,
        is_call: true
      });

      if (res.session_id && res.session_id !== sessionId) {
        setSessionId(res.session_id);
        localStorage.setItem('har_chat_session_id', res.session_id);
      }

      if (res.success && res.reply) {
        const replyLang = res.detected_language || selectedLang || 'auto';
        activeDetectedLangRef.current = replyLang;
        callHistoryRef.current.push({ role: 'assistant', content: res.reply });
        await speakCallMessage(res.reply, replyLang);
      } else {
        await speakCallMessage(res.reply || "I am listening! How can I help you close this project with our team?", selectedLang);
      }
    } catch (err) {
      await speakCallMessage(err.message || "I am listening again now!", selectedLang);
    }
  };

  const speakCallMessage = async (textToSpeak, langCode = 'auto') => {
    // Strictly sanitize text so the calling agent ONLY speaks natural conversational words and ignores special symbols
    const cleanSpoken = cleanTextForCallingAgent(textToSpeak);
    setLiveAiTranscript(cleanSpoken || textToSpeak);
    setCallState('speaking');

    if (isSpeakerMuted) {
      setTimeout(() => {
        resumeListening();
      }, 2500);
      return;
    }

    if (!cleanSpoken) {
      resumeListening();
      return;
    }

    const actualLang = (langCode && langCode !== 'auto') ? langCode : (selectedLang !== 'auto' ? selectedLang : 'auto');

    try {
      // 1. Backend neural voice synthesis in the caller's language with clean words
      const synthRes = await synthesizePortfolioSpeech(cleanSpoken, actualLang);
      if (synthRes.success && synthRes.audio_base64) {
        callAudioRef.current.src = synthRes.audio_base64;
        callAudioRef.current.onended = () => {
          resumeListening();
        };
        callAudioRef.current.onerror = () => {
          fallbackBrowserSpeech(cleanSpoken, synthRes.detected_language || actualLang);
        };
        await callAudioRef.current.play();
        return;
      }
    } catch (err) {
      console.warn('Backend multilingual TTS notice, using browser speech fallback:', err);
    }

    // 2. Fallback: Browser SpeechSynthesis with natural voice matching and clean spoken text
    fallbackBrowserSpeech(cleanSpoken, actualLang);
  };

  const fallbackBrowserSpeech = (textToSpeak, langCode = 'en') => {
    if (!window.speechSynthesis) {
      resumeListening();
      return;
    }

    window.speechSynthesis.cancel();
    const cleanText = cleanTextForCallingAgent(textToSpeak).slice(0, 500);
    if (!cleanText) {
      resumeListening();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Resolve speech lang code
    const langObj = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
    const targetSpeechLang = langObj && langObj.speechLang ? langObj.speechLang : 'en-US';
    utterance.lang = targetSpeechLang;

    // Pick best natural sounding browser voice
    try {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const matchedVoice = voices.find(v => v.lang === targetSpeechLang && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Microsoft') || v.name.includes('Neural') || v.name.includes('Online')))
          || voices.find(v => v.lang === targetSpeechLang)
          || voices.find(v => v.lang.startsWith(targetSpeechLang.split('-')[0]))
          || voices.find(v => v.default);
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
      }
    } catch (e) {}

    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => {
      resumeListening();
    };
    utterance.onerror = () => {
      resumeListening();
    };
    window.speechSynthesis.speak(utterance);
  };

  const resumeListening = () => {
    setCallState('listening');
    if (!isMicMuted && speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.start();
      } catch (e) {}
    }
  };

  const toggleMicMute = () => {
    const next = !isMicMuted;
    setIsMicMuted(next);
    if (next && speechRecognitionRef.current) {
      try { speechRecognitionRef.current.abort(); } catch (e) {}
    } else if (!next && callState === 'listening' && speechRecognitionRef.current) {
      try { speechRecognitionRef.current.start(); } catch (e) {}
    }
  };

  const toggleSpeakerMute = () => {
    const next = !isSpeakerMuted;
    setIsSpeakerMuted(next);
    if (next) {
      if (callAudioRef.current) callAudioRef.current.pause();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    }
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const currentLangObj = SUPPORTED_LANGUAGES.find(l => l.code === selectedLang) || SUPPORTED_LANGUAGES[0];

  const quickQuestions = [
    "What are your website pricing plans (from $80)?",
    "Can you architect custom AI agents or platforms for my business?",
    "How does the 25% multi-service bundle discount work?",
    "How fast can you launch my project (turnaround time)?",
    "Book a 15-minute Google Meet with Hafiz Ahmad Raza"
  ];

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 select-none">
      
      {/* Floating Toggle Bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-2.5 sm:gap-3 px-4 py-3 sm:p-3.5 sm:pr-5 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-black shadow-[0_12px_35px_-6px_rgba(249,115,22,0.55)] ring-2 ring-amber-300/40 hover:ring-amber-200/70 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          aria-label="Open Live AI Support"
        >
          <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 opacity-25 blur-md group-hover:opacity-45 transition-opacity pointer-events-none" />
          <span className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-950 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-slate-950" />
          </span>
          <MessageSquare className="relative w-[18px] h-[18px] sm:w-5 sm:h-5 fill-slate-950 shrink-0" />
          <span className="relative text-xs sm:text-[13px] tracking-tight whitespace-nowrap">
            {referredBizName ? `Chat with ${referredBizName}` : 'Live AI Support'}
          </span>
        </button>
      )}

      {/* Mobile Dimmed Glass Backdrop when Chat Window is Open */}
      {isOpen && (
        <div
          onClick={() => {
            if (!isCallActive) setIsOpen(false);
          }}
          className="fixed inset-0 bg-slate-950/65 backdrop-blur-sm sm:hidden z-40"
        />
      )}

      {/* Floating Chat Dialogue Window (Native-feel Full Sheet on Mobile, Floating Card on Desktop) */}
      {isOpen && (
        <div className="fixed inset-x-2.5 bottom-2.5 top-3 sm:inset-auto sm:bottom-6 sm:right-6 z-50 w-auto sm:w-[420px] h-[calc(100dvh-22px)] sm:h-[620px] sm:max-h-[calc(100vh-48px)] bg-slate-950/95 border border-amber-500/25 rounded-[26px] sm:rounded-3xl shadow-[0_24px_80px_-12px_rgba(249,115,22,0.32)] flex flex-col overflow-hidden backdrop-blur-2xl transition-all duration-300">
          
          {/* Luxury Gradient Top Accent Bar */}
          <div className="h-[2.5px] w-full bg-gradient-to-r from-amber-400 via-orange-500 to-cyan-400 shrink-0" />

          {/* Header */}
          <div className="px-3.5 py-3 bg-gradient-to-r from-slate-900/95 via-slate-900/90 to-slate-950/95 border-b border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-400/20 via-orange-500/20 to-amber-500/10 border border-orange-500/40 flex items-center justify-center text-orange-400 shadow-inner shrink-0">
                <Bot className="w-[18px] h-[18px] text-orange-400" />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950 animate-pulse" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h4 className="text-[13px] sm:text-xs font-extrabold text-white tracking-tight truncate">
                    HAR Solutions AI
                  </h4>
                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[9px] font-bold text-emerald-300 shrink-0">
                    24/7
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium truncate">
                  Chat • Voice • Live AI Call
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 relative shrink-0">
              {/* Language Switcher Button */}
              <div className="relative">
                <button
                  onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700/90 border border-slate-700/80 text-[11px] text-slate-200 transition-colors cursor-pointer min-h-[34px]"
                  title="Select Language / زبان منتخب کریں / اختر اللغة"
                >
                  <span className="text-sm leading-none">{currentLangObj.flag}</span>
                  <span className="font-mono text-[10px] font-bold">{currentLangObj.code.toUpperCase()}</span>
                  <ChevronDown className="w-3 h-3 text-slate-400" />
                </button>

                {/* Language Dropdown Menu */}
                {isLangMenuOpen && (
                  <div className="absolute right-0 top-full mt-1.5 w-48 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl z-50 p-1.5 text-xs max-h-60 overflow-y-auto">
                    <div className="px-2.5 py-1.5 text-[9.5px] font-bold text-slate-400 uppercase tracking-wider">
                      Select Spoken Language
                    </div>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setSelectedLang(lang.code);
                          setIsLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                          selectedLang === lang.code 
                            ? 'bg-orange-500/20 text-orange-300 font-bold' 
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <span className="text-sm">{lang.flag}</span>
                        <span className="text-xs truncate">{lang.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Voice Call Button */}
              {!isCallActive ? (
                <button
                  onClick={startLiveCall}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-500/45 text-emerald-300 hover:text-white hover:border-emerald-400 text-[11px] font-bold shadow-sm transition-all cursor-pointer group min-h-[34px]"
                  title="Start Live Multilingual AI Voice Call"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform animate-pulse" />
                  <span>Call</span>
                </button>
              ) : (
                <button
                  onClick={endLiveCall}
                  className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-rose-500/25 border border-rose-500/50 text-rose-200 hover:text-white text-[11px] font-bold cursor-pointer min-h-[34px]"
                >
                  <PhoneOff className="w-3.5 h-3.5 text-rose-400" />
                  <span>End</span>
                </button>
              )}

              <button
                onClick={() => {
                  if (isCallActive) endLiveCall();
                  setIsOpen(false);
                }}
                className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close chat widget"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ============================================================== */}
          {/* VIEW A: LIVE CALL OVERLAY MODE (MULTILINGUAL) */}
          {/* ============================================================== */}
          {isCallActive ? (
            <div className="flex-1 flex flex-col justify-between p-4 sm:p-5 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white relative overflow-y-auto">
              
              {/* Background ambient glow rings */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-orange-500/12 rounded-full blur-3xl pointer-events-none" />

              {/* Top Call Info */}
              <div className="flex items-center justify-between gap-2 z-10">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-semibold text-emerald-300 tracking-wide">
                    {callState === 'listening' && '🎤 Listening to you...'}
                    {callState === 'thinking' && '⚡ Thinking...'}
                    {callState === 'speaking' && '🔊 AI Speaking...'}
                    {callState === 'connected' && 'Live Call Connected'}
                  </span>
                </div>
                
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] bg-slate-800/90 px-2 py-0.5 rounded-full border border-slate-700 text-slate-200">
                    {currentLangObj.flag} {currentLangObj.code.toUpperCase()}
                  </span>
                  <div className="px-2.5 py-0.5 rounded-full bg-slate-800/90 border border-slate-700 text-[11px] font-mono text-slate-200">
                    {formatTimer(callDuration)}
                  </div>
                </div>
              </div>

              {/* Central Holographic Voice Orb Visualizer */}
              <div className="flex flex-col items-center justify-center my-auto py-4 z-10">
                <div className="relative flex items-center justify-center">
                  
                  {/* Expanding acoustic ripple rings */}
                  <div className={`absolute w-32 h-32 sm:w-36 sm:h-36 rounded-full border border-orange-500/35 transition-all duration-700 ${
                    callState === 'speaking' ? 'scale-125 opacity-80 animate-ping' : 'scale-100 opacity-20'
                  }`} />
                  <div className={`absolute w-44 h-44 sm:w-48 sm:h-48 rounded-full border border-amber-400/20 transition-all duration-1000 ${
                    callState === 'listening' ? 'scale-110 opacity-70 animate-pulse' : 'scale-95 opacity-10'
                  }`} />

                  {/* Core Glowing Orb */}
                  <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-500 ${
                    callState === 'speaking' 
                      ? 'bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 shadow-orange-500/50 scale-105' 
                      : callState === 'listening'
                      ? 'bg-gradient-to-tr from-cyan-600 via-teal-500 to-emerald-500 shadow-teal-500/40 scale-100'
                      : 'bg-gradient-to-tr from-slate-800 to-slate-700 shadow-slate-900 scale-95'
                  }`}>
                    {callState === 'speaking' && <Volume2 className="w-9 h-9 sm:w-10 sm:h-10 text-slate-950 animate-bounce" />}
                    {callState === 'listening' && <Mic className="w-9 h-9 sm:w-10 sm:h-10 text-slate-950 animate-pulse" />}
                    {callState === 'thinking' && <Zap className="w-9 h-9 sm:w-10 sm:h-10 text-slate-950 animate-spin" />}
                    {callState === 'connected' && <Bot className="w-9 h-9 sm:w-10 sm:h-10 text-slate-950" />}
                  </div>
                </div>

                {/* Pulsing Audio Frequency Spectrum Bars */}
                <div className="flex items-center gap-1.5 h-8 mt-6">
                  {[25, 45, 80, 50, 95, 65, 85, 40, 90, 60, 75, 30].map((bar, i) => (
                    <span
                      key={i}
                      className={`w-1 rounded-full transition-all duration-200 ${
                        callState === 'speaking' ? 'bg-orange-400' : callState === 'listening' ? 'bg-cyan-400' : 'bg-slate-700'
                      }`}
                      style={{
                        height: (callState === 'speaking' || callState === 'listening') 
                          ? `${Math.max(15, bar * (Math.sin(callDuration * 3 + i) * 0.4 + 0.6))}%` 
                          : '15%'
                      }}
                    />
                  ))}
                </div>

                {/* Subtitle Dialogue Box */}
                <div className="w-full mt-4 p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-center max-h-28 overflow-y-auto backdrop-blur-md">
                  {callState === 'listening' && (
                    <p className="text-[12.5px] sm:text-xs text-cyan-200 italic">
                      {liveUserTranscript ? `"${liveUserTranscript}"` : "Listening... Speak naturally in your native language."}
                    </p>
                  )}
                  {callState === 'thinking' && (
                    <p className="text-[12.5px] sm:text-xs text-amber-300">
                      Processing response in your language with HAR AI...
                    </p>
                  )}
                  {callState === 'speaking' && (
                    <p className="text-[12.5px] sm:text-xs text-slate-100 leading-relaxed font-medium">
                      "{liveAiTranscript}"
                    </p>
                  )}
                  {callState === 'connected' && (
                    <p className="text-[12.5px] sm:text-xs text-slate-300">
                      Live Call active. Speak in English, اردو, العربية, Español, or any language.
                    </p>
                  )}
                </div>
              </div>

              {/* Bottom Call Controls */}
              <div className="flex items-center justify-center gap-6 pt-2 pb-1 z-10">
                {/* Mute Mic */}
                <button
                  onClick={toggleMicMute}
                  className={`p-3.5 rounded-full border transition-all cursor-pointer active:scale-95 ${
                    isMicMuted 
                      ? 'bg-rose-500/20 border-rose-500 text-rose-400' 
                      : 'bg-slate-800/90 border-slate-700 text-slate-200 hover:text-white'
                  }`}
                  title={isMicMuted ? "Unmute Microphone" : "Mute Microphone"}
                >
                  {isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                {/* End Call Button */}
                <button
                  onClick={endLiveCall}
                  className="p-4 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-xl shadow-rose-600/40 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  title="End Call"
                >
                  <PhoneOff className="w-6 h-6" />
                </button>

                {/* Speaker Toggle */}
                <button
                  onClick={toggleSpeakerMute}
                  className={`p-3.5 rounded-full border transition-all cursor-pointer active:scale-95 ${
                    isSpeakerMuted 
                      ? 'bg-rose-500/20 border-rose-500 text-rose-400' 
                      : 'bg-slate-800/90 border-slate-700 text-slate-200 hover:text-white'
                  }`}
                  title={isSpeakerMuted ? "Unmute Speaker" : "Mute Speaker"}
                >
                  {isSpeakerMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
              </div>

            </div>
          ) : (
            
            // ==============================================================
            // VIEW B: STANDARD CHAT FEED + VOICE NOTES
            // ==============================================================
            <>
              {/* Cross-Channel Referral Notification Banner if present */}
              {referralCode && (
                <div className="px-3.5 py-2 bg-blue-950/50 border-b border-blue-500/25 text-[11px] text-blue-200 flex items-center justify-between shrink-0">
                  <span className="truncate">Connected to your WhatsApp outreach record!</span>
                  <span className="font-mono text-[9.5px] bg-blue-500/20 px-2 py-0.5 rounded-md font-bold shrink-0 ml-2">
                    {referralCode}
                  </span>
                </div>
              )}

              {/* Chat Messages Feed */}
              <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3.5 text-xs bg-[radial-gradient(ellipse_at_top_right,_rgba(249,115,22,0.06),transparent_60%)]">
                {messages.map((msg, i) => {
                  const isAssistant = msg.role === 'assistant';
                  return (
                    <div
                      key={i}
                      className={`flex gap-2 ${isAssistant ? 'justify-start' : 'justify-end'}`}
                    >
                      {isAssistant && (
                        <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/15 border border-orange-500/40 text-orange-300 flex items-center justify-center shrink-0 mt-0.5">
                          <Bot className="w-3.5 h-3.5 text-orange-400" />
                        </div>
                      )}

                      <div
                        className={`max-w-[84%] rounded-2xl px-3.5 py-2.5 leading-relaxed text-[13px] sm:text-[12px] ${
                          isAssistant
                            ? 'bg-slate-900/90 border border-slate-800/90 text-slate-100 rounded-tl-sm shadow-lg'
                            : 'bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white font-medium rounded-tr-sm shadow-lg shadow-blue-600/25 border border-white/10'
                        }`}
                      >
                        {/* Audio Player if message has voice audio */}
                        {msg.audioUrl && (
                          <AudioBubblePlayer 
                            audioUrl={msg.audioUrl} 
                            isUser={!isAssistant} 
                            detectedLanguage={msg.detected_language}
                          />
                        )}

                        {/* Transcript note if user sent voice note */}
                        {msg.userTranscript && (
                          <div className="text-[10.5px] text-orange-300/90 italic mb-1.5 pb-1 border-b border-slate-800">
                            🎤 Hearing: "{msg.userTranscript}"
                          </div>
                        )}

                        {/* User Uploaded Attachments */}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mb-2 space-y-1.5">
                            {msg.attachments.map((att, attIdx) => (
                              att.isImage ? (
                                <div key={attIdx} className="rounded-xl overflow-hidden border border-white/20 bg-black/40">
                                  <img 
                                    src={att.previewUrl || `data:${att.mime_type};base64,${att.base64}`} 
                                    alt={att.name}
                                    className="max-h-48 w-full object-cover rounded-lg"
                                  />
                                  <div className="px-2 py-1 text-[10px] text-blue-100 flex items-center justify-between bg-black/60">
                                    <span className="truncate max-w-[150px]">{att.name}</span>
                                    <span>{(att.size / 1024).toFixed(0)} KB</span>
                                  </div>
                                </div>
                              ) : (
                                <div key={attIdx} className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-blue-900/60 border border-blue-400/30 text-white text-[11px]">
                                  <FileText className="w-4 h-4 text-cyan-300 shrink-0" />
                                  <div className="flex-1 truncate">
                                    <span className="font-semibold block truncate">{att.name}</span>
                                    <span className="text-[9.5px] text-blue-200">{(att.size / 1024).toFixed(0)} KB • {att.name.split('.').pop()?.toUpperCase() || 'FILE'}</span>
                                  </div>
                                </div>
                              )
                            ))}
                          </div>
                        )}

                        {/* Text Content */}
                        <p className="whitespace-pre-line break-words">{msg.text}</p>
                        
                        {/* Meeting CTA if suggested by bot */}
                        {msg.suggest_meeting && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-800/80 flex items-center gap-2">
                            <button
                              onClick={() => {
                                if (onBookMeeting) onBookMeeting();
                                setIsOpen(false);
                              }}
                              className="w-full sm:w-auto justify-center px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:brightness-110 active:scale-[0.98] text-slate-950 font-black text-[11px] flex items-center gap-1.5 shadow-md shadow-orange-500/20 cursor-pointer transition-all"
                            >
                              <Calendar className="w-3.5 h-3.5 shrink-0" />
                              <span>Book Meeting with Hafiz Ahmad Raza</span>
                            </button>
                          </div>
                        )}

                        <span className="block text-[9.5px] text-slate-400/80 mt-1.5 text-right">
                          {msg.timestamp}
                        </span>
                      </div>

                      {!isAssistant && (
                        <div className="w-7 h-7 rounded-xl bg-blue-500/20 border border-blue-500/40 text-blue-300 flex items-center justify-center shrink-0 mt-0.5">
                          <User className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}

                {loading && (
                  <div className="flex items-center gap-2.5 text-slate-300 text-xs py-1">
                    <div className="w-7 h-7 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 flex items-center justify-center shrink-0">
                      <Zap className="w-3.5 h-3.5 animate-spin text-orange-400" />
                    </div>
                    <span className="italic text-[11.5px] text-slate-400">Solutions Architect analyzing...</span>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Upload Error Alert if any */}
              {uploadError && (
                <div className="px-3.5 py-2 bg-rose-950/70 border-t border-rose-500/30 flex items-center gap-2 text-[11px] text-rose-200 shrink-0">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span className="flex-1">{uploadError}</span>
                  <button onClick={() => setUploadError('')} className="text-rose-400 hover:text-white cursor-pointer p-1">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Attachment Preview Tray */}
              {attachments.length > 0 && (
                <div className="p-2.5 bg-slate-950/95 border-t border-slate-800 space-y-2 shrink-0">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-orange-400 font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3 h-3 text-orange-400 animate-pulse" />
                      Ready to analyze ({attachments.length} attached)
                    </span>
                    <button 
                      type="button"
                      onClick={() => setAttachments([])}
                      className="text-slate-400 hover:text-rose-400 text-[10.5px] cursor-pointer"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {attachments.map(att => (
                      <div 
                        key={att.id}
                        className="relative group shrink-0 flex items-center gap-2 p-1.5 pr-2 rounded-xl bg-slate-900 border border-slate-700/80 max-w-[210px]"
                      >
                        {att.isImage ? (
                          <img 
                            src={att.previewUrl} 
                            alt={att.name} 
                            className="w-9 h-9 rounded-lg object-cover border border-slate-700 shrink-0" 
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-orange-500/15 border border-orange-500/30 flex items-center justify-center text-orange-400 shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                        )}
                        <div className="overflow-hidden text-[10.5px] min-w-0">
                          <p className="truncate text-slate-200 font-medium">{att.name}</p>
                          <p className="text-[9px] text-slate-400">{(att.size / 1024).toFixed(0)} KB • {att.isImage ? 'Image' : 'Document'}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAttachment(att.id)}
                          className="w-5 h-5 rounded-full bg-slate-800 hover:bg-rose-500 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer ml-1 transition-colors shrink-0"
                          title="Remove file"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Suggestion Chips */}
              <div className="px-3 pt-1.5 pb-2 flex items-center gap-2 overflow-x-auto text-[11px] shrink-0 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q)}
                    disabled={loading || isRecording}
                    className="px-3 py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 hover:border-orange-500/50 whitespace-nowrap cursor-pointer transition-all active:scale-95 disabled:opacity-50 shadow-sm shrink-0"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* Hidden File Inputs for Picture & All File Uploads */}
              <input
                type="file"
                ref={imageInputRef}
                onChange={handleFileChange}
                accept="image/*"
                multiple
                className="hidden"
              />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.json,.md,.html,.xml,.py,.js,*"
                multiple
                className="hidden"
              />

              {/* Input Bar / Voice Recorder Bar */}
              <div className="p-2.5 sm:p-3 bg-slate-900/95 border-t border-slate-800/90 shrink-0">
                {isRecording ? (
                  // Recording Active View
                  <div className="flex items-center justify-between gap-3 bg-slate-950 border border-rose-500/45 rounded-2xl px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500" />
                      </span>
                      <span className="text-xs text-rose-300 font-mono font-bold">
                        {formatTimer(recordSeconds)}
                      </span>
                      {/* Pulse soundwave */}
                      <div className="flex items-center gap-0.5 h-3.5 px-1">
                        {[40, 80, 50, 90, 60, 75].map((h, i) => (
                          <span
                            key={i}
                            className="w-1 bg-rose-400 rounded-full animate-pulse"
                            style={{ height: `${h}%`, animationDelay: `${i * 100}ms` }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={cancelVoiceRecording}
                        className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-rose-400 hover:bg-slate-700 transition-colors cursor-pointer"
                        title="Cancel recording"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={stopAndSendVoiceRecording}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md hover:brightness-110 cursor-pointer"
                        title="Send Voice Note"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  // Unified Pill Composer Bar (16px font on mobile prevents iOS Safari zoom!)
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendMessage();
                    }}
                    className="flex items-center gap-1 bg-slate-950/95 border border-slate-800 focus-within:border-orange-500/60 rounded-2xl p-1.5 transition-colors shadow-inner"
                  >
                    {/* Picture Upload Button */}
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      disabled={loading}
                      className="w-8 h-8 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-amber-400 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                      title="Upload picture / screenshot / design mockup for AI visual analysis"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>

                    {/* Any File Upload Button */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={loading}
                      className="w-8 h-8 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-orange-400 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                      title="Upload PDF, Word, CSV, JSON, code or specification files for AI document analysis"
                    >
                      <Paperclip className="w-4 h-4" />
                    </button>

                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={attachments.length > 0 ? "Add note about file(s)..." : "Ask anything in any language..."}
                      disabled={loading}
                      className="flex-1 min-w-0 bg-transparent px-2 py-1.5 text-[16px] sm:text-xs text-white placeholder-slate-500 focus:outline-none"
                    />

                    {/* Microphone Voice Note Button */}
                    <button
                      type="button"
                      onClick={startVoiceRecording}
                      disabled={loading}
                      className="w-8 h-8 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-orange-400 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                      title="Record voice message in any language"
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    {/* Send Button */}
                    <button
                      type="submit"
                      disabled={loading || (!input.trim() && attachments.length === 0)}
                      className="w-9 h-8 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold shadow-md shadow-orange-500/25 flex items-center justify-center cursor-pointer disabled:opacity-45 hover:brightness-110 active:scale-95 transition-all shrink-0"
                      title="Send message and attachments"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </div>
            </>
          )}

        </div>
      )}

    </div>
  );
}
