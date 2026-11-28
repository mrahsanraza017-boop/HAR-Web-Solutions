import React, { useState, useEffect } from 'react';
import { Layers, ArrowRight, CheckCircle2, Languages, Sparkles } from 'lucide-react';
import { fetchDashboardStats } from '../api';

const NICHES_META = [
  {
    id: 'roofing',
    name: 'Roofing Companies',
    archetype: 'Local Trade / High Ticket Services',
    deKeywords: 'Dachdecker, Dachsanierung, Dachreparatur',
    arKeywords: 'شركة مقاولات أسقف, تصليح أسطح, عزل أسطح',
    features: ['Quote Request Form', 'Before/After Project Gallery', 'Emergency Damage Claim Dispatch', 'Warranty Badges']
  },
  {
    id: 'plumbing',
    name: 'Plumbing Companies',
    archetype: 'Emergency On-Call Service',
    deKeywords: 'Klempner, Sanitär Notdienst, Rohrreinigung',
    arKeywords: 'شركة سباكة, صيانة صحية, تسليك مجاري',
    features: ['24/7 Emergency Dispatch', 'Upfront Pricing Calculator', 'WhatsApp Direct Chat', 'Licensing Seals']
  },
  {
    id: 'dental',
    name: 'Dental Clinics',
    archetype: 'Medical Healthcare & Trust Center',
    deKeywords: 'Zahnarzt, Zahnarztpraxis, Zahnklinik',
    arKeywords: 'عيادة أسنان, مركز أسنان, تقويم أسنان',
    features: ['Online Patient Booking', 'Doctor Credentials & Bios', 'Cosmetic Treatment Showcase', 'Maps Navigation']
  },
  {
    id: 'solar',
    name: 'Solar Installation Companies',
    archetype: 'High Investment Green Energy',
    deKeywords: 'Solaranlagen, Photovoltaik Installation',
    arKeywords: 'طاقة شمسية, تركيب ألواح شمسية',
    features: ['Solar Savings & ROI Calculator', 'Tax Rebate Guide', 'Drone Roof Showcase', 'Consultation Form']
  },
  {
    id: 'construction',
    name: 'Construction Companies',
    archetype: 'Enterprise Builder & General Contractor',
    deKeywords: 'Bauunternehmen, Generalbauunternehmen',
    arKeywords: 'شركة مقاولات وبناء, تشييد مباني',
    features: ['Multi-million Portfolio Gallery', 'Safety & OSHA Certifications', 'Tendering Portal', 'Blueprint Upload']
  },
  {
    id: 'cleaning',
    name: 'Cleaning Companies',
    archetype: 'Subscription & Recurring Service',
    deKeywords: 'Gebäudereinigung, Reinigungsdienst',
    arKeywords: 'شركة تنظيف, خدمات تنظيف منازل',
    features: ['Square-Footage Rate Estimator', 'Recurring Plan Subscription', 'Bonded Guarantee Badges', 'Instant Deposit']
  },
  {
    id: 'hvac',
    name: 'HVAC Companies',
    archetype: 'Seasonal Comfort & Urgent Repair',
    deKeywords: 'Klima- und Kältetechnik, Heizungsbau',
    arKeywords: 'شركة تكييف وتبريد, صيانة مكيفات',
    features: ['Immediate Outage Request', 'Maintenance Membership Club', 'SEER Rating Guide', 'Brand Authorized Seals']
  },
  {
    id: 'real_estate',
    name: 'Real Estate Agencies',
    archetype: 'Property Showcase & Lead Magnet',
    deKeywords: 'Immobilienmakler, Maklerbüro',
    arKeywords: 'وساطة عقارية, شركة عقارات',
    features: ['Interactive Property Listings', 'Free Instant Home Valuation', '3D Virtual Tours', 'WhatsApp Agent Links']
  },
  {
    id: 'landscaping',
    name: 'Landscaping Companies',
    archetype: 'Visual Inspiration & Aesthetic Outdoors',
    deKeywords: 'Garten- und Landschaftsbau, GaLaBau',
    arKeywords: 'شركة تنسيق حدائق, تصميم حدائق',
    features: ['Hardscape Design Portfolio', 'Seasonal Maintenance Packages', '3D Design Visualizer', 'Property Size Form']
  },
  {
    id: 'auto_repair',
    name: 'Auto Repair Shops',
    archetype: 'Trust-Based Local Automotive Center',
    deKeywords: 'Autowerkstatt, KFZ-Werkstatt',
    arKeywords: 'ورشة تصليح سيارات, كراج سيارات',
    features: ['Online Service Booking', 'Make/Model Badges (BMW, Audi, Toyota)', 'Towing Hotline', 'Diagnostic Reports']
  },
  {
    id: 'beauty_clinic',
    name: 'Beauty & Aesthetic Clinics',
    archetype: 'Luxury Transformation Hub',
    deKeywords: 'Kosmetikstudio, Schönheitsklinik',
    arKeywords: 'عيادة تجميل, مركز طب تجميلي',
    features: ['Treatment Menu & Pricing', 'Verified Before/After Gallery', 'VIP Loyalty Membership', 'Online Deposit Booking']
  },
  {
    id: 'interior_design',
    name: 'Interior Design Companies',
    archetype: 'Editorial Style Design Studio',
    deKeywords: 'Innenarchitektur, Raumgestaltung',
    arKeywords: 'شركة تصميم داخلي, ديكور داخلي',
    features: ['Fullscreen Lookbook', 'Design Process Workflow', 'Press & Media Mentions', 'Material Sample Catalogs']
  }
];

export default function NichesView({ onNavigateTab }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDashboardStats().then(setStats).catch(console.error);
  }, []);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <Layers className="w-6 h-6 text-emerald-400" />
          Target Business Niches & Architectural Blueprints
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          The 12 commercial categories analyzed by the autonomous agent with multilingual discovery keywords and recommended website features.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {NICHES_META.map((n) => {
          const nStats = stats?.niches_breakdown?.[n.id] || { qualified_leads: 0, high_priority: 0 };
          return (
            <div
              key={n.id}
              className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-3.5 flex flex-col justify-between hover:border-slate-700 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-extrabold text-white text-base">
                    {n.name}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {nStats.qualified_leads} leads
                  </span>
                </div>

                <div className="text-[11px] font-mono text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded-xl border border-emerald-500/10">
                  {n.archetype}
                </div>

                {/* Multilingual Keywords */}
                <div className="text-xs space-y-1 pt-1">
                  <div className="text-[10px] uppercase font-bold text-slate-500 flex items-center gap-1">
                    <Languages className="w-3 h-3 text-sky-400" /> Localized Search Terminology
                  </div>
                  <div className="text-[11px] text-slate-300">
                    <span className="text-slate-500 font-semibold">DE:</span> {n.deKeywords}
                  </div>
                  <div className="text-[11px] text-slate-300" dir="rtl">
                    <span className="text-slate-500 font-semibold" dir="ltr">UAE:</span> {n.arKeywords}
                  </div>
                </div>

                {/* Recommended Features */}
                <div className="pt-2">
                  <div className="text-[10px] uppercase font-bold text-slate-500 mb-1.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" /> Key High-Value Features
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {n.features.map((f, i) => (
                      <span key={i} className="text-[10px] bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded-lg border border-slate-750">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-rose-400 font-bold text-[11px]">
                  {nStats.high_priority} High-Priority
                </span>
                <button
                  onClick={() => onNavigateTab('all_prospects', { category: n.id })}
                  className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                >
                  View Prospects <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}

