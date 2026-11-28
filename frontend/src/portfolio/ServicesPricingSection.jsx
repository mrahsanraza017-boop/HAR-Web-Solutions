import React, { useState, useEffect } from 'react';
import { 
  Globe2, 
  Bot, 
  Sparkles, 
  PhoneCall, 
  Check, 
  Zap, 
  Clock, 
  ArrowRight, 
  ShieldCheck, 
  Server, 
  Layers, 
  Percent, 
  Flame,
  CheckCircle2
} from 'lucide-react';
import { fetchPortfolioServices, calculateBundlePricing } from '../api';

export default function ServicesPricingSection({ pricingData, globalData, onSelectPackage, onBookMeeting }) {
  const [services, setServices] = useState([]);
  const [activeCategory, setActiveCategory] = useState('web_development');
  const [loading, setLoading] = useState(true);
  const pricingContent = pricingData?.content || {};

  // Bundle Builder State
  const [selectedBundleServices, setSelectedBundleServices] = useState([
    'web_development',
    'ai_chatbots'
  ]);
  const [bundleResult, setBundleResult] = useState(null);
  const [bundleCalculating, setBundleCalculating] = useState(false);

  useEffect(() => {
    fetchPortfolioServices()
      .then(data => {
        setServices(Array.isArray(data) ? data : []);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Recalculate bundle whenever selections change
  useEffect(() => {
    if (selectedBundleServices.length === 0) {
      setBundleResult(null);
      return;
    }
    setBundleCalculating(true);
    calculateBundlePricing({
      service_ids: selectedBundleServices
    })
      .then(res => {
        if (res && Array.isArray(res.selected_services)) {
          setBundleResult(res);
        } else {
          setBundleResult(null);
        }
      })
      .catch(console.error)
      .finally(() => setBundleCalculating(false));
  }, [selectedBundleServices]);

  const toggleBundleService = (sId) => {
    if (selectedBundleServices.includes(sId)) {
      if (selectedBundleServices.length === 1) return; // Keep at least one
      setSelectedBundleServices(selectedBundleServices.filter(s => s !== sId));
    } else {
      setSelectedBundleServices([...selectedBundleServices, sId]);
    }
  };

  const filteredPackages = services.filter(pkg => pkg.service_id === activeCategory);

  return (
    <section id="services-pricing" className="py-20 relative bg-slate-950/60 border-t border-slate-800/80">
      
      {/* Background radial glow */}
      <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none -z-10" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Transparent Engineering Pricing
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            {pricingData?.title ? (
              <span>{pricingData.title}</span>
            ) : (
              <>Enterprise Services & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Tailored Packages</span></>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {pricingContent.services_intro || pricingData?.subtitle || (
              <>High-converting websites starting from <strong>$80</strong> (all plans exclude hosting fees), autonomous research swarms, sub-350ms AI chatbots, and voice AI calling receptionists.</>
            )}
          </p>
        </div>

        {/* Primary Service Tabs - Single Line, Increased Size, No Price Badges */}
        <div className="w-full max-w-5xl mx-auto p-2 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {[
              { id: 'web_development', label: 'Website Development', icon: Globe2 },
              { id: 'ai_chatbots', label: 'AI Chatbots', icon: Sparkles },
              { id: 'ai_agents', label: 'Autonomous AI Agents', icon: Bot },
              { id: 'ai_calling_agents', label: 'AI Calling Voice Agents', icon: PhoneCall }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`flex items-center justify-center gap-2.5 px-4 sm:px-6 py-3.5 sm:py-4 rounded-xl text-sm sm:text-base font-bold transition-all cursor-pointer whitespace-nowrap text-center ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white shadow-xl shadow-blue-500/30 scale-[1.02] border border-blue-400/40'
                      : 'text-slate-300 hover:text-white bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/80'
                  }`}
                >
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-orange-400'}`} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Transparent Pricing Notice Pill */}
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span><strong>Transparent Pricing:</strong> {pricingContent.pricing_notice || "All website development plans exclude hosting. You maintain 100% ownership of your hosting & domain — we configure & deploy for free."}</span>
          </div>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between ${
                pkg.is_popular
                  ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-blue-500/60 shadow-2xl shadow-blue-500/15 transform lg:-translate-y-2'
                  : 'bg-slate-900/80 border border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Badge */}
              {pkg.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className={`px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border shadow-sm ${
                    pkg.is_popular
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-orange-300'
                      : 'bg-slate-800 text-slate-300 border-slate-700'
                  }`}>
                    {pkg.badge}
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {/* Plan Header */}
                <div>
                  <h3 className="text-base font-black text-white">{pkg.plan_name}</h3>
                  <p className="text-[11px] text-slate-400 mt-1 min-h-[32px] leading-relaxed">
                    {pkg.tagline}
                  </p>
                </div>

                {/* Price Display */}
                <div className="pt-2 border-t border-slate-800/80">
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-black text-white">
                      ${pkg.price}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold uppercase">
                      /{pkg.billing_type === 'one_time' ? 'project' : pkg.billing_type}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-[11px] text-blue-400 font-mono">
                    <Clock className="w-3 h-3" />
                    <span>Estimated Delivery: {pkg.delivery_days} Business Days</span>
                  </div>
                </div>

                {/* Features List */}
                <ul className="space-y-2.5 pt-3 border-t border-slate-800/80 text-xs text-slate-300">
                  {(Array.isArray(pkg.features) ? pkg.features : []).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                      <span className="leading-tight">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div className="pt-6">
                <button
                  onClick={() => onSelectPackage && onSelectPackage(pkg)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs tracking-wide transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                    pkg.is_popular
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white font-black shadow-lg shadow-blue-500/25 hover:opacity-95'
                      : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
                  }`}
                >
                  <span>Select Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* COMBINATION BUNDLE BUILDER WITH 10%, 15%, 25% DISCOUNTS */}
        {/* ------------------------------------------------------------------ */}
        <div id="bundle-builder" className="p-8 sm:p-10 rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-blue-500/30 shadow-2xl relative overflow-hidden space-y-8">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-300 text-xs font-mono font-bold">
                <Flame className="w-3.5 h-3.5" />
                Automatic Multi-Service Discounts
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2">
                Configure Your Multi-Service Bundle & Save
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                Combine services to unlock instant tier discounts: 
                <strong className="text-blue-400"> 2 Services = 10% OFF</strong>, 
                <strong className="text-indigo-400"> 3 Services = 15% OFF</strong>, 
                <strong className="text-orange-400"> 4 Services = 25% OFF</strong>!
              </p>
            </div>
          </div>

          {/* Service Selector Chips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { id: 'web_development', name: 'Website Development', desc: 'From $80 (Excl. Hosting)', icon: Globe2 },
              { id: 'ai_chatbots', name: 'AI Chatbots', desc: 'Real-Time AI Sales Closer', icon: Sparkles },
              { id: 'ai_agents', name: 'Autonomous AI Agents', desc: 'Lead Generation & Automation', icon: Bot },
              { id: 'ai_calling_agents', label: 'AI Calling Voice Agents', name: 'AI Calling Voice Agents', desc: '24/7 Phone Receptionist', icon: PhoneCall }
            ].map(svc => {
              const Icon = svc.icon;
              const isSelected = selectedBundleServices.includes(svc.id);
              return (
                <div
                  key={svc.id}
                  onClick={() => toggleBundleService(svc.id)}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-950/30 border-blue-500 shadow-md shadow-blue-500/20'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${isSelected ? 'bg-blue-500/20 text-blue-300' : 'bg-slate-900 text-slate-400'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{svc.name}</h4>
                      <p className="text-[10px] text-slate-400">{svc.desc}</p>
                    </div>
                  </div>
                  <div className={`w-5 h-5 rounded-lg flex items-center justify-center border ${
                    isSelected ? 'bg-blue-600 border-blue-500 text-white' : 'border-slate-700'
                  }`}>
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bundle Summary & Calculation Box */}
          {bundleResult && (
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase bg-orange-500/15 text-orange-400 border border-orange-500/30 flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5" />
                    {bundleResult.discount_percentage}% Bundle Discount Applied!
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    ({bundleResult.service_count} Services Selected)
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Included: {(bundleResult.selected_services || []).map(s => s.service_name).join(' + ')}
                </p>
              </div>

              {/* Price & Savings */}
              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="text-[11px] text-slate-500 line-through block">
                    Regular: ${bundleResult.total_original_price}
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-black text-orange-400">
                      ${bundleResult.total_discounted_price}
                    </span>
                    <span className="text-xs font-bold text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                      You Save ${bundleResult.savings_amount}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onBookMeeting && onBookMeeting(`Bundle Order: ${bundleResult.service_count} Services ($${bundleResult.total_discounted_price})`)}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-orange-500/25 transition-all cursor-pointer transform hover:scale-[1.02]"
                >
                  Order This Bundle ➔
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </section>
  );
}

