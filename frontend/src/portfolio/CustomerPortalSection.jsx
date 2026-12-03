import React, { useState, useEffect } from 'react';
import { 
  User, 
  Lock, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  FileText, 
  ArrowRight, 
  ShieldCheck, 
  ExternalLink,
  PlusCircle,
  Briefcase,
  Mail,
  KeyRound,
  AlertCircle,
  RotateCw,
  Sparkles,
  ArrowLeft,
  Rocket,
  UploadCloud,
  Image,
  Film,
  FileUp,
  X,
  Globe,
  Bot,
  PhoneCall,
  MessageSquare,
  Compass,
  Trash2,
  Paperclip,
  Check,
  Layers,
  Download,
  Settings,
  Camera,
  Eye,
  EyeOff,
  Save,
  RefreshCw
} from 'lucide-react';
import { 
  clientRegister,
  clientVerifyEmail,
  clientResendCode,
  clientLogin,
  clientForgotPassword,
  clientResetPassword,
  clientGetMe,
  clientGoogleAuth,
  clientSetPassword,
  clientUpdateProfile,
  clientUploadAvatar,
  fetchBookedMeetings,
  fetchClientProjects,
  fetchClientInvoices,
  submitClientProject,
  fetchPortfolioServices
} from '../api';
import GoogleAuthButton from '../components/GoogleAuthButton';

// All official public services & pricing packages matching public Services page
const DEFAULT_SERVICE_PACKAGES = [
  // 1. Website Development (from $80 - Excludes hosting)
  {
    id: 18,
    service_id: 'web_development',
    service_name: 'Website Development',
    plan_name: 'Starter Launch Website',
    price: 80,
    delivery_days: 4,
    badge: 'Starter Value ($80)',
    tagline: 'Clean, high-converting digital presence for local businesses and contractors.',
    features: [
      'Up to 5 Custom Mobile-Responsive Pages',
      'Hosting Excluded (Deploy on your preferred host/domain)',
      'Ultra-Fast Page Speed & Image Compression',
      'Free SSL Certificate Setup & Security Hardening',
      'Lead Capture & Quote Request Forms',
      'Direct WhatsApp Click-to-Chat Funnel',
      'Google Maps & Local Business SEO Setup',
      '4 Business Days Fast Turnaround'
    ]
  },
  {
    id: 19,
    service_id: 'web_development',
    service_name: 'Website Development',
    plan_name: 'Business Pro Platform',
    price: 149,
    delivery_days: 5,
    is_popular: 1,
    badge: 'Most Popular',
    tagline: 'High-converting corporate platform with SEO foundations and dynamic lead funnels.',
    features: [
      'Up to 10 Modern 3D-Styled Responsive Pages',
      'Hosting Excluded (Deploy on your preferred host/server)',
      'Integrated AI Chatbot & Lead Inquiry Routing',
      'Complete On-Page SEO & Structured Schema',
      'Interactive Portfolio & Customer Reviews Gallery',
      'Custom Domain & Business Email Linking',
      'Sub-1s Fast Worldwide Page Speed',
      '5 Business Days Delivery & 30 Days Free Support'
    ]
  },
  {
    id: 20,
    service_id: 'web_development',
    service_name: 'Website Development',
    plan_name: 'E-Commerce Storefront Engine',
    price: 239,
    delivery_days: 7,
    badge: 'Complete Storefront',
    tagline: 'Full-fledged digital storefront and automated appointment booking engine.',
    features: [
      'Complete Product Catalog & Inventory Management',
      'Hosting Excluded (Deploy on your preferred host/server)',
      'Stripe / PayPal / Credit Card Checkout Funnels',
      'Automated Booking & Google Calendar Sync',
      'WhatsApp Order & Booking Instant Alerts',
      'Speed & Conversion Rate Optimization',
      'Customer Account & Guest Checkout Flow',
      '7 Business Days Delivery & Priority Setup'
    ]
  },
  {
    id: 21,
    service_id: 'web_development',
    service_name: 'Website Development',
    plan_name: 'Enterprise Scaler Portal',
    price: 380,
    delivery_days: 10,
    badge: 'Enterprise Grade',
    tagline: 'Custom full-stack web application with client portal, database & workflows.',
    features: [
      'Unlimited Dynamic Database Pages & CMS',
      'Dedicated Client Portal & Admin Dashboard',
      'Custom API Integrations, Webhooks & Auth',
      'Enterprise Role-Based Access Control',
      'Priority Engineering & 60-Day Warranty'
    ]
  },

  // 2. AI Chatbots ($120 - $360)
  {
    id: 9,
    service_id: 'ai_chatbots',
    service_name: 'AI Chatbots',
    plan_name: 'Smart FAQ & Business Chatbot',
    price: 120,
    delivery_days: 3,
    badge: 'Essential AI',
    tagline: 'Answers customer questions instantly 24/7 trained on your business.',
    features: [
      'Trained on Custom Business Knowledge Base',
      'Website Live Chat Embed Widget',
      'Sub-350ms Ultra-Fast Response Time',
      'Lead Contact Info Collection & Email Alerts',
      'Multi-Language Automated Translation'
    ]
  },
  {
    id: 10,
    service_id: 'ai_chatbots',
    service_name: 'AI Chatbots',
    plan_name: 'Lead Qualification & Sales Closer Bot',
    price: 220,
    delivery_days: 5,
    is_popular: 1,
    badge: 'High ROI Closer',
    tagline: 'Proactively engages visitors, qualifies budget, and books meetings.',
    features: [
      'Proactive Greeting & Sales Qualification Funnel',
      'Direct Calendar & Meeting Booking Sync',
      'CRM & Google Sheets Instant Lead Push',
      'Objection Handling & Pricing Consultation',
      'Chat Transcript Logging & Analytics'
    ]
  },
  {
    id: 11,
    service_id: 'ai_chatbots',
    service_name: 'AI Chatbots',
    plan_name: 'Autonomous Multichannel AI Concierge',
    price: 360,
    delivery_days: 7,
    badge: 'Omnichannel Suite',
    tagline: 'Unified AI brain across Website, WhatsApp, and social channels.',
    features: [
      'Unified Website + WhatsApp Business Bot',
      'Cross-Channel Customer Memory Retention',
      'Live Human Agent Handoff Protocol',
      'Automated Order & Booking Confirmations',
      'Voice Memo Speech-to-Text Support'
    ]
  },

  // 3. Autonomous AI Agents ($180 - $590)
  {
    id: 12,
    service_id: 'ai_agents',
    service_name: 'Autonomous AI Agents',
    plan_name: 'Workflow & Data Automator Agent',
    price: 180,
    delivery_days: 4,
    badge: 'Time Saver',
    tagline: 'Automates repetitive tasks, data synchronization, and reporting.',
    features: [
      'Automated Web Scraping & Data Extraction',
      'Webhook & Third-Party API Orchestration',
      'Automated Daily / Weekly Email Reports',
      'Document Parsing & CRM Auto-Updates',
      'Zero Human Intervention Execution'
    ]
  },
  {
    id: 13,
    service_id: 'ai_agents',
    service_name: 'Autonomous AI Agents',
    plan_name: 'Autonomous Lead Hunter & Research Agent',
    price: 340,
    delivery_days: 6,
    is_popular: 1,
    badge: 'Lead Gen Engine',
    tagline: 'Finds, enriches, and scores high-ticket B2B business prospects.',
    features: [
      'Google Maps & Web Automated Lead Discovery',
      'Email & Phone Verification & Scoring Engine',
      'AI Audit of Prospect Website & Pain Points',
      'Automated Cold Outreach Drafter (WhatsApp/Email)',
      'Export Verified Leads to CSV / Excel / CRM'
    ]
  },
  {
    id: 14,
    service_id: 'ai_agents',
    service_name: 'Autonomous AI Agents',
    plan_name: 'Cognitive Multi-Agent Enterprise Swarm',
    price: 590,
    delivery_days: 10,
    badge: 'Cutting Edge',
    tagline: 'Team of specialized collaborative agents executing complex operations.',
    features: [
      'Multi-Agent Collaborative Architecture',
      'Researcher, Analyst, Copywriter & Reviewer Agents',
      'Self-Healing & Error-Correction Workflows',
      'Continuous 24/7 Enterprise Background Operations',
      'Dedicated Admin Dashboard & Audit Logs'
    ]
  },

  // 4. AI Calling Voice Agents ($250 - $750)
  {
    id: 15,
    service_id: 'ai_calling_agents',
    service_name: 'AI Calling Voice Agents',
    plan_name: 'Inbound AI Receptionist & Scheduler',
    price: 250,
    delivery_days: 5,
    badge: '24/7 Voice Desk',
    tagline: 'Answers phone calls in ultra-realistic human voice and books clients.',
    features: [
      'Sub-450ms Ultra-Fast Voice Latency',
      'Human-Like Tone, Breathing & Pauses',
      'Direct Calendar Appointment Booking on Call',
      'FAQ Answering & Call Transfer Protocol',
      'Instant SMS Confirmation to Callers'
    ]
  },
  {
    id: 16,
    service_id: 'ai_calling_agents',
    service_name: 'AI Calling Voice Agents',
    plan_name: 'Outbound Lead Qualification Voice Agent',
    price: 450,
    delivery_days: 7,
    is_popular: 1,
    badge: 'Outbound Growth',
    tagline: 'Dials cold & warm leads, pitches services, and schedules demos.',
    features: [
      'Automated Outbound List Dialing',
      'Dynamic Objection Handling & Value Pitching',
      'Live Interest Scoring & Warm Transfer to Founder',
      'Audio Recording & AI Call Summary to Email',
      'CRM Integration (HubSpot, GoHighLevel, etc.)'
    ]
  },
  {
    id: 17,
    service_id: 'ai_calling_agents',
    service_name: 'AI Calling Voice Agents',
    plan_name: 'Omnichannel Enterprise Voice Concierge',
    price: 750,
    delivery_days: 12,
    badge: 'Enterprise Voice',
    tagline: 'Full-scale telephonic AI operations for multi-location businesses.',
    features: [
      'Multi-Line Concurrent Call Handling (50+ calls)',
      'Custom Voice Cloning & Brand Tone Design',
      'Complex Multi-Department Call Routing',
      'End-to-End Enterprise Phone Number Provisioning',
      'Dedicated SLA & Real-Time Monitoring'
    ]
  }
];

