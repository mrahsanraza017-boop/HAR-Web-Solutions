import React from 'react';
import { 
  Calendar, 
  ChevronRight, 
  Video, 
  Clock, 
  ShieldCheck, 
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import MeetingBookingSection from '../MeetingBookingSection';

export default function BookingPage({ onNavigate, prefilledService }) {
  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Interactive Meeting Booking Section */}
      <MeetingBookingSection
        prefilledService={prefilledService || ''}
      />

      {/* 3. What to Expect on Call */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-6">
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-orange-400" />
            What We Will Accomplish in Our 15-Minute Session:
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <div className="font-mono text-blue-400 font-bold text-xs uppercase">Step 01</div>
              <h4 className="text-sm font-bold text-white">Current Infrastructure Audit</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                We review your existing online presence, Google Maps listing, or manual processes to uncover missed revenue opportunities.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <div className="font-mono text-indigo-400 font-bold text-xs uppercase">Step 02</div>
              <h4 className="text-sm font-bold text-white">Recommended Architecture & Plan</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                We identify whether an $80 starter website, custom business platform, or an AI sales agent best fits your ROI goals.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
              <div className="font-mono text-orange-400 font-bold text-xs uppercase">Step 03</div>
              <h4 className="text-sm font-bold text-white">Exact Timeline & Milestone Map</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                You receive a clear scope of work, rapid turnaround timeline (4 to 7 days), and transparent package breakdown with zero surprises.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

