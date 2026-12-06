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

export default function ServicesPage({ onNavigate, onSelectPackage }) {
  const [activeFaq, setActiveFaq] = useState(null);

  const faqs = [
    {
      q: "What is the difference between Hostinger Hosting ($80+) and Third-Party Cloud ($140+)?",
      a: "Hostinger packages ($80 - $380) utilize LiteSpeed Web Server technology, shared/cloud managed architecture, and bundled cPanel tools, which is ideal for local service contractors, businesses, and stores seeking cost-efficiency and fast delivery. Third-Party Cloud packages ($140 - $550) are engineered using headless Jamstack (Next.js/React), AWS/Vercel serverless edge nodes, Docker microservices, and dedicated cloud instances for scalable web apps requiring custom API integrations."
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
      a: "Starter Hostinger websites deploy in 4 business days. Cloud pro platforms deploy in 5 to 7 days. AI chatbots and research agents typically deploy within 4 to 6 business days, including full knowledge base calibration and end-to-end testing."
    },
    {
      q: "Can I upgrade my hosting or add AI agents later?",
      a: "Absolutely. All systems designed by Hafiz Ahmad Raza are modular. You can launch with an $80 Hostinger website today and add an AI lead qualification chatbot or autonomous voice calling agent anytime without rebuilding your core site."
    }
  ];

  return (
    <div className="space-y-16 pb-20">

      {/* 1. Page Header & Breadcrumbs */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="absolute inset-0 -z-20 overflow-hidden pointer-events-none">
          <img
            src="/hero-bg.jpg"
            alt="Services Ambient Background"
            className="w-full h-full object-cover object-center opacity-25 mix-blend-screen scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/src/assets/hero-bg.jpg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/90 to-slate-950" />
        </div>
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/30 via-slate-950 to-slate-950" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <button onClick={() => onNavigate('home')} className="hover:text-blue-300 transition-colors">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-blue-400 font-semibold">Services & Pricing</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
              <Layers className="w-3.5 h-3.5" />
              <span>Full Service Catalog & Transparent Rates</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
              Enterprise Solutions with <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">
                Transparent Tiered Pricing
              </span>
            </h1>
            <p className="text-sm text-slate-300 mt-4 leading-relaxed">
              Explore high-converting web platforms on Hostinger and Third-Party Cloud, autonomous AI agents, omnichannel AI chatbots, and sub-600ms AI calling agents.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Interactive Services & Pricing Grid (With Hosting Switch & Bundle Configurator) */}
      <ServicesPricingSection
        onSelectPackage={onSelectPackage}
        onBookMeeting={() => onNavigate('book')}
      />

      {/* 3. Hostinger vs Third-Party Cloud Comparison Matrix */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold">Architecture Breakdown</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
              Hostinger vs Third-Party Cloud: Which is Right for You?
            </h2>
            <p className="text-xs text-slate-400 mt-2">
              Compare infrastructure specs to choose the optimal hosting stack for your budget and growth targets.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-300">
                  <th className="py-3 px-4 font-bold uppercase text-[11px]">Feature / Specification</th>
                  <th className="py-3 px-4 font-bold text-orange-400 uppercase text-[11px]">Hostinger Plans (From $80)</th>
                  <th className="py-3 px-4 font-bold text-blue-400 uppercase text-[11px]">Third-Party Cloud (From $140)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">Starting Price</td>
                  <td className="py-3 px-4 text-orange-400 font-bold">$80 USD (4 Tiers)</td>
                  <td className="py-3 px-4 text-blue-400 font-bold">$140 USD (4 Tiers)</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">Target Audience</td>
                  <td className="py-3 px-4">Local businesses, contractors, dental/law practices, eCommerce stores</td>
                  <td className="py-3 px-4">SaaS startups, venture-backed apps, custom APIs, high-traffic portals</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">Server Technology</td>
                  <td className="py-3 px-4">LiteSpeed Web Server, Object Cache Pro, NVMe SSDs</td>
                  <td className="py-3 px-4">AWS EC2 / Vercel Edge / DigitalOcean VPS, Headless Next.js</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">CDN & Global Speed</td>
                  <td className="py-3 px-4">Hostinger Global CDN, sub-1.2s page loads</td>
                  <td className="py-3 px-4">Global Cloudflare Enterprise / CloudFront, sub-400ms edge cache</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">Maintenance & Control</td>
                  <td className="py-3 px-4">Managed cPanel / hPanel with automated zero-maintenance backups</td>
                  <td className="py-3 px-4">Docker containers, CI/CD automated deployment, custom environment vars</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-semibold text-white">Typical Delivery</td>
                  <td className="py-3 px-4 text-orange-400 font-bold">4 - 7 Business Days</td>
                  <td className="py-3 px-4 text-blue-400 font-bold">5 - 10 Business Days</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 4. Frequently Asked Questions */}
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

