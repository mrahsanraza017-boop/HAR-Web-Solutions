import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Video, 
  CheckCircle2, 
  ArrowRight, 
  User, 
  Mail, 
  Phone, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { bookMeeting } from '../api';

export default function MeetingBookingSection({ prefilledService = '' }) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(prefilledService || 'Website Development (From $80 - Excl. Hosting)');
  const [meetingDate, setMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('02:00 PM EST');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const timeSlots = [
    '10:00 AM EST',
    '11:30 AM EST',
    '02:00 PM EST',
    '03:30 PM EST',
    '05:00 PM EST'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName || !customerEmail || !meetingDate) {
      alert("Please enter your name, email, and choose a date.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookMeeting({
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim() || undefined,
        service_interest: serviceInterest,
        meeting_date: meetingDate,
        meeting_time: meetingTime,
        notes: notes.trim() || undefined
      });
      setConfirmedBooking(res);
    } catch (err) {
      alert("Failed to schedule meeting: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="book-meeting" className="py-20 relative bg-slate-950 border-t border-slate-800/80">
      
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-blue-600/10 rounded-full blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Section Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-mono font-semibold">
            <Video className="w-3.5 h-3.5 text-orange-400" />
            Direct Video Strategy Session
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            Schedule a <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-orange-400">Google Meet</span> with Hafiz Ahmad Raza
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl mx-auto">
            Book a complimentary 20-minute digital strategy consultation. We will discuss your website requirements, custom architecture, and AI agent automation.
          </p>
        </div>

        {confirmedBooking ? (
          /* Confirmation Success Card */
          <div className="p-8 sm:p-10 rounded-3xl bg-slate-900 border border-orange-500/40 shadow-2xl space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white">Google Meet Consultation Confirmed!</h3>
              <p className="text-sm text-slate-300 max-w-lg mx-auto">
                {confirmedBooking.message}
              </p>
            </div>

            {/* Meet Link Box */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 inline-flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="text-left text-xs">
                <span className="text-slate-500 block text-[10px] uppercase font-mono">Meeting Link</span>
                <span className="text-blue-300 font-mono font-bold">{confirmedBooking.google_meet_url}</span>
              </div>
              <a
                href={confirmedBooking.google_meet_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-orange-500/20 hover:opacity-90"
              >
                <span>Join Google Meet Room</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div>
              <button
                onClick={() => setConfirmedBooking(null)}
                className="text-xs text-slate-400 hover:text-white underline cursor-pointer"
              >
                Schedule Another Consultation
              </button>
            </div>
          </div>
        ) : (
          /* Booking Form */
          <form 
            onSubmit={handleSubmit}
            className="p-8 sm:p-10 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-400" />
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-blue-400" />
                  Work Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-orange-400" />
                  WhatsApp / Phone Number
                </label>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Service of Interest
                </label>
                <select
                  value={serviceInterest}
                  onChange={(e) => setServiceInterest(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Website Development (From $80 - Excl. Hosting)">Website Development (From $80 - Excl. Hosting)</option>
                  <option value="Autonomous AI Agents">Autonomous AI Agents</option>
                  <option value="AI Chatbots & Conversational Sales">AI Chatbots & Conversational Sales</option>
                  <option value="AI Calling Voice Agents">AI Calling Voice Agents</option>
                  <option value="Multi-Service Bundle (Up to 25% Off)">Multi-Service Bundle (Up to 25% Off)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <CalendarIcon className="w-3.5 h-3.5 text-blue-400" />
                  Preferred Meeting Date *
                </label>
                <input
                  type="date"
                  required
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  Select Time Slot
                </label>
                <div className="flex flex-wrap gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setMeetingTime(slot)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        meetingTime === slot
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                          : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Brief Project Notes or Specific Questions
              </label>
              <textarea
                rows="3"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tell Hafiz Ahmad Raza about your business goals, target launch date, or preferred features..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 resize-none font-sans"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:opacity-90 text-slate-950 font-black text-xs sm:text-sm tracking-wide shadow-xl shadow-orange-500/25 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>{submitting ? 'Confirming with Calendar...' : 'Confirm Strategy Call with Hafiz Ahmad Raza'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </form>
        )}

      </div>
    </section>
  );
}

