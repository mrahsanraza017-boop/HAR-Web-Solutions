import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  ExternalLink, 
  Mail, 
  Phone, 
  Building, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  Search
} from 'lucide-react';
import { fetchCustomerAccounts, fetchBookedMeetings } from '../api';

export default function CustomerAccountsManager() {
  const [customers, setCustomers] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [activeTab, setActiveTab] = useState('customers'); // 'customers' | 'meetings'
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cData, mData] = await Promise.all([
        fetchCustomerAccounts(),
        fetchBookedMeetings()
      ]);
      setCustomers(cData || []);
      setMeetings(mData || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCustomers = customers.filter(c => {
    if (!searchTerm) return true;
    const s = searchTerm.toLowerCase();
    return (c.name || '').toLowerCase().includes(s) || (c.email || '').toLowerCase().includes(s) || (c.company_name || '').toLowerCase().includes(s);
  });

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Users className="w-6 h-6" />
            </span>
            Client Accounts & Google Meet Bookings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track client portal registrations, active company relationships, and scheduled Google Meet strategy sessions.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-2xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'customers'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Registered Clients ({customers.length})
          </button>
          <button
            onClick={() => setActiveTab('meetings')}
            className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'meetings'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Booked Consultations ({meetings.length})
          </button>
        </div>
      </div>

      {activeTab === 'customers' && (
        <div className="space-y-4">
          
          {/* Search bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search clients by name, email, company..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Showing {filteredCustomers.length} clients
            </span>
          </div>

          {/* Customers Table */}
          <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="text-[11px] font-semibold text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="p-3">Client Name</th>
                    <th className="p-3">Company / Business</th>
                    <th className="p-3">Contact Email & Phone</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Referred Source</th>
                    <th className="p-3 text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-500">
                        No customer accounts found. Customers who log into the Client Portal appear here.
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map(c => (
                      <tr key={c.id} className="hover:bg-slate-800/40">
                        <td className="p-3 font-bold text-white">
                          {c.name}
                        </td>
                        <td className="p-3 text-slate-300">
                          {c.company_name || 'Individual Client'}
                        </td>
                        <td className="p-3">
                          <span className="block text-cyan-400 font-mono">{c.email}</span>
                          {c.phone && <span className="block text-[11px] text-slate-400 font-mono">{c.phone}</span>}
                        </td>
                        <td className="p-3">
                          <div className="flex flex-col gap-1 items-start">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {c.status}
                            </span>
                            {c.is_verified ? (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Email Verified
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                Pending Verify
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-3 font-mono text-[10.5px]">
                          {c.referred_from_lead_id ? (
                            <span className="text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                              WhatsApp Lead #{c.referred_from_lead_id}
                            </span>
                          ) : (
                            <span className="text-slate-500">Direct Portfolio Visit</span>
                          )}
                        </td>
                        <td className="p-3 text-right text-slate-500 text-[11px]">
                          {c.created_at ? new Date(c.created_at).toLocaleDateString() : 'Recent'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'meetings' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {meetings.length === 0 ? (
              <div className="col-span-3 p-12 text-center text-slate-500 bg-slate-900 rounded-3xl border border-slate-800">
                <Calendar className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                <p className="text-xs">No Google Meet consultations scheduled yet.</p>
              </div>
            ) : (
              meetings.map(m => (
                <div key={m.id} className="p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {m.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">ID #{m.id}</span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-white">{m.customer_name}</h4>
                      <p className="text-xs text-cyan-400">{m.service_interest || 'Digital Strategy Consultation'}</p>
                    </div>

                    <div className="text-xs text-slate-300 space-y-1">
                      <p className="flex items-center gap-1.5 font-mono text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                        {m.meeting_date} at {m.meeting_time}
                      </p>
                      <p className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        {m.customer_email}
                      </p>
                      {m.customer_phone && (
                        <p className="flex items-center gap-1.5 text-slate-400 text-[11px]">
                          <Phone className="w-3.5 h-3.5 text-slate-500" />
                          {m.customer_phone}
                        </p>
                      )}
                    </div>

                    {m.notes && (
                      <p className="text-[11px] text-slate-400 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                        "{m.notes}"
                      </p>
                    )}
                  </div>

                  <a
                    href={m.google_meet_url || 'https://meet.google.com/wdw-gpfr-bez'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Join Google Meet Call</span>
                  </a>
                </div>
              ))
            )}
          </div>
        </div>
      )}

    </div>
  );
}

