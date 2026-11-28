import React, { useState, useEffect } from 'react';
import { Star, ShieldCheck, Quote, Sparkles, CheckCircle2, ExternalLink } from 'lucide-react';
import { fetchPortfolioReviews } from '../api';

export default function ReviewsSection() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortfolioReviews()
      .then(data => setReviews(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="reviews-section" className="py-20 relative bg-slate-950/80 border-t border-slate-800/80">
      
      {/* Background glow */}
      <div className="absolute top-1/3 left-10 w-96 h-96 bg-blue-600/10 rounded-full blur-[130px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
            Verified Client Outcomes
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Client Endorsements & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Success Stories</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Real feedback from commercial contractors, aesthetic clinics, and enterprise teams who upgraded their revenue infrastructure with HAR Web Solutions.
          </p>
        </div>

        {/* Reviews Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 flex flex-col justify-between space-y-4 shadow-xl"
            >
              <div className="space-y-3">
                {/* Rating & Verified Badge */}
                <div className="flex items-center justify-between">
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  {rev.verified_buyer && (
                    <span className="flex items-center gap-1 text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                      <CheckCircle2 className="w-3 h-3 text-orange-400" /> Verified
                    </span>
                  )}
                </div>

                {/* Service Rendered Pill */}
                <div className="text-[10.5px] font-mono text-blue-300 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                  {rev.service_rendered}
                </div>

                {/* Review Text */}
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{rev.review_text}"
                </p>
              </div>

              {/* Author Footer */}
              <div className="pt-4 border-t border-slate-800/80 flex items-center gap-3">
                <img
                  src={rev.client_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                  alt={rev.client_name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h4 className="text-xs font-bold text-white">{rev.client_name}</h4>
                  <p className="text-[10px] text-slate-400 leading-tight">{rev.client_title}</p>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

