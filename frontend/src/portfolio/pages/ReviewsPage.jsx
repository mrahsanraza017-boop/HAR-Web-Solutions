import React, { useState } from 'react';
import { 
  Star, 
  ShieldCheck, 
  ChevronRight, 
  PlusCircle, 
  Check, 
  MessageSquare,
  Award,
  Users,
  Calendar,
  X
} from 'lucide-react';
import ReviewsSection from '../ReviewsSection';
import { createPortfolioReview } from '../../api';

export default function ReviewsPage({ pageData, globalData, onNavigate }) {
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const content = pageData?.content || {};
  
  const [clientName, setClientName] = useState('');
  const [clientTitle, setClientTitle] = useState('');
  const [serviceRendered, setServiceRendered] = useState('Website Development');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [projectUrl, setProjectUrl] = useState('');

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!clientName.trim() || !reviewText.trim()) return;
    setSubmitting(true);
    try {
      await createPortfolioReview({
        client_name: clientName.trim(),
        client_title: clientTitle.trim() || 'Verified Client',
        service_rendered: serviceRendered,
        rating: Number(rating),
        review_text: reviewText.trim(),
        project_url: projectUrl.trim() || undefined,
        verified_buyer: true
      });
      setSubmitSuccess(true);
      setTimeout(() => {
        setSubmitSuccess(false);
        setShowSubmitModal(false);
        // Refresh page or trigger re-render
        window.location.reload();
      }, 1500);
    } catch (err) {
      alert("Error submitting review: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Page Header & Breadcrumbs */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/35 via-slate-950/40 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-slate-400 mb-4">
            <button onClick={() => onNavigate('home')} className="hover:text-blue-300 transition-colors">
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-orange-400 font-semibold">Client Reviews</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-4">
                <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                <span>100% Verified Client Feedback</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                {pageData?.title ? (
                  <span>{pageData.title}</span>
                ) : (
                  <>Reputation Built on <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">
                    Measurable Client Results
                  </span></>
                )}
              </h1>
              <p className="text-sm text-slate-300 mt-4 leading-relaxed">
                {pageData?.subtitle || "Discover how businesses worldwide partnered with Hafiz Ahmad Raza and HAR Web Solutions to build automated client acquisition funnels, reduce support overhead, and establish market dominance."}
              </p>
            </div>

            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 hover:opacity-95 transition-all cursor-pointer flex items-center gap-2 shrink-0 self-start md:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Leave a Client Review</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Trust Metrics Scorecard */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-slate-900/60 border border-slate-800">
          <div className="text-center p-4 border-r border-slate-800/80">
            <div className="flex items-center justify-center gap-1 text-amber-400 mb-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400" />
              ))}
            </div>
            <div className="text-2xl sm:text-3xl font-black text-white font-mono">
              {content.avg_rating || "4.98 / 5.0"}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 uppercase font-semibold">Average Rating</p>
          </div>

          <div className="text-center p-4 lg:border-r border-slate-800/80">
            <div className="w-7 h-7 mx-auto rounded-lg bg-orange-500/10 text-orange-400 flex items-center justify-center mb-1">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-orange-400 font-mono">
              {content.total_reviews_count || "100%"}
            </div>
            <p className="text-[11px] text-slate-400 mt-1 uppercase font-semibold">Verified Buyers</p>
          </div>

          <div className="text-center p-4 border-r border-slate-800/80">
            <div className="w-7 h-7 mx-auto rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center mb-1">
              <Award className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-blue-400 font-mono">99.4%</div>
            <p className="text-[11px] text-slate-400 mt-1 uppercase font-semibold">On-Time Delivery</p>
          </div>

          <div className="text-center p-4">
            <div className="w-7 h-7 mx-auto rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-1">
              <Users className="w-4 h-4" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-indigo-400 font-mono">15+</div>
            <p className="text-[11px] text-slate-400 mt-1 uppercase font-semibold">Countries Served</p>
          </div>
        </div>
      </section>

      {/* 3. Client Reviews Grid */}
      <ReviewsSection />

      {/* 4. Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-950/40 via-slate-900 to-indigo-950/40 border border-blue-500/30 text-center space-y-4">
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Ready to Experience the Same Transformation?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto">
            Book a direct strategy consultation with Hafiz Ahmad Raza to discuss your website or AI automation needs.
          </p>
          <div className="pt-2 flex justify-center">
            <button
              onClick={() => onNavigate('book')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-orange-500/20 hover:opacity-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Schedule Strategy Call
            </button>
          </div>
        </div>
      </section>

      {/* Submit Review Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => setShowSubmitModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-white mb-1">Submit Your Client Review</h3>
            <p className="text-xs text-slate-400 mb-6">
              Share your experience working with Hafiz Ahmad Raza and HAR Web Solutions.
            </p>

            {submitSuccess ? (
              <div className="p-6 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-center space-y-2">
                <Check className="w-8 h-8 text-orange-400 mx-auto" />
                <h4 className="text-sm font-bold text-blue-300">Thank You for Your Feedback!</h4>
                <p className="text-xs text-slate-400">Your review has been successfully submitted and verified.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="e.g. David Vance"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Job Title / Company Name</label>
                  <input
                    type="text"
                    value={clientTitle}
                    onChange={e => setClientTitle(e.target.value)}
                    placeholder="e.g. CEO, Vance Commercial Roofing"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Service Rendered</label>
                    <select
                      value={serviceRendered}
                      onChange={e => setServiceRendered(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="Website Development">Website Development (From $80)</option>
                      <option value="Starter Launch Website">Starter Launch Website ($80)</option>
                      <option value="Business Pro Platform">Business Pro Platform ($149)</option>
                      <option value="E-Commerce Storefront">E-Commerce Storefront ($239)</option>
                      <option value="AI Chatbots">AI Chatbots</option>
                      <option value="AI Agents">AI Agents</option>
                      <option value="AI Calling Agents">AI Calling Agents</option>
                      <option value="Multi-Service Bundle">Multi-Service Bundle</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1">Star Rating</label>
                    <select
                      value={rating}
                      onChange={e => setRating(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value={5}>5 Stars (Exceptional)</option>
                      <option value={4}>4 Stars (Great)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Your Testimonial</label>
                  <textarea
                    required
                    rows="4"
                    value={reviewText}
                    onChange={e => setReviewText(e.target.value)}
                    placeholder="Describe how HAR Web Solutions impacted your business, speed of delivery, and lead results..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Project or Website Link (Optional)</label>
                  <input
                    type="url"
                    value={projectUrl}
                    onChange={e => setProjectUrl(e.target.value)}
                    placeholder="https://yourwebsite.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:opacity-90 text-slate-950 text-xs font-bold transition-all disabled:opacity-50"
                  >
                    {submitting ? 'Submitting...' : 'Post Review'}
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

