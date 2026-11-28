import React, { useState, useEffect } from 'react';
import { 
  Smartphone, 
  Monitor, 
  Sparkles, 
  Phone, 
  MapPin, 
  Star, 
  CheckCircle2, 
  Calendar, 
  ArrowRight, 
  ExternalLink,
  MessageSquare,
  Clock,
  ShieldCheck,
  ChevronRight,
  Send
} from 'lucide-react';

export default function ClientMockupPreview() {
  // Read query params from URL
  const query = new URLSearchParams(window.location.search);
  const businessName = query.get('business') || 'Your Business Name';
  const city = query.get('city') || 'Your Area';
  const category = query.get('category') || 'Local Services';
  const phone = query.get('phone') || '+1 (555) 019-2834';
  const country = query.get('country') || 'USA';

  const [deviceMode, setDeviceMode] = useState('mobile'); // 'mobile' | 'desktop'
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');

  // Pre-filled WhatsApp claim link for HAR Web Solutions
  const waClaimText = encodeURIComponent(
    `Hi Hafiz! I saw the preview concept for "${businessName}" on HAR Web Solutions. We'd like to discuss launching our website ($80 package).`
  );
  // Default WhatsApp owner contact
  const waClaimLink = `https://wa.me/923158699548?text=${waClaimText}`;
  const meetLink = "https://meet.google.com/wdw-gpfr-bez";

  const handleDemoSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      
      {/* Top Demo Bar / Frame Controller */}
      <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 via-teal-400 to-emerald-400 flex items-center justify-center font-black text-slate-950 text-xs shadow-md">
            HAR
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white text-xs tracking-tight">HAR Web Solutions</span>
              <span className="text-[10px] bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.2 rounded font-mono">
                Interactive Preview Concept
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Personalized Demonstration for: <strong className="text-white">{businessName}</strong> ({city})
            </p>
          </div>
        </div>

        {/* Device Switcher */}
        <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setDeviceMode('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              deviceMode === 'mobile' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
          <button
            onClick={() => setDeviceMode('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
              deviceMode === 'desktop' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>

        {/* Claim Buttons */}
        <div className="flex items-center gap-2">
          <a
            href={waClaimLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-sm"
          >
            <MessageSquare className="w-3 h-3" />
            <span>Claim This Website ($80)</span>
          </a>
        </div>
      </header>

      {/* Main Preview Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-radial from-slate-900 to-slate-950 overflow-y-auto">
        <div className={`transition-all duration-300 w-full ${
          deviceMode === 'mobile'
            ? 'max-w-sm rounded-[2.5rem] border-8 border-slate-800 shadow-2xl overflow-hidden bg-slate-900 my-4'
            : 'max-w-5xl rounded-2xl border border-slate-800 shadow-2xl overflow-hidden bg-slate-900'
        }`}>
          
          {/* Mock Client Website Content */}
          <div className="bg-slate-950 text-slate-200 min-h-[700px] flex flex-col text-left">
            
            {/* Mock Top Notice */}
            <div className="bg-gradient-to-r from-cyan-950 via-slate-900 to-cyan-950 border-b border-cyan-800/30 px-4 py-2 text-[11px] text-cyan-300 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-cyan-400" />
                <span>Serving {city} and surrounding areas</span>
              </span>
              <span className="flex items-center gap-1 font-mono font-semibold">
                <Phone className="w-3 h-3 text-emerald-400" />
                <span>{phone}</span>
              </span>
            </div>

            {/* Mock Header */}
            <header className="px-5 py-4 border-b border-slate-850 flex items-center justify-between bg-slate-900/60 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-cyan-600/30 border border-cyan-500/40 flex items-center justify-center text-cyan-300 font-bold text-xs">
                  {businessName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="font-bold text-white text-sm tracking-tight leading-tight">{businessName}</h2>
                  <p className="text-[10px] text-cyan-400 font-medium">{category}</p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-slate-300">
                <span className="hover:text-cyan-400 cursor-pointer">Services</span>
                <span className="hover:text-cyan-400 cursor-pointer">About Us</span>
                <span className="hover:text-cyan-400 cursor-pointer">Reviews</span>
                <button className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs cursor-pointer">
                  Book Now
                </button>
              </div>
            </header>

            {/* Mock Hero Section */}
            <section className="px-6 py-10 text-center space-y-4 bg-gradient-to-b from-slate-900/70 to-slate-950">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-semibold">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span>Top Rated {category} in {city}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Premium {category} Designed for Excellence
              </h1>

              <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                Welcome to <strong>{businessName}</strong>. We deliver industry-leading quality, verified client satisfaction, and responsive service directly in {city}.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/25 cursor-pointer">
                  Request Free Estimate
                </button>
                <button className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 text-xs font-semibold cursor-pointer">
                  Call {phone}
                </button>
              </div>
            </section>

            {/* Mock Feature Highlights */}
            <section className="px-6 py-8 border-t border-slate-850 bg-slate-900/30">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <ShieldCheck className="w-5 h-5 text-cyan-400" />
                  <h3 className="font-bold text-white text-xs">Licensed & Certified</h3>
                  <p className="text-[11px] text-slate-400">Strict adherence to safety, precision, and standards.</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <h3 className="font-bold text-white text-xs">5-Star Local Reputation</h3>
                  <p className="text-[11px] text-slate-400">Over 50+ verified Google reviews across {city}.</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <Clock className="w-5 h-5 text-emerald-400" />
                  <h3 className="font-bold text-white text-xs">Rapid Response</h3>
                  <p className="text-[11px] text-slate-400">Quick turnaround, transparent pricing, and zero hassle.</p>
                </div>
              </div>
            </section>

            {/* Mock Booking / Lead Capture Form */}
            <section className="px-6 py-8 border-t border-slate-850 space-y-4">
              <div className="text-center space-y-1">
                <h3 className="font-bold text-white text-base">Schedule an Appointment</h3>
                <p className="text-xs text-slate-400">Get a direct quote or consultation from {businessName} today.</p>
              </div>

              {formSubmitted ? (
                <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs text-center space-y-1">
                  <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-400" />
                  <p className="font-bold">Demonstration Booking Received!</p>
                  <p className="text-[11px] text-emerald-400/80">In a live deployment, this inquiry immediately alerts your staff via SMS & WhatsApp.</p>
                </div>
              ) : (
                <form onSubmit={handleDemoSubmit} className="max-w-md mx-auto space-y-3 bg-slate-900 p-4 rounded-xl border border-slate-850">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. (555) 000-1234"
                      value={inquiryPhone}
                      onChange={(e) => setInquiryPhone(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition shadow-md shadow-cyan-600/20 cursor-pointer"
                  >
                    Submit Booking Request
                  </button>
                </form>
              )}
            </section>

            {/* Mock Footer */}
            <footer className="mt-auto px-6 py-6 border-t border-slate-850 bg-slate-900/40 text-center text-[11px] text-slate-500 space-y-1">
              <p>© {new Date().getFullYear()} {businessName}. All rights reserved.</p>
              <p>Designed & Powered by HAR Web Solutions.</p>
            </footer>

          </div>
        </div>
      </main>

      {/* Floating Bottom Offer Banner */}
      <aside className="sticky bottom-0 z-40 bg-gradient-to-r from-slate-900 via-emerald-950/80 to-slate-900 border-t border-emerald-500/30 p-4 backdrop-blur-md shadow-2xl">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-white text-xs sm:text-sm">
                Ready to deploy this official website for {businessName}?
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              HAR Web Solutions builds high-converting platforms starting from <strong>$80</strong> (all plans exclude hosting so you keep 100% server ownership).
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold transition"
            >
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>Book Strategy Call</span>
            </a>
            <a
              href={waClaimLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-600/25"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Claim Platform on WhatsApp</span>
            </a>
          </div>
        </div>
      </aside>

    </div>
  );
}
