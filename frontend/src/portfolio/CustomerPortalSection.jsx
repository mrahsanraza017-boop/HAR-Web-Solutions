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
  ArrowLeft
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
  fetchBookedMeetings,
  fetchClientProjects,
  fetchClientInvoices 
} from '../api';
import GoogleAuthButton from '../components/GoogleAuthButton';

export default function CustomerPortalSection({ onBookMeeting }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('projects'); // 'projects' | 'meetings' | 'invoices'

  // Auth Card Modes: 'login' | 'register' | 'verify' | 'forgot' | 'reset'
  const [authMode, setAuthMode] = useState('login');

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
    setPassword('');
    setConfirmPassword('');
    setVerificationCode('');
    clearMessages();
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
        localStorage.setItem('har_client_token', res.token);
        localStorage.setItem('har_client_user', JSON.stringify(res.user));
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

  return (
    <section id="customer-portal" className="py-20 relative bg-slate-950/80 border-t border-slate-800/80">
      
      {/* Background glow */}
      <div className="absolute top-1/2 right-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold">
            <ShieldCheck className="w-4 h-4 text-orange-400" />
            Verified Client Account Portal
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Client Hub & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Project Workspace</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Encrypted client workspace protected with custom email verification. Track deliverables, view active engineering sprints, access booked Google Meet strategy calls, and manage your billing.
          </p>
        </div>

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
              </h3>
              
              <p className="text-xs text-slate-400">
                {authMode === 'login' && 'Enter your work email and password to access your workspace.'}
                {authMode === 'register' && 'Sign up to access milestones, Google Meet links, and deliverables.'}
                {authMode === 'verify' && `We sent a 6-digit verification code to ${email}`}
                {authMode === 'forgot' && 'Enter your email to receive a password reset verification code.'}
                {authMode === 'reset' && 'Enter the code sent to your email along with your new password.'}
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

          </div>
        ) : (
          /* Active Client Dashboard Workspace */
          <div className="max-w-5xl mx-auto p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
            
            {/* Top Workspace Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-white">Welcome back, {currentUser?.name}!</h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    Verified Client Account
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {currentUser?.company_name || 'Enterprise Client'} &bull; {currentUser?.email}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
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
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 text-xs">
              {[
                { id: 'projects', label: `Active Projects (${projects.length})` },
                { id: 'meetings', label: `Scheduled Google Meets (${meetings.length})` },
                { id: 'invoices', label: `Invoices & Statements (${invoices.length})` }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Projects Tab */}
            {activeTab === 'projects' && (
              <div className="space-y-4">
                {projects.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
                      <Briefcase className="w-6 h-6 text-orange-400" />
                    </div>
                    <h4 className="text-sm font-bold text-white">No Active Projects Yet</h4>
                    <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                      Your client workspace is active. Once you initiate a development project or confirm an engineering sprint with Hafiz Ahmad Raza, your deliverables, milestones, and staging URLs will be tracked in real-time right here.
                    </p>
                    <button
                      onClick={onBookMeeting}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs shadow-md shadow-orange-500/20 cursor-pointer hover:opacity-90 transition-opacity"
                    >
                      Start Project / Book Consultation
                    </button>
                  </div>
                ) : (
                  projects.map(p => (
                    <div key={p.id} className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-white">{p.title || p.name}</h4>
                          <p className="text-[11px] text-slate-400">Lead Architect: Hafiz Ahmad Raza</p>
                        </div>
                        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                          {p.status || 'Active Sprint'}
                        </span>
                      </div>
                      {p.description && (
                        <p className="text-xs text-slate-300">{p.description}</p>
                      )}
                    </div>
                  ))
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

          </div>
        )}

      </div>
    </section>
  );
}
