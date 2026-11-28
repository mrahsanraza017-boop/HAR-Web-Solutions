import React, { useState, useEffect } from 'react';
import { 
  Star, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  CheckCircle2, 
  X, 
  Save 
} from 'lucide-react';
import { 
  fetchPortfolioReviews, 
  createPortfolioReview, 
  deletePortfolioReview 
} from '../api';

export default function ReviewsManager() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Form State
  const [clientName, setClientName] = useState('');
  const [clientTitle, setClientTitle] = useState('');
  const [serviceRendered, setServiceRendered] = useState('Website Development (Business Pro) + AI Chatbot');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [clientAvatar, setClientAvatar] = useState('https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80');
  const [verifiedBuyer, setVerifiedBuyer] = useState(true);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const data = await fetchPortfolioReviews();
      setReviews(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await createPortfolioReview({
        client_name: clientName.trim(),
        client_title: clientTitle.trim(),
        service_rendered: serviceRendered,
        rating: Number(rating),
        review_text: reviewText.trim(),
        client_avatar: clientAvatar,
        verified_buyer: verifiedBuyer
      });
      alert("Review published successfully!");
      setIsAddingNew(false);
      setClientName('');
      setClientTitle('');
      setReviewText('');
      loadReviews();
    } catch (err) {
      alert("Failed to save review: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this client review?")) return;
    try {
      await deletePortfolioReview(id);
      loadReviews();
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Star className="w-6 h-6 fill-amber-400" />
            </span>
            Client Testimonials & Reviews Manager
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage verified client reviews displayed on your HAR Web Solutions portfolio wall.
          </p>
        </div>

        <button
          onClick={() => setIsAddingNew(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-400 text-slate-950 text-xs font-bold shadow-md shadow-amber-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Review</span>
        </button>
      </div>

      {/* Add Review Modal */}
      {isAddingNew && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-amber-500/30 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              Add Verified Client Testimonial
            </h3>
            <button
              onClick={() => setIsAddingNew(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Client Full Name *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Marcus Vance"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Title & Company</label>
                <input
                  type="text"
                  required
                  value={clientTitle}
                  onChange={(e) => setClientTitle(e.target.value)}
                  placeholder="e.g. Managing Director, Vance Roofing"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Service Delivered</label>
                <input
                  type="text"
                  value={serviceRendered}
                  onChange={(e) => setServiceRendered(e.target.value)}
                  placeholder="e.g. Website Development (Business Pro) + AI Chatbot"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Rating (1 to 5 Stars)</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value={5}>5 Stars (Exceptional)</option>
                  <option value={4}>4 Stars (Very Good)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-slate-300 font-semibold block mb-1">Avatar Image URL</label>
                <input
                  type="url"
                  value={clientAvatar}
                  onChange={(e) => setClientAvatar(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Testimonial Quote *</label>
              <textarea
                rows="3"
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Write the client's detailed review..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white resize-none"
              />
            </div>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedBuyer}
                  onChange={(e) => setVerifiedBuyer(e.target.checked)}
                  className="accent-emerald-500 rounded"
                />
                <span>Display "Verified Buyer" Badge</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-400 text-slate-950 font-bold"
              >
                Publish Review
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reviews Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews.map((rev) => (
          <div key={rev.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex text-amber-400">
                  {[...Array(rev.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
                {rev.verified_buyer && (
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    Verified Buyer
                  </span>
                )}
              </div>

              <div className="text-[10px] font-mono text-cyan-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                {rev.service_rendered}
              </div>

              <p className="text-xs text-slate-300 italic line-clamp-4">
                "{rev.review_text}"
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src={rev.client_avatar}
                  alt={rev.client_name}
                  className="w-7 h-7 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h4 className="text-xs font-bold text-white">{rev.client_name}</h4>
                  <p className="text-[10px] text-slate-400">{rev.client_title}</p>
                </div>
              </div>
              <button
                onClick={() => handleDelete(rev.id)}
                className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                title="Delete review"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

