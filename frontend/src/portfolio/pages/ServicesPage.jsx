import React, { useState } from 'react';
import { 
  Sparkles, 
  Globe, 
  Bot, 
  Zap, 
  PhoneCall, 
  Layers, 
  CheckCircle2, 
  HelpCircle, 
  ChevronRight, 
  Calendar,
  Server,
  Cpu,
  ArrowRight
} from 'lucide-react';
import ServicesPricingSection from '../ServicesPricingSection';

export default function ServicesPage({ pageData, globalData, onNavigate, onSelectPackage }) {
  const [activeFaq, setActiveFaq] = useState(null);

  const faqs = [
    {
      q: "Do your website development packages include hosting?",
      a: "No, all website development plans (starting from $80) exclude hosting fees. This ensures you maintain 100% control and ownership of your hosting account and domain with zero recurring vendor markup. You can use any host or cloud provider of your choice (Namecheap, Cloudflare, AWS, Vercel, VPS, etc.), and our team will configure DNS, SSL, and deployment onto your server completely free of charge."
    },
    {
      q: "How does the Multi-Service Bundle Discount work?",
      a: "When you bundle services together, discounts are applied automatically: 10% OFF for any 2 services, 15% OFF for any 3 services, and 25% OFF for the complete 4-service suite (Website + AI Chatbot + AI Agent + Voice Calling Agent). You can use our live bundle configurator on this page to view your exact savings in real time."
    },
    {
      q: "Can the AI Chatbot connect to both my Website and WhatsApp?",
      a: "Yes! Our Omnichannel AI Chatbot tier ($360) connects your website customer live support and your WhatsApp Business line to the same unified AI cognitive brain. If a customer chats on WhatsApp and later visits your website via your link, the website bot remembers their conversation history, location, and previous inquiries."
    },
    {
      q: "How quickly are websites and AI agents deployed?",
      a: "Starter websites deploy in 4 business days. Business and E-Commerce platforms deploy in 5 to 7 days. AI chatbots and research agents typically deploy within 4 to 6 business days, including full knowledge base calibration and end-to-end testing."
    },
    {
      q: "Can I expand my website or add AI agents later?",
      a: "Absolutely. All systems designed by Hafiz Ahmad Raza are modular. You can launch with an $80 starter website today and add an AI lead qualification chatbot, autonomous research agent, or voice calling receptionist anytime without rebuilding your core site."
    }
  ];

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Interactive Services & Pricing Grid (With Bundle Configurator) */}
      <ServicesPricingSection
        pricingData={pageData}
        globalData={globalData}
        onSelectPackage={onSelectPackage}
        onBookMeeting={() => onNavigate('book')}
      />

      {/* 2. Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <span className="text-[10px] font-mono uppercase tracking-wider text-orange-400 font-bold">Have Questions?</span>
          <h2 className="text-3xl font-black text-white tracking-tight mt-1">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-400 mt-2">
            Clear answers on pricing, hosting, bundle discounts, and deployment timelines.
          </p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div 
              key={idx}
              className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden transition-colors"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-white hover:text-blue-300 cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${activeFaq === idx ? 'rotate-90 text-orange-400' : ''}`} />
              </button>
              {activeFaq === idx && (
                <div className="p-4 sm:p-5 pt-0 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5. Direct Call to Action */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-950/40 via-slate-900 to-orange-950/30 border border-blue-500/30 text-center space-y-4">
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Need a Custom Architecture or Unsure Which Plan to Select?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            Book a 15-minute Google Meet consultation directly with founder Hafiz Ahmad Raza. We will evaluate your business requirements and recommend the most profitable setup.
          </p>
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onNavigate('book')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/25 hover:opacity-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Book Free Strategy Session
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}

