import React, { useState, useEffect } from 'react';
import { 
  Globe2, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  Server, 
  Layers, 
  Sparkles, 
  Bot, 
  PhoneCall, 
  Save, 
  X 
} from 'lucide-react';
import { 
  fetchPortfolioServices, 
  createPortfolioService, 
  updatePortfolioService, 
  deletePortfolioService 
} from '../api';

export default function PortfolioCMS() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPkg, setEditingPkg] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Form State
  const [serviceId, setServiceId] = useState('web_development');
  const [serviceName, setServiceName] = useState('Website Development');
  const [hostingCategory, setHostingCategory] = useState(null);
  const [planName, setPlanName] = useState('');
  const [tagline, setTagline] = useState('');
  const [price, setPrice] = useState(80);
  const [billingType, setBillingType] = useState('one_time');
  const [featuresText, setFeaturesText] = useState('');
  const [deliveryDays, setDeliveryDays] = useState(5);
  const [isPopular, setIsPopular] = useState(false);
  const [badge, setBadge] = useState('');

  const loadPackages = async () => {
    setLoading(true);
    try {
      const data = await fetchPortfolioServices();
      setPackages(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const handleOpenEdit = (pkg) => {
    setEditingPkg(pkg);
    setIsAddingNew(false);
    setServiceId(pkg.service_id);
    setServiceName(pkg.service_name);
    setHostingCategory(pkg.hosting_category || null);
    setPlanName(pkg.plan_name);
    setTagline(pkg.tagline || '');
    setPrice(pkg.price);
    setBillingType(pkg.billing_type || 'one_time');
    setFeaturesText(Array.isArray(pkg.features) ? pkg.features.join('\n') : pkg.features);
    setDeliveryDays(pkg.delivery_days || 5);
    setIsPopular(pkg.is_popular || false);
    setBadge(pkg.badge || '');
  };

  const handleOpenAdd = () => {
    setEditingPkg(null);
    setIsAddingNew(true);
    setServiceId('web_development');
    setServiceName('Website Development');
    setHostingCategory(null);
    setPlanName('');
    setTagline('');
    setPrice(80);
    setBillingType('one_time');
    setFeaturesText('Mobile Responsive Design\nFree SSL Certificate\nWhatsApp Click-to-Chat\nFast Caching');
    setDeliveryDays(5);
    setIsPopular(false);
    setBadge('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const featuresList = featuresText.split('\n').map(s => s.trim()).filter(Boolean);
    const payload = {
      service_id: serviceId,
      service_name: serviceName,
      hosting_category: serviceId === 'web_development' ? hostingCategory : null,
      plan_name: planName,
      tagline: tagline,
      price: Number(price),
      billing_type: billingType,
      features: featuresList,
      delivery_days: Number(deliveryDays),
      is_popular: isPopular,
      badge: badge || null,
      is_active: true
    };

    try {
      if (editingPkg) {
        await updatePortfolioService(editingPkg.id, payload);
        alert("Package updated successfully!");
      } else {
        await createPortfolioService(payload);
        alert("New package created successfully!");
      }
      setEditingPkg(null);
      setIsAddingNew(false);
      loadPackages();
    } catch (err) {
      alert("Error saving package: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this package?")) return;
    try {
      await deletePortfolioService(id);
      loadPackages();
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Globe2 className="w-6 h-6" />
            </span>
            Services & Pricing Packages CMS
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage packages for Website Development (starting from $80, all plans exclude hosting), AI Chatbots, AI Agents, and Voice AI.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 text-slate-950 text-xs font-bold shadow-md shadow-cyan-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Package</span>
        </button>
      </div>

      {/* Editor Modal / Drawer */}
      {(isAddingNew || editingPkg) && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-cyan-500/30 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-cyan-400" />
              {editingPkg ? `Edit Package: ${editingPkg.plan_name}` : 'Create New Service Package'}
            </h3>
            <button
              onClick={() => {
                setEditingPkg(null);
                setIsAddingNew(false);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Service Type</label>
                <select
                  value={serviceId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setServiceId(val);
                    const names = {
                      web_development: 'Website Development',
                      ai_chatbots: 'AI Chatbots',
                      ai_agents: 'AI Agents',
                      ai_calling_agents: 'AI Calling Agents'
                    };
                    setServiceName(names[val] || val);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="web_development">Website Development</option>
                  <option value="ai_chatbots">AI Chatbots</option>
                  <option value="ai_agents">AI Agents</option>
                  <option value="ai_calling_agents">AI Calling Agents</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Plan Name *</label>
                <input
                  type="text"
                  required
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="e.g. Starter Launch Website"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Price (USD $) *</label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Delivery Time (Days)</label>
                <input
                  type="number"
                  value={deliveryDays}
                  onChange={(e) => setDeliveryDays(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Badge (Optional)</label>
                <input
                  type="text"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="e.g. Most Popular / Best Value"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Tagline / Short Description</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Ideal for local contractors and growing businesses..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">
                Features Bullet Points (One per line)
              </label>
              <textarea
                rows="4"
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="Mobile Responsive&#10;SSL Certificate&#10;WhatsApp Click to Chat"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-mono resize-none"
              />
            </div>

            <div className="flex items-center gap-4 pt-2">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="accent-cyan-500 rounded"
                />
                <span>Highlight as "Most Popular / Recommended"</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setEditingPkg(null);
                  setIsAddingNew(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-bold shadow-md shadow-cyan-500/20"
              >
                {editingPkg ? 'Update Package' : 'Create Package'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Existing Packages Table */}
      <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="text-[11px] font-semibold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="p-3">Plan Name & Service</th>
                <th className="p-3">Category / Hosting</th>
                <th className="p-3">Price</th>
                <th className="p-3">Delivery</th>
                <th className="p-3">Badge</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {packages.map((pkg) => (
                <tr key={pkg.id} className="hover:bg-slate-800/40">
                  <td className="p-3">
                    <span className="font-bold text-white block">{pkg.plan_name}</span>
                    <span className="text-[10px] text-cyan-400">{pkg.service_name}</span>
                  </td>
                  <td className="p-3">
                    <span className="text-[10px] text-slate-400 font-mono">Standard</span>
                  </td>
                  <td className="p-3 font-mono font-bold text-emerald-400 text-sm">
                    ${pkg.price}
                  </td>
                  <td className="p-3 font-mono text-slate-400">
                    {pkg.delivery_days} days
                  </td>
                  <td className="p-3">
                    {pkg.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {pkg.badge}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(pkg)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(pkg.id)}
                      className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[11px] font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

