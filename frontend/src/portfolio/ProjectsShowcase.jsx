import React, { useState, useEffect } from 'react';
import { 
  Play, 
  ExternalLink, 
  Sparkles, 
  Layers, 
  Globe2, 
  Bot, 
  PhoneCall, 
  X, 
  TrendingUp, 
  CheckCircle2 
} from 'lucide-react';
import { fetchPortfolioProjects } from '../api';

export default function ProjectsShowcase({ projectsData, globalData }) {
  const [projects, setProjects] = useState([]);
  const [filter, setFilter] = useState('all');
  const [activeVideoModal, setActiveVideoModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const content = projectsData?.content || {};

  useEffect(() => {
    fetchPortfolioProjects(filter)
      .then(data => setProjects(data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  // Helper to ensure embeddable video URL (e.g. youtube.com/watch?v= -> youtube.com/embed/)
  const formatVideoEmbed = (url) => {
    if (!url) return '';
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/');
    }
    if (url.includes('youtu.be/')) {
      return url.replace('youtu.be/', 'youtube.com/embed/');
    }
    return url;
  };

  return (
    <section id="projects-showcase" className="py-20 relative bg-slate-950">
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Proven Client Results
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            {projectsData?.title ? (
              <span>{projectsData.title}</span>
            ) : (
              <>Featured Projects & <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Live Demonstrations</span></>
            )}
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            {content.projects_intro || projectsData?.subtitle || (
              <>Explore live deployed platforms engineered by <strong>Hafiz Ahmad Raza</strong> and HAR Web Solutions. Watch our project video walkthroughs and inspect verified metric outcomes.</>
            )}
          </p>
        </div>

        {/* Filter Navigation */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {[
            { id: 'all', label: 'All Projects' },
            { id: 'web_development', label: 'Website Development' },
            { id: 'ai_agents', label: 'Autonomous AI Agents' },
            { id: 'ai_chatbots', label: 'AI Chatbots & Sales Bots' },
            { id: 'ai_calling_agents', label: 'Voice & Calling AI' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filter === f.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="group rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 overflow-hidden flex flex-col justify-between shadow-xl"
            >
              <div>
                {/* Project Image & Video Overlay */}
                <div className="relative h-60 w-full overflow-hidden bg-slate-950">
                  <img
                    src={proj.image_url || 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80'}
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                  
                  {/* Category Pill */}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-slate-900/90 backdrop-blur-md text-blue-300 border border-slate-700">
                      {proj.category_name}
                    </span>
                  </div>

                  {/* Video Play Button Overlay */}
                  {proj.video_url && (
                    <button
                      onClick={() => setActiveVideoModal(proj)}
                      className="absolute inset-0 m-auto w-14 h-14 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-xl shadow-orange-500/30 transition-all transform hover:scale-110 cursor-pointer"
                      title="Watch Project Video Demo"
                    >
                      <Play className="w-6 h-6 fill-slate-950 ml-0.5" />
                    </button>
                  )}

                  {/* Metrics Badge */}
                  {proj.metrics && (
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs">
                      <span className="px-3 py-1 rounded-xl bg-orange-500/20 backdrop-blur-md text-orange-300 font-bold border border-orange-500/40 flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {proj.metrics}
                      </span>
                    </div>
                  )}
                </div>

                {/* Project Details */}
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-white group-hover:text-blue-300 transition-colors">
                      {proj.title}
                    </h3>
                  </div>

                  {proj.client_name && (
                    <p className="text-[11px] text-slate-400 font-medium">
                      Client: <span className="text-slate-200">{proj.client_name}</span>
                    </p>
                  )}

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {proj.description}
                  </p>

                  {/* Tech Stack Badges */}
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {(Array.isArray(proj.tech_stack) ? proj.tech_stack : []).map((tech, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono bg-slate-950 text-slate-400 border border-slate-800"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="p-6 pt-0 flex items-center gap-3">
                {proj.demo_url && (
                  <a
                    href={proj.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 border border-slate-700"
                  >
                    <span>View Live Deployment</span>
                    <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                  </a>
                )}
                {proj.video_url && (
                  <button
                    onClick={() => setActiveVideoModal(proj)}
                    className="px-4 py-2.5 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                    <span>Video Demo</span>
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>

      </div>

      {/* ------------------------------------------------------------- */}
      {/* PROFESSIONAL VIDEO EMBED MODAL */}
      {/* ------------------------------------------------------------- */}
      {activeVideoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            
            {/* Modal Header */}
            <div className="p-4 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Play className="w-4 h-4 text-cyan-400 fill-cyan-400" />
                  {activeVideoModal.title} - Video Demonstration
                </h4>
                <p className="text-[11px] text-slate-400">{activeVideoModal.client_name}</p>
              </div>
              <button
                onClick={() => setActiveVideoModal(null)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Iframe Embed */}
            <div className="relative w-full h-[320px] sm:h-[480px] bg-black">
              <iframe
                src={formatVideoEmbed(activeVideoModal.video_url)}
                title={activeVideoModal.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Modal Footer */}
            <div className="p-4 px-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-emerald-400 font-medium">
                Verified Outcome: {activeVideoModal.metrics}
              </span>
              <button
                onClick={() => setActiveVideoModal(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
              >
                Close Video
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}

