import React from 'react';
import { ChevronRight, Shield, Database, Cookie, Mail, UserCheck } from 'lucide-react';

export default function PrivacyPolicyPage({ onNavigate }) {
  return (
    <div className="space-y-12 pb-20">
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }} className="hover:text-blue-300 transition-colors">Home</a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-orange-400 font-semibold">Privacy Policy</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <Shield className="w-3.5 h-3.5 text-orange-400" />
            <span>Privacy &amp; Data</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-slate-400 mt-2">
            HAR Web Solutions &bull; Founded by Hafiz Ahmad Raza &bull; Last updated March 2026
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2"><Database className="w-4 h-4 text-blue-400" />Information We Collect</h2>
          <p>We only collect information you choose to provide through this website, including:</p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>Contact form details: name, email address, phone/WhatsApp number, company name, and project message.</li>
            <li>Strategy call booking details: name, email address, phone number, service interest, preferred meeting date/time, and notes.</li>
            <li>Client portal account details you submit for access and project communication.</li>
            <li>Chat messages you send to the website support assistant, including any business details you include in the conversation.</li>
          </ul>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2"><UserCheck className="w-4 h-4 text-orange-400" />How We Use Information</h2>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>To respond to inquiries, provide quotes, and discuss project requirements.</li>
            <li>To schedule and manage consultation calls you request.</li>
            <li>To provide customer portal access and service-related communication.</li>
            <li>To improve website support responses and service quality.</li>
          </ul>
          <p>We do not sell your personal information.</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2"><Cookie className="w-4 h-4 text-blue-400" />Local Storage &amp; Cookies</h2>
          <p>This website uses browser local storage for basic functionality, such as remembering theme preference and keeping a signed-in client portal session on your device. You can clear this data from your browser settings at any time.</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2"><Shield className="w-4 h-4 text-orange-400" />Data Sharing</h2>
          <p>We share information only when needed to operate requested services (for example, communication platforms you choose to use such as WhatsApp, email, or Google Meet). We do not sell or rent personal data to third parties for marketing.</p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2"><Mail className="w-4 h-4 text-blue-400" />Your Choices &amp; Contact</h2>
          <p>You may request access, correction, or deletion of personal information you submitted by contacting:</p>
          <p>
            <a href="mailto:support@harwebsolutions.site" className="text-blue-400 hover:underline">support@harwebsolutions.site</a>
            {' '}or WhatsApp{' '}
            <a href="https://wa.me/923158699548" className="text-orange-400 hover:underline" target="_blank" rel="noopener noreferrer">+92 315 8699548</a>.
          </p>
        </div>
      </section>
    </div>
  );
}