const SERVICE_CATEGORIES = [
  {
    id: 'web_development',
    name: 'Website Development',
    badge: 'From $80',
    icon: Globe,
    desc: 'High-speed custom websites (excluding hosting). 100% client ownership.'
  },
  {
    id: 'ai_chatbots',
    name: 'AI Chatbots',
    badge: 'From $120',
    icon: MessageSquare,
    desc: 'Sub-350ms instant lead capture, sales closer & multichannel support bots.'
  },
  {
    id: 'ai_agents',
    name: 'Autonomous AI Agents',
    badge: 'From $180',
    icon: Bot,
    desc: '24/7 B2B lead hunting, data pipelines & autonomous agent swarms.'
  },
  {
    id: 'ai_calling_agents',
    name: 'AI Calling Voice Agents',
    badge: 'From $250',
    icon: PhoneCall,
    desc: 'Human-like inbound receptionists & outbound sales qualification calling.'
  }
];

export default function CustomerPortalSection({ onBookMeeting, onExploreProjects, onNavigate, onAuthStateChange }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'meetings' | 'invoices' | 'settings'

  // Settings Tab States
  const [settingsName, setSettingsName] = useState('');
  const [settingsEmail, setSettingsEmail] = useState('');
  const [settingsCompany, setSettingsCompany] = useState('');
  const [settingsPhone, setSettingsPhone] = useState('');
  const [settingsAvatarUrl, setSettingsAvatarUrl] = useState('');
  const [settingsCurrentPassword, setSettingsCurrentPassword] = useState('');
  const [settingsNewPassword, setSettingsNewPassword] = useState('');
  const [settingsConfirmPassword, setSettingsConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState('');
  const [settingsError, setSettingsError] = useState('');

  // Sync settings inputs and broadcast auth/avatar changes across public website navbar and portal
  useEffect(() => {
    if (currentUser) {
      setSettingsName(currentUser.name || '');
      setSettingsEmail(currentUser.email || '');
      setSettingsCompany(currentUser.company_name || '');
      setSettingsPhone(currentUser.phone || '');
      setSettingsAvatarUrl(currentUser.avatar_url || '');
      try {
        window.dispatchEvent(new CustomEvent('har_client_auth_change', { detail: currentUser }));
      } catch (e) {}
    } else {
      try {
        window.dispatchEvent(new CustomEvent('har_client_auth_change', { detail: null }));
      } catch (e) {}
    }
  }, [currentUser]);

  // Notify parent of authentication state change
  useEffect(() => {
    if (onAuthStateChange) {
      onAuthStateChange(isLoggedIn);
    }
  }, [isLoggedIn, onAuthStateChange]);

  // Auth Card Modes: 'login' | 'register' | 'verify' | 'forgot' | 'reset' | 'set-password'
  const [authMode, setAuthMode] = useState('login');
  const [pendingGoogleAuth, setPendingGoogleAuth] = useState(null);
  const [showGoogleNewPassword, setShowGoogleNewPassword] = useState(false);

  // Form Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [verificationCode, setVerificationCode] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Customer Deliverables, Meetings & Invoices (Tracked ONLY after client creates account & signs in)
  const [meetings, setMeetings] = useState([]);
  const [projects, setProjects] = useState([]);
  const [invoices, setInvoices] = useState([]);

  // Start Project Modal & Pricing Packages State
  const [isStartProjectOpen, setIsStartProjectOpen] = useState(false);
  const [allPackages, setAllPackages] = useState(DEFAULT_SERVICE_PACKAGES);
  const [selectedPackageIds, setSelectedPackageIds] = useState([18]); // Default to Starter Launch Website ($80)
  const [activeModalCategory, setActiveModalCategory] = useState('web_development');
  const [projTitle, setProjTitle] = useState('');
  const [projRequirements, setProjRequirements] = useState('');
  const [projTimeline, setProjTimeline] = useState('Standard (1-2 Weeks)');
  const [projExternalLinks, setProjExternalLinks] = useState('');
  
  // Logo upload state (Important for Web Development)
  const [projLogoFile, setProjLogoFile] = useState(null);
  const [projLogoPreview, setProjLogoPreview] = useState(null);
  
  // Optional files, images, videos state
  const [projOptionalFiles, setProjOptionalFiles] = useState([]);
  
  const [projSubmitting, setProjSubmitting] = useState(false);
  const [projFormError, setProjFormError] = useState('');

  // Check existing session token on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('har_client_token');
    const savedUser = localStorage.getItem('har_client_user');
    if (savedToken) {
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
          setIsLoggedIn(true);
        } catch (e) {}
      }
      clientGetMe(savedToken)
        .then(user => {
          setCurrentUser(user);
          setIsLoggedIn(true);
          localStorage.setItem('har_client_user', JSON.stringify(user));
        })
        .catch(() => {
          localStorage.removeItem('har_client_token');
          localStorage.removeItem('har_client_user');
          setIsLoggedIn(false);
          setCurrentUser(null);
        });
    }
  }, []);

  // Track customer-specific data ONLY when logged in with an active account
  useEffect(() => {
    if (!isLoggedIn || !currentUser?.email) {
      setMeetings([]);
      setProjects([]);
      setInvoices([]);
      return;
    }

    const email = currentUser.email.toLowerCase().trim();
    fetchBookedMeetings(email).then(data => setMeetings(data || [])).catch(() => {});
    fetchClientProjects(email).then(data => setProjects(data || [])).catch(() => {});
    fetchClientInvoices(email).then(data => setInvoices(data || [])).catch(() => {});
  }, [isLoggedIn, currentUser?.email]);

  // Resend countdown timer
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Load public services packages from backend API (with fallback to DEFAULT_SERVICE_PACKAGES)
  useEffect(() => {
    fetchPortfolioServices()
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          const formatted = data.map(item => ({
            ...item,
            id: Number(item.id) || item.id,
            features: typeof item.features === 'string' 
              ? (JSON.parse(item.features || '[]')) 
              : (Array.isArray(item.features) ? item.features : [])
          }));
          setAllPackages(formatted);
          // If default package 18 is not present, choose the first web_development package
          if (!formatted.some(p => p.id === 18)) {
            const firstWeb = formatted.find(p => p.service_id === 'web_development') || formatted[0];
            if (firstWeb) setSelectedPackageIds([firstWeb.id]);
          }
        }
      })
      .catch(() => {});
  }, []);

  const clearMessages = () => {
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleLogout = () => {
    localStorage.removeItem('har_client_token');
    localStorage.removeItem('har_client_user');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setMeetings([]);
    setProjects([]);
    setInvoices([]);
    setAuthMode('login');
    setPendingGoogleAuth(null);
    setShowGoogleNewPassword(false);
    setPassword('');
    setConfirmPassword('');
    setVerificationCode('');
    setIsStartProjectOpen(false);
    setProjLogoFile(null);
    if (projLogoPreview) URL.revokeObjectURL(projLogoPreview);
    setProjLogoPreview(null);
    setProjOptionalFiles([]);
    clearMessages();
  };

  // 3 Core Options Handlers
  const handleBookCall = () => {
    if (onBookMeeting) {
      onBookMeeting();
    } else if (onNavigate) {
      onNavigate('book');
    }
  };

  const handleExplore = () => {
    if (onExploreProjects) {
      onExploreProjects();
    } else if (onNavigate) {
      onNavigate('projects');
    }
  };

  const selectedPackages = allPackages.filter(pkg => selectedPackageIds.includes(pkg.id));
  const hasWebDevSelected = selectedPackages.some(pkg => pkg.service_id === 'web_development');

  // Multi-Service Bundle Discount calculation (10% for 2 services, 15% for 3, 25% for 4)
  const uniqueServiceCategories = Array.from(new Set(selectedPackages.map(p => p.service_id)));
  let bundleDiscountPercent = 0;
  if (uniqueServiceCategories.length >= 4) bundleDiscountPercent = 25;
  else if (uniqueServiceCategories.length === 3) bundleDiscountPercent = 15;
  else if (uniqueServiceCategories.length === 2) bundleDiscountPercent = 10;

  const originalTotal = selectedPackages.reduce((sum, p) => sum + (Number(p.price) || 0), 0);
  const discountedTotal = Math.round(originalTotal * (1 - bundleDiscountPercent / 100));

  const togglePackage = (pkgId) => {
    if (selectedPackageIds.includes(pkgId)) {
      if (selectedPackageIds.length === 1) {
        setProjFormError('Please keep at least one service package pricing option selected.');
        return;
      }
      setSelectedPackageIds(selectedPackageIds.filter(id => id !== pkgId));
    } else {
      setSelectedPackageIds([...selectedPackageIds, pkgId]);
      setProjFormError('');
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setProjFormError('Logo file size must be under 15MB.');
        return;
      }
      setProjLogoFile(file);
      setProjLogoPreview(URL.createObjectURL(file));
      setProjFormError('');
    }
  };

  const handleRemoveLogo = () => {
    if (projLogoPreview) {
      URL.revokeObjectURL(projLogoPreview);
    }
    setProjLogoFile(null);
    setProjLogoPreview(null);
  };

  const handleOptionalFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      const validFiles = files.filter(f => f.size <= 50 * 1024 * 1024);
      if (validFiles.length < files.length) {
        setProjFormError('Some files exceeded the 50MB limit and were skipped.');
      }
      setProjOptionalFiles(prev => [...prev, ...validFiles]);
      setProjFormError('');
    }
  };

  const handleRemoveOptionalFile = (indexToRemove) => {
    setProjOptionalFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleStartProjectSubmit = async (e) => {
    e.preventDefault();
    setProjFormError('');

    if (selectedPackages.length === 0) {
      setProjFormError('Please select at least one service package pricing option.');
      return;
    }

    if (!projRequirements.trim()) {
      setProjFormError('Please describe your requirements with texts.');
      return;
    }

    setProjSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('customer_name', currentUser?.name || name.trim() || 'Verified Client');
      formData.append('customer_email', currentUser?.email || email.trim());
      if (currentUser?.phone || phone) formData.append('customer_phone', currentUser?.phone || phone);
      if (currentUser?.company_name || company) formData.append('company_name', currentUser?.company_name || company);
      
      const titleToUse = projTitle.trim() || 
        `${selectedPackages.map(s => s.plan_name).join(' + ')} Project`;
      formData.append('project_title', titleToUse);
      
      // Store formatted packages with their exact pricing
      const servicesSelectedStrings = selectedPackages.map(s => 
        `${s.service_name || s.category_name || s.service_id}: ${s.plan_name} ($${s.price})`
      );
      formData.append('services_selected', JSON.stringify(servicesSelectedStrings));

      // Pass calculated investment with bundle discount details
      const budgetValue = bundleDiscountPercent > 0
        ? `$${discountedTotal} ($${originalTotal} with ${bundleDiscountPercent}% Multi-Service Bundle Discount)`
        : `$${originalTotal}`;
      formData.append('budget', budgetValue);

      formData.append('requirements', projRequirements.trim());
      formData.append('timeline', projTimeline);
      if (projExternalLinks.trim()) formData.append('external_links', projExternalLinks.trim());

      // Append logo if provided and Web Development package is selected
      if (projLogoFile) {
        formData.append('logo_file', projLogoFile);
      }

      // Append optional files, images, videos
      if (projOptionalFiles.length > 0) {
        projOptionalFiles.forEach(file => {
          formData.append('attachments', file);
        });
      }

      const res = await submitClientProject(formData);

      if (res && res.project) {
        setProjects(prev => [res.project, ...prev]);
        setSuccessMessage(`Project '${res.project.project_title}' launched successfully! Hafiz Ahmad Raza has received your scope.`);
        // Reset form
        setProjTitle('');
        setProjRequirements('');
        setSelectedPackageIds([18]);
        setActiveModalCategory('web_development');
        if (projLogoPreview) URL.revokeObjectURL(projLogoPreview);
        setProjLogoFile(null);
        setProjLogoPreview(null);
        setProjOptionalFiles([]);
        setProjExternalLinks('');
        setIsStartProjectOpen(false);
      }
    } catch (err) {
      setProjFormError(err.message || 'Failed to submit project request. Please try again.');
    } finally {
      setProjSubmitting(false);
    }
  };

  // 1. Client Login (Subsequent access with email and password)
  const handleLogin = async (e) => {
    e.preventDefault();
    clearMessages();
    if (!email.trim() || !password) {
      setErrorMessage('Please provide both your work email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await clientLogin({
        email: email.trim(),
        password
      });

      if (res.needs_verification) {
        setAuthMode('verify');
        setSuccessMessage(res.message);
        setResendCooldown(45);
        return;
      }

      if (res.success && res.token) {
        localStorage.setItem('har_client_token', res.token);
        localStorage.setItem('har_client_user', JSON.stringify(res.user));
        setCurrentUser(res.user);
        setIsLoggedIn(true);
        setPassword('');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // 2. Client Register (First time account creation with email verification)
  const handleRegister = async (e) => {
    e.preventDefault();
    clearMessages();
    if (!name.trim() || !email.trim() || !password) {
      setErrorMessage('Please fill in your name, work email, and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }

    setLoading(true);
    try {
      const res = await clientRegister({
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
        company_name: company.trim() || undefined
      });

      if (res.already_registered) {
        setAuthMode('login');
        setErrorMessage(res.message);
        return;
      }

      if (res.needs_verification) {
        setAuthMode('verify');
        if (res.sent_via_smtp === false) {
          setErrorMessage(res.message);
        } else {
          setSuccessMessage(res.message || 'Verification code sent to your email.');
        }
        setResendCooldown(45);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  // 3. Client Verify Code (Activates account and logs in)
  const handleVerifyCode = async (e) => {
    e.preventDefault();
    clearMessages();
    if (!verificationCode.trim()) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }
    setLoading(true);
    try {
      const res = await clientVerifyEmail({
        email: email.trim(),
        code: verificationCode.trim()
      });

      if (res.success && res.token) {
        localStorage.setItem('har_client_token', res.token);
        localStorage.setItem('har_client_user', JSON.stringify(res.user));
        setCurrentUser(res.user);
        setIsLoggedIn(true);
        setVerificationCode('');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Verification code is invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  // 4. Resend Verification Code
  const handleResendCode = async () => {
    if (resendCooldown > 0 || !email.trim()) return;
    clearMessages();
    setLoading(true);
    try {
      const res = await clientResendCode({ email: email.trim() });
      if (res.sent_via_smtp === false) {
        setErrorMessage(res.message);
      } else {
        setSuccessMessage(res.message || 'New verification code dispatched.');
      }
      setResendCooldown(45);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to resend verification code.');
    } finally {
      setLoading(false);
    }
  };

  // 5. Client Forgot Password (Send reset code)
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    clearMessages();
    if (!email.trim()) {
      setErrorMessage('Please provide your registered work email.');
      return;
    }
    setLoading(true);
    try {
      const res = await clientForgotPassword({ email: email.trim() });
      setAuthMode('reset');
      if (res.sent_via_smtp === false) {
        setErrorMessage(res.message);
      } else {
        setSuccessMessage(res.message || 'Password reset code sent to your email.');
      }
      setResendCooldown(45);
    } catch (err) {
      setErrorMessage(err.message || 'Could not process password reset.');
    } finally {
      setLoading(false);
    }
  };

  // 6. Client Reset Password (Verify code + set new password)
  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearMessages();
    if (!verificationCode.trim() || !password) {
      setErrorMessage('Please enter the verification code and your new password.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('New password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }
    setLoading(true);
    try {
      const res = await clientResetPassword({
        email: email.trim(),
        code: verificationCode.trim(),
        new_password: password
      });

      if (res.success && res.token) {
        localStorage.setItem('har_client_token', res.token);
        localStorage.setItem('har_client_user', JSON.stringify(res.user));
        setCurrentUser(res.user);
        setIsLoggedIn(true);
        setPassword('');
        setConfirmPassword('');
        setVerificationCode('');
        setSuccessMessage('Password reset successfully! Welcome back.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Password reset failed. Invalid or expired code.');
    } finally {
      setLoading(false);
    }
  };

  // 7. Client Continue with Google
  const handleGoogleAuthSuccess = async (googlePayload) => {
    setLoading(true);
    clearMessages();
    try {
      const res = await clientGoogleAuth(googlePayload);
      if (res.success && res.token) {
        if (res.is_new_account || res.needs_password) {
          setPendingGoogleAuth({ token: res.token, user: res.user });
          setEmail(res.user?.email || '');
          setName(res.user?.name || '');
          setPassword('');
          setConfirmPassword('');
          setShowGoogleNewPassword(false);
          setAuthMode('set-password');
          setSuccessMessage(
            res.message ||
            'Account created with Google! Set a password below so you can sign in anytime using your Gmail and password.'
          );
          return;
        }
        localStorage.setItem('har_client_token', res.token);
        localStorage.setItem('har_client_user', JSON.stringify(res.user));
        setPendingGoogleAuth(null);
        setCurrentUser(res.user);
        setIsLoggedIn(true);
        setSuccessMessage(res.message || 'Signed in with Google successfully!');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  // 7b. Set Initial Password immediately after creating a new account with Google
  const handleSetGooglePassword = async (e) => {
    e.preventDefault();
    clearMessages();
    if (!pendingGoogleAuth?.token) {
      setErrorMessage('Google session expired. Please click Continue with Google again.');
      setAuthMode('login');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }
    setLoading(true);
    try {
      const res = await clientSetPassword(
        {
          new_password: password
        },
        pendingGoogleAuth.token
      );
      if (res.success && res.token) {
        localStorage.setItem('har_client_token', res.token);
        localStorage.setItem('har_client_user', JSON.stringify(res.user));
        setPendingGoogleAuth(null);
        setCurrentUser(res.user);
        setIsLoggedIn(true);
        setPassword('');
        setConfirmPassword('');
        setShowGoogleNewPassword(false);
        setAuthMode('login');
        setSuccessMessage(res.message || 'Password saved! You can now sign in with your Gmail and password anytime.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // 8. Client Profile & Settings Handlers
  const PRESET_AVATARS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
  ];

  const handleAvatarFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSettingsError('');
    setSettingsSuccess('');

    // Instant local preview
    const reader = new FileReader();
    reader.onload = () => {
      setSettingsAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);

    try {
      setSettingsSaving(true);
      const res = await clientUploadAvatar(file);
      if (res.success && res.avatar_url) {
        setSettingsAvatarUrl(res.avatar_url);
        if (res.user) {
          setCurrentUser(res.user);
          localStorage.setItem('har_client_user', JSON.stringify(res.user));
        }
        if (res.token) {
          localStorage.setItem('har_client_token', res.token);
        }
        setSettingsSuccess('Profile picture uploaded and updated successfully!');
      }
    } catch (err) {
      console.warn('Avatar direct upload notice:', err);
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsError('');
    setSettingsSuccess('');

    if (!settingsName.trim()) {
      setSettingsError('Full name cannot be empty.');
      return;
    }
    if (!settingsEmail.trim() || !settingsEmail.includes('@')) {
      setSettingsError('Please provide a valid email address.');
      return;
    }

    if (settingsNewPassword) {
      if (settingsNewPassword.length < 6) {
        setSettingsError('New password must be at least 6 characters long.');
        return;
      }
      if (settingsNewPassword !== settingsConfirmPassword) {
        setSettingsError('New password and password confirmation do not match.');
        return;
      }
    }

    setSettingsSaving(true);
    try {
      const payload = {
        name: settingsName.trim(),
        email: settingsEmail.trim().toLowerCase(),
        company_name: settingsCompany.trim() || undefined,
        phone: settingsPhone.trim() || undefined,
        avatar_url: settingsAvatarUrl || undefined,
        current_password: settingsCurrentPassword || undefined,
        new_password: settingsNewPassword || undefined
      };

      const res = await clientUpdateProfile(payload);
      if (res.success) {
        setSettingsSuccess(res.message || 'Profile and security settings saved successfully!');
        if (res.user) {
          setCurrentUser(res.user);
          localStorage.setItem('har_client_user', JSON.stringify(res.user));
        }
        if (res.token) {
          localStorage.setItem('har_client_token', res.token);
        }
        setSettingsCurrentPassword('');
        setSettingsNewPassword('');
        setSettingsConfirmPassword('');
      }
    } catch (err) {
      setSettingsError(err.message || 'Failed to update profile settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  return (
    <section id="customer-portal" className="py-6 sm:py-10 relative bg-slate-950/80 border-t border-slate-800/80">
      
      {/* Background glow */}
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">

        {!isLoggedIn ? (
          /* Authentication Container */
          <div className="max-w-md mx-auto p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-md space-y-6">
            
            {/* Header Icon & Title */}
            <div className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mx-auto shadow-md shadow-cyan-500/10">
                {authMode === 'verify' ? (
                  <Mail className="w-6 h-6 text-cyan-400" />
                ) : authMode === 'forgot' || authMode === 'reset' ? (
                  <KeyRound className="w-6 h-6 text-orange-400" />
                ) : authMode === 'set-password' ? (
                  <KeyRound className="w-6 h-6 text-emerald-400" />
                ) : (
                  <Lock className="w-6 h-6 text-cyan-400" />
                )}
              </div>

              <h3 className="text-lg font-bold text-white">
                {authMode === 'login' && 'Client Portal Access'}
                {authMode === 'register' && 'Create Client Account'}
                {authMode === 'verify' && 'Verify Your Email'}
                {authMode === 'forgot' && 'Reset Client Password'}
                {authMode === 'reset' && 'Set New Password'}
                {authMode === 'set-password' && 'Set Your Workspace Password'}
              </h3>
              
              <p className="text-xs text-slate-400">
                {authMode === 'login' && 'Enter your work email and password to access your workspace.'}
                {authMode === 'register' && 'Sign up to access milestones, Google Meet links, and deliverables.'}
                {authMode === 'verify' && `We sent a 6-digit verification code to ${email}`}
                {authMode === 'forgot' && 'Enter your email to receive a password reset verification code.'}
                {authMode === 'reset' && 'Enter the code sent to your email along with your new password.'}
                {authMode === 'set-password' && 'Create a password so you can log in later with your Gmail and password.'}
              </p>
            </div>

            {/* Notification Banners */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* ================= MODE 1: LOGIN ================= */}
            {authMode === 'login' && (
              <div className="space-y-4">
                <GoogleAuthButton
                  label="Continue with Google"
                  role="client"
                  onSuccess={handleGoogleAuthSuccess}
                  onError={(err) => setErrorMessage(err)}
                />

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-800"></div>
                  <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Or continue with work email</span>
                  <div className="flex-grow border-t border-slate-800"></div>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-300">Password</label>
                      <button
                        type="button"
                        onClick={() => { setAuthMode('forgot'); clearMessages(); }}
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <RotateCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Authenticating...</span>
                      </>
                    ) : (
                      <span>Sign In to Workspace</span>
                    )}
                  </button>

                  <div className="pt-2 text-center text-xs text-slate-400">
                    First time here?{' '}
                    <button
                      type="button"
                      onClick={() => { setAuthMode('register'); clearMessages(); }}
                      className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline cursor-pointer"
                    >
                      Create a Client Account
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ================= MODE 2: REGISTER ================= */}
            {authMode === 'register' && (
              <div className="space-y-4">
                <GoogleAuthButton
                  label="Sign up with Google"
                  role="client"
                  onSuccess={handleGoogleAuthSuccess}
                  onError={(err) => setErrorMessage(err)}
                />

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-800"></div>
                  <span className="flex-shrink mx-3 text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Or register with email</span>
                  <div className="flex-grow border-t border-slate-800"></div>
                </div>

                <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Work Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Company (Optional)</label>
                    <input
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Apex Ltd"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Create Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending Verification Code...</span>
                    </>
                  ) : (
                    <span>Register & Verify Email</span>
                  )}
                </button>

                <div className="pt-2 text-center text-xs text-slate-400">
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); clearMessages(); }}
                    className="text-cyan-400 hover:text-cyan-300 font-bold hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              </form>
            </div>
          )}

            {/* ================= MODE 3: VERIFY EMAIL ================= */}
            {authMode === 'verify' && (
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Enter 6-Digit Email Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    autoFocus
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-3 text-center text-xl font-mono tracking-widest text-cyan-300 placeholder-slate-700 focus:outline-none focus:border-cyan-500 font-bold"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || verificationCode.length !== 6}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Verifying Code...</span>
                    </>
                  ) : (
                    <span>Confirm & Activate Account</span>
                  )}
                </button>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); clearMessages(); }}
                    className="flex items-center gap-1 hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    disabled={resendCooldown > 0 || loading}
                    onClick={handleResendCode}
                    className="text-cyan-400 hover:text-cyan-300 disabled:opacity-40 disabled:cursor-not-allowed font-medium cursor-pointer"
                  >
                    {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
                  </button>
                </div>
              </form>
            )}

            {/* ================= MODE 4: FORGOT PASSWORD ================= */}
            {authMode === 'forgot' && (
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Your Registered Work Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Dispatching Reset Code...</span>
                    </>
                  ) : (
                    <span>Send Verification Code</span>
                  )}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); clearMessages(); }}
                    className="text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 mx-auto cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                </div>
              </form>
            )}

            {/* ================= MODE 5: RESET PASSWORD ================= */}
            {authMode === 'reset' && (
              <form onSubmit={handleResetPassword} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-center text-lg font-mono tracking-widest text-orange-300 placeholder-slate-700 focus:outline-none focus:border-orange-500 font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || verificationCode.length !== 6}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <span>Reset Password & Enter Portal</span>
                  )}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); clearMessages(); }}
                    className="text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 mx-auto cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to Sign In</span>
                  </button>
                </div>
              </form>
            )}

            {/* ================= MODE 6: SET PASSWORD AFTER GOOGLE SIGNUP ================= */}
            {authMode === 'set-password' && (
              <form onSubmit={handleSetGooglePassword} className="space-y-4">
                {pendingGoogleAuth?.user && (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-950/80 border border-emerald-500/30">
                    {pendingGoogleAuth.user.avatar_url ? (
                      <img
                        src={pendingGoogleAuth.user.avatar_url}
                        alt={pendingGoogleAuth.user.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-sm shrink-0">
                        {(pendingGoogleAuth.user.name || 'G').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">{pendingGoogleAuth.user.name}</p>
                      <p className="text-[11px] font-mono text-emerald-300 truncate">{pendingGoogleAuth.user.email}</p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                      Google Verified
                    </span>
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Create Password</label>
                  <div className="relative">
                    <input
                      type={showGoogleNewPassword ? 'text' : 'password'}
                      required
                      autoFocus
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3.5 pr-10 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGoogleNewPassword(!showGoogleNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      {showGoogleNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Confirm Password</label>
                  <input
                    type={showGoogleNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:opacity-95 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving Password...</span>
                    </>
                  ) : (
                    <span>Save Password & Enter Workspace</span>
                  )}
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingGoogleAuth(null);
                      setPassword('');
                      setConfirmPassword('');
                      setAuthMode('login');
                      clearMessages();
                    }}
                    className="text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 mx-auto cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Use a different account</span>
                  </button>
                </div>
              </form>
            )}

          </div>
        ) : (
          /* Active Client Dashboard Workspace */
          <div className="max-w-5xl mx-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
            
            {/* Top Workspace Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
              <div className="flex items-center gap-4">
                {/* Profile Picture with Quick Settings / Change Trigger */}
                <div 
                  onClick={() => setActiveTab('settings')}
                  className="relative group cursor-pointer shrink-0"
                  title="Click to change your profile picture in Settings"
                >
                  {currentUser?.avatar_url ? (
                    <img
                      src={currentUser.avatar_url}
                      alt={currentUser.name}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-slate-700 group-hover:border-blue-500 shadow-md shadow-blue-500/20 transition-all"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 border-2 border-slate-700 group-hover:border-blue-400 flex items-center justify-center text-white font-black text-xl shadow-md transition-all">
                      {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'C'}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-slate-950/70 rounded-2xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-bold">
                    <Camera className="w-5 h-5 text-blue-400 drop-shadow" />
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-white">Welcome back, {currentUser?.name}!</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Verified Client Account
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                    <span>{currentUser?.company_name || 'Enterprise Client'}</span>
                    <span>&bull;</span>
                    <span className="font-mono text-slate-300">{currentUser?.email}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === 'settings'
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/30'
                      : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700'
                  }`}
                  title="Manage profile, picture, email and password"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Settings</span>
                </button>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
                <button
                  onClick={onBookMeeting}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-1.5 hover:opacity-90"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Book Review Call</span>
                </button>
              </div>
            </div>

            {/* Sub-tab Navigation */}
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 text-xs overflow-x-auto">
              {[
                { id: 'projects', label: `Active Projects (${projects.length})` },
                { id: 'meetings', label: `Scheduled Google Meets (${meetings.length})` },
                { id: 'invoices', label: `Invoices & Statements (${invoices.length})` },
                { id: 'settings', label: `Account Settings`, icon: Settings }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    activeTab === t.id
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {t.icon && <t.icon className="w-3.5 h-3.5" />}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Projects Tab */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                
                {/* 3 Core Options Panel - Always visible even when Client has Active Projects */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950 border border-slate-800 shadow-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                    <div>
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-orange-400" />
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider">
                          Client Project Command Center
                        </h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Choose an action below to collaborate directly with Hafiz Ahmad Raza:
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[11px] font-mono">
                      <span>3 Action Options</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    {/* Option 1: Book A Strategy Call */}
                    <button
                      type="button"
                      onClick={handleBookCall}
                      className="p-4 rounded-xl bg-slate-950/80 hover:bg-blue-950/30 border border-slate-800 hover:border-blue-500/50 transition-all text-left group flex flex-col justify-between space-y-3 cursor-pointer shadow-md hover:shadow-blue-500/10"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Calendar className="w-5 h-5 text-orange-400" />
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20 font-bold">
                          Option 1
                        </span>
                      </div>
                      <div>
                        <h5 className="text-sm font-black text-white group-hover:text-blue-300 transition-colors flex items-center gap-1.5">
                          <span>Book A Strategy Call</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-orange-400" />
                        </h5>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          Schedule a direct 1-on-1 video call on Google Meet to discuss architecture, timeline, and ROI.
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-800/80 text-[11px] font-bold text-orange-400 flex items-center gap-1">
                        <span>Go to Booking Page &rarr;</span>
                      </div>
                    </button>

                    {/* Option 2: Start Project */}
                    <button
                      type="button"
                      onClick={() => setIsStartProjectOpen(true)}
                      className="p-4 rounded-xl bg-gradient-to-br from-cyan-950/40 via-slate-950/90 to-slate-950 hover:from-cyan-950/60 border-2 border-cyan-500/50 hover:border-cyan-400 transition-all text-left group flex flex-col justify-between space-y-3 cursor-pointer shadow-lg shadow-cyan-500/15 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Rocket className="w-5 h-5 text-cyan-300" />
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold uppercase tracking-wider">
                          Option 2 &bull; Launch
                        </span>
                      </div>
                      <div>
                        <h5 className="text-sm font-black text-white group-hover:text-cyan-300 transition-colors flex items-center gap-1.5">
                          <span>Start Project</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-cyan-400" />
                        </h5>
                        <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                          Select service packages by pricing options, describe requirements, attach brand logo & files to launch your sprint.
                        </p>
                      </div>
                      <div className="pt-2 border-t border-cyan-500/20 text-[11px] font-bold text-cyan-300 flex items-center gap-1">
                        <span>Open Project Form &rarr;</span>
                      </div>
                    </button>

                    {/* Option 3: Explore Projects */}
                    <button
                      type="button"
                      onClick={handleExplore}
                      className="p-4 rounded-xl bg-slate-950/80 hover:bg-indigo-950/30 border border-slate-800 hover:border-indigo-500/50 transition-all text-left group flex flex-col justify-between space-y-3 cursor-pointer shadow-md hover:shadow-indigo-500/10"
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Compass className="w-5 h-5 text-indigo-400" />
                        </div>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold">
                          Option 3
                        </span>
                      </div>
                      <div>
                        <h5 className="text-sm font-black text-white group-hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                          <span>Explore Projects</span>
                          <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-indigo-400" />
                        </h5>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          Browse our full showcase gallery of completed client websites, AI chatbots, and voice systems.
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-800/80 text-[11px] font-bold text-indigo-400 flex items-center gap-1">
                        <span>Go to Projects Page &rarr;</span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Projects List or Empty State */}
                {projects.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
                      <Briefcase className="w-6 h-6 text-orange-400" />
                    </div>
                    <h4 className="text-sm font-bold text-white">No Active Sprints Running Yet</h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                      Your verified client workspace is active. You can launch a project with custom requirements, schedule a direct strategy call, or explore our portfolio using the 3 options above.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        onClick={() => setIsStartProjectOpen(true)}
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 cursor-pointer hover:opacity-90 flex items-center gap-1.5"
                      >
                        <Rocket className="w-3.5 h-3.5" />
                        <span>Start Project</span>
                      </button>
                      <button
                        onClick={handleBookCall}
                        className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 cursor-pointer flex items-center gap-1.5"
                      >
                        <Calendar className="w-3.5 h-3.5 text-orange-400" />
                        <span>Book Strategy Call</span>
                      </button>
                      <button
                        onClick={handleExplore}
                        className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 cursor-pointer flex items-center gap-1.5"
                      >
                        <Compass className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Explore Projects</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-cyan-400" />
                        <span>Your Active Deliverables & Engineering Sprints ({projects.length})</span>
                      </h4>
                      <span className="text-[11px] text-slate-500 font-mono">Real-time status updates</span>
                    </div>

                    {projects.map((p) => {
                      let services = [];
                      if (Array.isArray(p.services_selected)) {
                        services = p.services_selected;
                      } else if (typeof p.services_selected === 'string') {
                        try {
                          services = JSON.parse(p.services_selected);
                        } catch (e) {
                          services = p.services_selected.split(',').map(s => s.trim());
                        }
                      }

                      let attachments = [];
                      if (Array.isArray(p.attachment_files)) {
                        attachments = p.attachment_files;
                      } else if (typeof p.attachment_files === 'string') {
                        try {
                          attachments = JSON.parse(p.attachment_files);
                        } catch (e) {
                          attachments = [];
                        }
                      }

                      return (
                        <div key={p.id} className="p-6 rounded-2xl bg-slate-950/90 border border-slate-800/90 hover:border-slate-700 transition-all space-y-4 shadow-xl">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2.5">
                                <h4 className="text-base font-bold text-white">{p.title || p.project_title || p.name}</h4>
                                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold">
                                  {p.status || 'Active Sprint'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                                <span>Lead Architect: {p.lead_architect || 'Hafiz Ahmad Raza'}</span>
                                {p.budget && <span>&bull; Investment: <strong className="text-emerald-400 font-mono">{p.budget}</strong></span>}
                                {p.timeline && <span>&bull; Timeline: {p.timeline}</span>}
                                {p.created_at && <span>&bull; Submitted: {new Date(p.created_at).toLocaleDateString()}</span>}
                              </p>
                            </div>

                            <button
                              onClick={handleBookCall}
                              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                            >
                              <Calendar className="w-3.5 h-3.5 text-orange-400" />
                              <span>Discuss on Strategy Call</span>
                            </button>
                          </div>

                          {/* Selected Services Tags */}
                          {services && services.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-[10px] uppercase font-mono text-slate-500">Services:</span>
                              {services.map((svc, idx) => (
                                <span key={idx} className="text-[11px] px-2.5 py-0.5 rounded-lg bg-cyan-950/40 text-cyan-300 border border-cyan-800/50 font-medium">
                                  {svc}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Requirements & Description */}
                          {(p.requirements || p.description) && (
                            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-300 leading-relaxed space-y-1">
                              <span className="text-[10px] uppercase font-mono text-slate-500 block">Requirements & Scope:</span>
                              <p className="whitespace-pre-wrap">{p.requirements || p.description}</p>
                            </div>
                          )}

                          {/* Logo and Attachments Row */}
                          {(p.logo_url || (attachments && attachments.length > 0) || p.external_links) && (
                            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-900">
                              {/* Logo preview */}
                              {p.logo_url && (
                                <div className="flex items-center gap-2.5 p-2 px-3 rounded-xl bg-slate-900/90 border border-blue-500/30">
                                  <img
                                    src={p.logo_url}
                                    alt="Brand Logo"
                                    className="w-8 h-8 object-contain rounded bg-slate-950 p-0.5"
                                  />
                                  <div>
                                    <span className="text-[11px] font-bold text-white block">Brand Logo Attached</span>
                                    <a
                                      href={p.logo_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-[10px] text-blue-400 hover:underline flex items-center gap-1"
                                    >
                                      <span>View Full Size</span>
                                      <ExternalLink className="w-2.5 h-2.5" />
                                    </a>
                                  </div>
                                </div>
                              )}

                              {/* Attached Media/Files */}
                              {attachments && attachments.map((att, idx) => (
                                <div key={idx} className="flex items-center gap-2 p-2 px-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
                                  {att.type && att.type.startsWith('video/') ? (
                                    <Film className="w-4 h-4 text-purple-400 shrink-0" />
                                  ) : att.type && att.type.startsWith('image/') ? (
                                    <Image className="w-4 h-4 text-cyan-400 shrink-0" />
                                  ) : (
                                    <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                                  )}
                                  <span className="text-slate-300 max-w-[150px] truncate">{att.name}</span>
                                  <a
                                    href={att.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-cyan-400 hover:text-cyan-300 p-0.5"
                                    title="Open attachment"
                                  >
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              ))}

                              {/* Cloud link */}
                              {p.external_links && (
                                <a
                                  href={p.external_links.startsWith('http') ? p.external_links : `https://${p.external_links}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-indigo-400 hover:underline flex items-center gap-1 p-2 px-3 rounded-xl bg-indigo-950/20 border border-indigo-900/40"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Cloud Design/Video Link</span>
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            )}

            {/* Meetings Tab */}
            {activeTab === 'meetings' && (
              <div className="space-y-3">
                {meetings.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                    <Calendar className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <h4 className="text-sm font-bold text-white">No Scheduled Google Meets</h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      You haven't scheduled any strategy calls yet. Book a direct 1-on-1 consultation with Hafiz Ahmad Raza anytime.
                    </p>
                    <button
                      onClick={onBookMeeting}
                      className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs cursor-pointer hover:opacity-90"
                    >
                      Book Strategy Session
                    </button>
                  </div>
                ) : (
                  meetings.map((m) => (
                    <div key={m.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-white">{m.service_interest || 'Strategy Consultation with Hafiz Ahmad Raza'}</h4>
                        <p className="text-[11px] text-slate-400">{m.meeting_date} at {m.meeting_time}</p>
                      </div>
                      <a
                        href={m.google_meet_url || 'https://meet.google.com/wdw-gpfr-bez'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-blue-500/15 text-blue-300 border border-blue-500/30 text-xs font-bold flex items-center gap-1.5 hover:bg-blue-500/25 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-orange-400" />
                        Join Google Meet
                      </a>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Invoices Tab */}
            {activeTab === 'invoices' && (
              <div className="space-y-3">
                {invoices.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <FileText className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                    <h4 className="text-sm font-bold text-white">No Invoices or Statements Yet</h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                      All payment receipts, invoices, and confirmed deliverables statements will appear here once an order or milestone is confirmed.
                    </p>
                  </div>
                ) : (
                  invoices.map((inv) => (
                    <div key={inv.id} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-orange-400" />
                        <div>
                          <h4 className="font-bold text-white">{inv.invoice_number || `Invoice #${inv.id}`}</h4>
                          <p className="text-[11px] text-slate-400">{inv.description || inv.service_name}</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded border border-orange-500/30">
                        {inv.status || 'PAID'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ================= SETTINGS TAB ================= */}
            {activeTab === 'settings' && (
              <div className="space-y-8 animate-in fade-in duration-200">
                {/* Header notice */}
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <Settings className="w-4 h-4 text-blue-400" />
                      <span>Account Settings & Profile Security</span>
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Update your workspace profile picture, full name, login email address, and security credentials.
                    </p>
                  </div>
                  {currentUser?.avatar_url && (
                    <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 flex items-center gap-1 shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-blue-400" />
                      Active Avatar Connected
                    </span>
                  )}
                </div>

                {/* Notifications */}
                {settingsSuccess && (
                  <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5 shadow-lg">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="font-medium">{settingsSuccess}</span>
                  </div>
                )}

                {settingsError && (
                  <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 shadow-lg">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span className="font-medium">{settingsError}</span>
                  </div>
                )}

                <form onSubmit={handleSaveSettings} className="space-y-8">
                  {/* 1. Profile Picture Manager */}
                  <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="text-xs font-bold text-white uppercase tracking-wider">Profile Picture</h5>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Upload your photo, select a modern avatar, or keep your authenticated Google account image.
                        </p>
                      </div>
                      {settingsAvatarUrl && (
                        <button
                          type="button"
                          onClick={() => setSettingsAvatarUrl('')}
                          className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove Photo</span>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-6 pt-2">
                      {/* Avatar Preview */}
                      <div className="relative group">
                        {settingsAvatarUrl ? (
                          <img
                            src={settingsAvatarUrl}
                            alt="Profile Avatar"
                            className="w-20 h-20 rounded-3xl object-cover border-2 border-blue-500/60 shadow-xl shadow-blue-500/20"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 border-2 border-slate-700 flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-blue-500/20">
                            {settingsName ? settingsName.charAt(0).toUpperCase() : 'C'}
                          </div>
                        )}
                        <label 
                          htmlFor="avatar-file-input"
                          className="absolute -bottom-1 -right-1 p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white shadow-lg cursor-pointer transition-all hover:scale-105"
                          title="Upload new image"
                        >
                          <Camera className="w-3.5 h-3.5" />
                        </label>
                        <input
                          id="avatar-file-input"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarFileSelect}
                        />
                      </div>

                      {/* Upload Controls & Quick Presets */}
                      <div className="space-y-3 flex-1 text-center sm:text-left">
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            htmlFor="avatar-file-input"
                            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 cursor-pointer transition-all flex items-center gap-1.5"
                          >
                            <UploadCloud className="w-3.5 h-3.5 text-blue-400" />
                            <span>Upload from Device (PNG, JPG, WEBP)</span>
                          </label>
                          {settingsAvatarUrl && (
                            <button
                              type="button"
                              onClick={() => setSettingsAvatarUrl(`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(settingsName || 'Client')}`)}
                              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-medium border border-slate-800 transition-colors cursor-pointer"
                            >
                              Use Initials
                            </button>
                          )}
                        </div>

                        {/* Presets */}
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[10px] uppercase font-mono text-slate-500 block">Or Choose a Quick Preset:</span>
                          <div className="flex items-center gap-2 overflow-x-auto pb-1">
                            {PRESET_AVATARS.map((pAv, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setSettingsAvatarUrl(pAv)}
                                className={`relative rounded-xl overflow-hidden border-2 transition-all p-0.5 cursor-pointer shrink-0 ${
                                  settingsAvatarUrl === pAv ? 'border-blue-500 scale-105' : 'border-slate-800 hover:border-slate-600'
                                }`}
                              >
                                <img src={pAv} alt={`Preset ${idx + 1}`} className="w-8 h-8 rounded-lg object-cover" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 2. Personal & Account Information */}
                  <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-4">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider">Account Credentials & Contact</h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name */}
                      <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                          Full Name <span className="text-rose-400">*</span>
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={settingsName}
                            onChange={(e) => setSettingsName(e.target.value)}
                            placeholder="e.g., Hafiz Ahmad Raza"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                          Account Email (Portal Login) <span className="text-rose-400">*</span>
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            required
                            value={settingsEmail}
                            onChange={(e) => setSettingsEmail(e.target.value)}
                            placeholder="yourname@gmail.com"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                          />
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Changing your email updates where project status updates and login access codes are sent.
                        </p>
                      </div>

                      {/* Company Name */}
                      <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                          Company / Business Name (Optional)
                        </label>
                        <div className="relative">
                          <Briefcase className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={settingsCompany}
                            onChange={(e) => setSettingsCompany(e.target.value)}
                            placeholder="e.g., Nexus Innovations"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                          />
                        </div>
                      </div>

                      {/* Phone / WhatsApp */}
                      <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                          Phone / WhatsApp Number (Optional)
                        </label>
                        <div className="relative">
                          <PhoneCall className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            value={settingsPhone}
                            onChange={(e) => setSettingsPhone(e.target.value)}
                            placeholder="e.g., +1 (555) 019-2834"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Security & Password Change */}
                  <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="text-xs font-bold text-white uppercase tracking-wider">Access Security & Password</h5>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Change or establish your password for logging into your client workspace.
                        </p>
                      </div>
                      <KeyRound className="w-4 h-4 text-orange-400" />
                    </div>

                    <div className="space-y-3.5 pt-1">
                      {/* Current Password */}
                      <div>
                        <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                          Current Password ({currentUser?.has_password === false ? 'Not required — no password set yet' : 'Leave blank if not changing password'})
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type={showCurrentPassword ? "text" : "password"}
                            value={settingsCurrentPassword}
                            onChange={(e) => setSettingsCurrentPassword(e.target.value)}
                            placeholder="Enter current password if set"
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-10 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                          >
                            {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* New Password */}
                        <div>
                          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                            New Password
                          </label>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type={showNewPassword ? "text" : "password"}
                              value={settingsNewPassword}
                              onChange={(e) => setSettingsNewPassword(e.target.value)}
                              placeholder="Minimum 6 characters"
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-10 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                            >
                              {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>

                        {/* Confirm New Password */}
                        <div>
                          <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                            Confirm New Password
                          </label>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="password"
                              value={settingsConfirmPassword}
                              onChange={(e) => setSettingsConfirmPassword(e.target.value)}
                              placeholder="Re-enter new password"
                              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Save Button Row */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-slate-400">
                      All account changes persist automatically in our encrypted database vault.
                    </p>
                    <button
                      type="submit"
                      disabled={settingsSaving}
                      className="w-full sm:w-auto px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white font-bold text-xs shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
                    >
                      {settingsSaving ? (
                        <>
                          <RotateCw className="w-4 h-4 animate-spin" />
                          <span>Saving Changes...</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          <span>Save Settings & Update Profile</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        )}

      </div>

      {/* ================= START NEW PROJECT MODAL ================= */}
      {isStartProjectOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
            onClick={() => !projSubmitting && setIsStartProjectOpen(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-3xl my-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6 z-10 max-h-[90vh] overflow-y-auto text-left">
            
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-800 gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-mono font-semibold">
                  <Rocket className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Launch New Engineering Sprint</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Start Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400">Development Project</span>
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Select your required services, outline your scope, and attach any brand assets or demo files. Hafiz Ahmad Raza will engineer your deliverables.
                </p>
              </div>

              <button
                type="button"
                disabled={projSubmitting}
                onClick={() => setIsStartProjectOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Error Message */}
            {projFormError && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <span>{projFormError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleStartProjectSubmit} className="space-y-6">
              
              {/* 1. SELECT SERVICE PACKAGES BY PRICING OPTION (ONE OR MULTIPLE) */}
              <div className="space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-[10px] font-mono font-bold">1</span>
                    <span>Select Service Packages & Pricing Options *</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20 font-bold">
                      {selectedPackages.length} {selectedPackages.length === 1 ? 'Package' : 'Packages'} Selected
                    </span>
                    {bundleDiscountPercent > 0 && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold">
                        {bundleDiscountPercent}% Bundle OFF
                      </span>
                    )}
                  </div>
                </div>

                {/* Service Category Switcher Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-none border-b border-slate-800/80">
                  {SERVICE_CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const isCatActive = activeModalCategory === cat.id;
                    const countInCat = selectedPackages.filter(p => p.service_id === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveModalCategory(cat.id)}
                        className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 border cursor-pointer ${
                          isCatActive
                            ? 'bg-gradient-to-r from-blue-900/40 via-cyan-950/60 to-slate-900 border-cyan-400 text-white shadow-md shadow-cyan-500/20 ring-1 ring-cyan-400/40'
                            : 'bg-slate-950/60 hover:bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800/90'
                        }`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${isCatActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                        <span>{cat.name}</span>
                        <span className="text-[10px] font-mono text-slate-400 font-normal">({cat.badge})</span>
                        {countInCat > 0 && (
                          <span className="w-4 h-4 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-[9px] font-black">
                            {countInCat}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Category Scope Notice */}
                {activeModalCategory === 'web_development' && (
                  <div className="px-3.5 py-2 rounded-xl bg-blue-950/20 border border-blue-500/20 text-[11px] text-blue-300 flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span><strong>Transparent Architecture:</strong> Website development plans exclude hosting fees so you retain 100% domain and server ownership. We deploy & configure DNS/SSL for free.</span>
                  </div>
                )}

                {/* Packages Grid for Active Category */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {allPackages
                    .filter(pkg => pkg.service_id === activeModalCategory)
                    .map((pkg) => {
                      const isSelected = selectedPackageIds.includes(pkg.id);
                      return (
                        <div
                          key={pkg.id}
                          onClick={() => togglePackage(pkg.id)}
                          className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between relative select-none group ${
                            isSelected
                              ? 'bg-gradient-to-br from-cyan-950/40 via-slate-900/90 to-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40'
                              : 'bg-slate-950/70 hover:bg-slate-900/90 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <div className="space-y-2">
                            {/* Card Header */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="space-y-1 pr-6">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h5 className="text-xs sm:text-sm font-black text-white group-hover:text-cyan-300 transition-colors">
                                    {pkg.plan_name}
                                  </h5>
                                  {pkg.badge && (
                                    <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-full border ${
                                      pkg.is_popular
                                        ? 'bg-gradient-to-r from-amber-400/20 to-orange-500/20 text-orange-300 border-orange-400/50'
                                        : 'bg-slate-800 text-slate-300 border-slate-700'
                                    }`}>
                                      {pkg.badge}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-slate-400 leading-snug">
                                  {pkg.tagline}
                                </p>
                              </div>

                              {/* Checkbox indicator */}
                              <div className={`absolute top-3.5 right-3.5 w-5 h-5 rounded-lg flex items-center justify-center border transition-all ${
                                isSelected
                                  ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-md shadow-cyan-500/30'
                                  : 'border-slate-700 bg-slate-900 text-transparent group-hover:border-slate-600'
                              }`}>
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              </div>
                            </div>

                            {/* Price & Delivery Row */}
                            <div className="pt-2 border-t border-slate-800/80 flex items-baseline justify-between">
                              <div className="flex items-baseline gap-1">
                                <span className="text-xl sm:text-2xl font-black text-white text-emerald-400">
                                  ${pkg.price}
                                </span>
                                <span className="text-[10px] text-slate-400 font-semibold uppercase">
                                  /one-time
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400">
                                <Clock className="w-3 h-3" />
                                <span>{pkg.delivery_days} Business Days</span>
                              </div>
                            </div>

                            {/* Features Preview */}
                            {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                              <ul className="pt-2 border-t border-slate-800/60 space-y-1 text-xs text-slate-300">
                                {pkg.features.slice(0, 3).map((feat, fIdx) => (
                                  <li key={fIdx} className="flex items-start gap-1.5 leading-snug">
                                    <CheckCircle2 className="w-3 h-3 text-cyan-400 shrink-0 mt-0.5" />
                                    <span className="text-[10px] text-slate-300">{feat}</span>
                                  </li>
                                ))}
                                {pkg.features.length > 3 && (
                                  <li className="text-[9px] text-slate-500 font-mono italic pl-4">
                                    + {pkg.features.length - 3} more specifications
                                  </li>
                                )}
                              </ul>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Selected Packages Scope & Live Investment Breakdown */}
                {selectedPackages.length > 0 && (
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/30 space-y-3 shadow-inner">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold block">
                          Selected Scope ({selectedPackages.length} {selectedPackages.length === 1 ? 'Package' : 'Packages'}):
                        </span>
                        {bundleDiscountPercent > 0 && (
                          <div className="inline-flex items-center gap-1.5 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                            <Sparkles className="w-3 h-3 text-emerald-400" />
                            <span>{bundleDiscountPercent}% Multi-Service Bundle Discount Applied!</span>
                          </div>
                        )}
                      </div>

                      {/* Total Investment Display */}
                      <div className="text-left sm:text-right flex sm:flex-col items-baseline sm:items-end justify-between gap-1.5 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                        <span className="text-[10px] uppercase font-mono text-slate-400">Total Investment:</span>
                        <div className="flex items-baseline gap-2">
                          {bundleDiscountPercent > 0 && (
                            <span className="text-xs text-slate-500 line-through font-mono">
                              ${originalTotal}
                            </span>
                          )}
                          <span className="text-xl font-black text-emerald-400 font-mono">
                            ${discountedTotal}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Chips for Selected Packages */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {selectedPackages.map((pkg) => (
                        <span
                          key={pkg.id}
                          className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-cyan-950/60 text-cyan-300 border border-cyan-800/60"
                        >
                          <span className="font-semibold text-white">{pkg.plan_name}</span>
                          <span className="text-[10px] font-mono text-cyan-400 font-bold">(${pkg.price})</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePackage(pkg.id);
                            }}
                            className="hover:text-rose-400 ml-0.5 p-0.5 cursor-pointer text-slate-400"
                            title="Remove package"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 2. IMPORTANT OPTION: BRAND LOGO IMAGE FOR WEBSITE DEVELOPMENT */}
              {hasWebDevSelected && (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-950/40 via-slate-900/90 to-slate-950 border-2 border-blue-500/50 shadow-xl shadow-blue-500/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-blue-500/20 text-blue-300 shrink-0">
                        <Image className="w-5 h-5 text-orange-400" />
                      </div>
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                          <span>Brand Logo Image (for Web Development)</span>
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40 font-bold">
                            Important Option
                          </span>
                        </h4>
                        <p className="text-[11px] text-slate-400">
                          Upload your high-resolution brand logo (PNG transparent, SVG, JPG, WebP).
                        </p>
                      </div>
                    </div>
                    {projLogoFile && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  {!projLogoFile ? (
                    <label className="border-2 border-dashed border-blue-500/40 hover:border-blue-400 rounded-xl p-4 sm:p-5 flex flex-col items-center justify-center cursor-pointer bg-slate-950/50 hover:bg-blue-950/20 transition-all group">
                      <UploadCloud className="w-8 h-8 text-blue-400 group-hover:scale-110 transition-transform mb-1.5" />
                      <span className="text-xs font-semibold text-white">Click or drag & drop logo image here</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">Supports PNG (transparent recommended), SVG, JPG, WebP (up to 15MB)</span>
                      <span className="text-[10px] text-slate-500 mt-1 italic">Don't have a logo yet? Leave blank and our design team will architect one for you.</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml,image/webp"
                        onChange={handleLogoChange}
                        className="hidden"
                      />
                    </label>
                  ) : (
                    <div className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-950 border border-blue-500/40">
                      {projLogoPreview && (
                        <img
                          src={projLogoPreview}
                          alt="Logo Preview"
                          className="w-14 h-14 object-contain rounded-lg bg-slate-900 border border-slate-800 p-1"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate">{projLogoFile.name}</p>
                        <p className="text-[10px] text-slate-400">{(projLogoFile.size / 1024).toFixed(1)} KB &bull; Logo Attached</p>
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 mt-0.5 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Ready for website header & branding integration
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 3. DESCRIBE REQUIREMENTS WITH TEXTS */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-[10px] font-mono">2</span>
                  <span>Describe Requirements with Texts *</span>
                </label>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Project Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder="e.g. Modern Service Business Platform & AI Lead Bot"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Detailed Project Requirements & Scope *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={projRequirements}
                    onChange={(e) => setProjRequirements(e.target.value)}
                    placeholder="Describe your requirements in detail: What are your main goals? What pages or workflows are needed? What integrations (Stripe, WhatsApp, Google Maps, CRM)? Target audience, design preferences, or reference websites you like..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      Preferred Delivery Timeline
                    </label>
                    <select
                      value={projTimeline}
                      onChange={(e) => setProjTimeline(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      <option value="Urgent (3 - 5 Days)">Urgent (3 - 5 Days)</option>
                      <option value="Standard (1 - 2 Weeks)">Standard (1 - 2 Weeks)</option>
                      <option value="Flexible Timeline">Flexible Timeline</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                      Lead Architect
                    </label>
                    <div className="w-full bg-slate-950/70 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 flex items-center justify-between">
                      <span>Hafiz Ahmad Raza</span>
                      <span className="text-[10px] text-emerald-400 font-mono">Assigned</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. OPTIONAL (FILES, IMAGES AND VIDEOS) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-[10px] font-mono">3</span>
                    <span>Optional (Files, Images and Videos)</span>
                  </label>
                  <span className="text-[10px] text-slate-500 uppercase font-mono">Optional</span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Attach reference screenshots, wireframe mockups, PDF briefs, or screen recording / demo videos (MP4, MOV, WebM, PDF, DOCX, ZIP).
                </p>

                <label className="border border-dashed border-slate-700 hover:border-slate-500 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-slate-950/50 hover:bg-slate-900/60 transition-all group">
                  <UploadCloud className="w-7 h-7 text-slate-400 group-hover:text-cyan-400 group-hover:scale-110 transition-transform mb-1" />
                  <span className="text-xs font-medium text-slate-300">Click to browse or drag & drop files here</span>
                  <span className="text-[10px] text-slate-500 mt-0.5">Multiple files allowed • Images, Videos, PDFs, Documents (Up to 50MB each)</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*,video/*,.pdf,.doc,.docx,.zip,.txt"
                    onChange={handleOptionalFilesChange}
                    className="hidden"
                  />
                </label>

                {/* Attached files list */}
                {projOptionalFiles.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {projOptionalFiles.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                        <div className="flex items-center gap-2.5 truncate">
                          {file.type.startsWith('video/') ? (
                            <Film className="w-4 h-4 text-purple-400 shrink-0" />
                          ) : file.type.startsWith('image/') ? (
                            <Image className="w-4 h-4 text-cyan-400 shrink-0" />
                          ) : (
                            <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                          )}
                          <span className="text-white truncate font-medium">{file.name}</span>
                          <span className="text-[10px] text-slate-500 shrink-0">
                            ({(file.size / (1024 * 1024) > 1 ? (file.size / (1024 * 1024)).toFixed(1) + ' MB' : (file.size / 1024).toFixed(1) + ' KB')})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveOptionalFile(idx)}
                          className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Cloud links */}
                <div className="pt-1">
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">
                    Or Cloud Links (Figma, Loom Video, Google Drive) (Optional)
                  </label>
                  <input
                    type="url"
                    value={projExternalLinks}
                    onChange={(e) => setProjExternalLinks(e.target.value)}
                    placeholder="https://www.figma.com/file/... or https://www.loom.com/share/..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>

              {/* Verified Client Info Bar */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Submitting as: <strong className="text-white">{currentUser?.name || name || 'Client'}</strong> ({currentUser?.email || email})</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400">Direct Queue to Hafiz Ahmad Raza</span>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={projSubmitting}
                  onClick={() => setIsStartProjectOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={projSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 via-teal-400 to-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 hover:opacity-95 transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {projSubmitting ? (
                    <>
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Submitting Project Brief...</span>
                    </>
                  ) : (
                    <>
                      <Rocket className="w-3.5 h-3.5" />
                      <span>Submit Project Brief & Launch {discountedTotal > 0 ? `($${discountedTotal})` : ''}</span>
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}
    </section>
  );
}
