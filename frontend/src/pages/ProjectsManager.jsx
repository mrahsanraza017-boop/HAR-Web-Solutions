import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Plus, 
  Trash2, 
  Edit3, 
  Play, 
  ExternalLink, 
  TrendingUp, 
  Save, 
  X 
} from 'lucide-react';
import { 
  fetchPortfolioProjects, 
  createPortfolioProject, 
  updatePortfolioProject, 
  deletePortfolioProject 
} from '../api';

export default function ProjectsManager() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [serviceId, setServiceId] = useState('web_development');
  const [categoryName, setCategoryName] = useState('Website Development');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [techStackText, setTechStackText] = useState('React, TailwindCSS, Client Hosting Setup');
  const [metrics, setMetrics] = useState('+280% Inquiries');
  const [isFeatured, setIsFeatured] = useState(true);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await fetchPortfolioProjects();
      setProjects(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleOpenEdit = (proj) => {
    setEditingProject(proj);
    setIsAddingNew(false);
    setTitle(proj.title);
    setServiceId(proj.service_id);
    setCategoryName(proj.category_name);
    setClientName(proj.client_name || '');
    setDescription(proj.description);
    setImageUrl(proj.image_url || '');
    setDemoUrl(proj.demo_url || '');
    setVideoUrl(proj.video_url || '');
    setTechStackText(Array.isArray(proj.tech_stack) ? proj.tech_stack.join(', ') : proj.tech_stack);
    setMetrics(proj.metrics || '');
    setIsFeatured(proj.is_featured !== false);
  };

  const handleOpenAdd = () => {
    setEditingProject(null);
    setIsAddingNew(true);
    setTitle('');
    setServiceId('web_development');
    setCategoryName('Website Development');
    setClientName('');
    setDescription('');
    setImageUrl('https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80');
    setDemoUrl('');
    setVideoUrl('https://www.youtube.com/embed/dQw4w9WgXcQ');
    setTechStackText('React, FastAPI, Groq LLaMA 3.3, TailwindCSS');
    setMetrics('+310% Conversion Rate');
    setIsFeatured(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const stack = techStackText.split(',').map(s => s.trim()).filter(Boolean);
    const payload = {
      title,
      service_id: serviceId,
      category_name: categoryName,
      client_name: clientName || null,
      description,
      image_url: imageUrl || null,
      demo_url: demoUrl || null,
      video_url: videoUrl || null,
      tech_stack: stack,
      metrics: metrics || null,
      is_featured: isFeatured
    };

    try {
      if (editingProject) {
        await updatePortfolioProject(editingProject.id, payload);
        alert("Project updated successfully!");
      } else {
        await createPortfolioProject(payload);
        alert("New project created successfully!");
      }
      setEditingProject(null);
      setIsAddingNew(false);
      loadProjects();
    } catch (err) {
      alert("Error saving project: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    try {
      await deletePortfolioProject(id);
      loadProjects();
    } catch (err) {
      alert("Failed to delete project: " + err.message);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Briefcase className="w-6 h-6" />
            </span>
            Projects & Video Embed Showcase Manager
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Add and edit portfolio projects across all 4 services with interactive demo links and embedded video walkthroughs.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-400 text-slate-950 text-xs font-bold shadow-md shadow-teal-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Editor Modal / Form */}
      {(isAddingNew || editingProject) && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-teal-500/30 shadow-2xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-teal-400" />
              {editingProject ? `Edit Project: ${editingProject.title}` : 'Add New Portfolio Project'}
            </h3>
            <button
              onClick={() => {
                setEditingProject(null);
                setIsAddingNew(false);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Project Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Apex Roofing Growth Platform"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Service Category</label>
                <select
                  value={serviceId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setServiceId(val);
                    const cats = {
                      web_development: 'Website Development',
                      ai_agents: 'Autonomous AI Agents',
                      ai_chatbots: 'AI Chatbots & Conversational AI',
                      ai_calling_agents: 'AI Calling & Voice Agents'
                    };
                    setCategoryName(cats[val] || val);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                >
                  <option value="web_development">Website Development</option>
                  <option value="ai_agents">Autonomous AI Agents</option>
                  <option value="ai_chatbots">AI Chatbots</option>
                  <option value="ai_calling_agents">AI Calling Agents</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Client Name & Location</label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Vance Contracting LLC (Houston, TX)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Verified ROI / Metrics</label>
                <input
                  type="text"
                  value={metrics}
                  onChange={(e) => setMetrics(e.target.value)}
                  placeholder="e.g. +340% Lead Inquiries in 60 Days"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Live Demo URL</label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://apexroofing-demo.harwebsolutions.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">
                  Video Demonstration Embed URL (YouTube/Vimeo/MP4) *
                </label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/embed/..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Project Cover Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Tech Stack (Comma Separated)</label>
                <input
                  type="text"
                  value={techStackText}
                  onChange={(e) => setTechStackText(e.target.value)}
                  placeholder="React, TailwindCSS, Groq LLaMA 3.3, FastAPI"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>

            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Case Study Description</label>
              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explain the client problem, the architecture engineered by Hafiz Ahmad Raza, and the business impact..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white resize-none"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setIsAddingNew(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 text-slate-950 font-bold shadow-md shadow-teal-500/20"
              >
                {editingProject ? 'Update Project' : 'Publish Project'}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* Projects List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <div key={proj.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="relative h-40 rounded-2xl overflow-hidden bg-slate-950">
                <img
                  src={proj.image_url || 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80'}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                />
                {proj.metrics && (
                  <span className="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 backdrop-blur-md">
                    {proj.metrics}
                  </span>
                )}
              </div>

              <div>
                <span className="text-[10px] font-mono text-cyan-400">{proj.category_name}</span>
                <h4 className="text-sm font-bold text-white mt-0.5">{proj.title}</h4>
                <p className="text-[11px] text-slate-400">{proj.client_name}</p>
              </div>

              <p className="text-xs text-slate-300 line-clamp-2">{proj.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-500">ID #{proj.id}</span>
              <div className="space-x-2">
                <button
                  onClick={() => handleOpenEdit(proj)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(proj.id)}
                  className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}

