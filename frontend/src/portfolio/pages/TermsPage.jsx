import React from 'react';
import { ChevronRight, ShieldCheck, FileText, Lock } from 'lucide-react';

export default function TermsPage({ onNavigate }) {
  return (
    <div className="space-y-12 pb-20">
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <a
              href="/"
              onClick={(e) => { e.preventDefault(); onNavigate('home'); }}
              className="hover:text-blue-300 transition-colors"
            >
              Home
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-orange-400 font-semibold">Terms of Service</span>
          </nav>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
            <span>Legal &amp; Compliance</span>
          </div>
          <h1 className="text-4xl font-black text-white tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-slate-400 mt-2">
            HAR Web Solutions &bull; Founded by Hafiz Ahmad Raza &bull; Last updated March 2026
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-xs sm:text-sm text-slate-300 leading-relaxed">
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-400" />
            1. Services &amp; Ownership
          </h2>
          <p>
            HAR Web Solutions provides custom website development (starting from $80, excluding third-party hosting and domain registration fees), AI chatbots, autonomous AI agents, and AI calling voice agents. Upon final delivery and settlement, clients receive full source code and hosting ownership.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-orange-400" />
            2. Client Responsibilities &amp; Data
          </h2>
          <p>
            Clients are responsible for providing accurate project requirements and for the legality of materials they supply. Information submitted through this website is handled according to our{' '}
            <button onClick={() => onNavigate('privacy')} className="text-blue-400 hover:underline cursor-pointer">Privacy Policy</button>.
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <h2 className="text-base font-bold text-white">3. Contact</h2>
          <p>
            For legal, billing, or privacy inquiries, contact Hafiz Ahmad Raza at{' '}
            <a href="mailto:support@harwebsolutions.site" className="text-blue-400 hover:underline">
              support@harwebsolutions.site
            </a>{' '}
            or via WhatsApp at{' '}
            <a href="https://wa.me/923158699548" className="text-orange-400 hover:underline">
              +923158699548
            </a>.
          </p>
        </div>
      </section>
    </div>
  );
}
