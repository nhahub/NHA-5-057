import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Flag,
  Headphones,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { supportApi } from '../services/api';

const TOPICS = [
  { id: 'general', label: 'General Inquiry' },
  { id: 'trip_help', label: 'Trip Planning' },
  { id: 'account', label: 'Account & Login' },
  { id: 'bug', label: 'Technical Issue' },
  { id: 'partnership', label: 'Partnerships' },
  { id: 'feedback', label: 'Feedback' },
];

const FAQS = [
  {
    q: 'How quickly does the ECHO Egypt team reply?',
    a: 'Our concierge and moderation team reviews all incoming support messages daily and typically replies within 24 hours.',
  },
  {
    q: 'Should I use Support or Reports for a place or memory issue?',
    a: 'If you want to flag inaccurate place info, safety concerns, or inappropriate memories, use the Reports page so it enters our moderation queue with photo evidence. Use Support for account help, trip questions, partnerships, or general feedback.',
  },
  {
    q: 'Can I save or edit my AI-curated Egypt itinerary?',
    a: 'Yes! Once the AI Trip Curator generates an itinerary, you can save it directly to your Trips ledger and track your progress or link memories to each stop.',
  },
  {
    q: 'Do I need an account to send a support message?',
    a: 'No—travelers can reach out with or without signing in. Just provide a valid email address so our team can follow up with you.',
  },
];

export default function Support() {
  const { user } = useAuth();
  const [topic, setTopic] = useState('general');
  const [nameInput, setNameInput] = useState(null);
  const [emailInput, setEmailInput] = useState(null);
  const [subject, setSubject] = useState('General Inquiry: ');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [ticketCode, setTicketCode] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const name = nameInput ?? user?.name ?? '';
  const email = emailInput ?? user?.email ?? '';

  const handleSelectTopic = (item) => {
    setTopic(item.id);
    const nextPrefix = `${item.label}: `;
    setSubject((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return nextPrefix;
      const matchedTopic = TOPICS.find((t) => prev.startsWith(`${t.label}:`));
      if (matchedTopic) {
        const rest = prev.slice(`${matchedTopic.label}:`.length).trimStart();
        return `${nextPrefix}${rest}`;
      }
      return `${nextPrefix}${prev}`;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) return setError('Please enter your name.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Please enter a valid email address.');
    const activeTopic = TOPICS.find((t) => t.id === topic);
    const subjectWithoutPrefix = activeTopic && subject.startsWith(`${activeTopic.label}:`)
      ? subject.slice(`${activeTopic.label}:`.length).trim()
      : subject.trim();
    if (subjectWithoutPrefix.length < 3) {
      return setError('Please enter a brief subject after the topic.');
    }
    if (message.trim().length < 10) return setError('Please share a bit more detail (at least 10 characters).');

    setSubmitting(true);
    try {
      const res = await supportApi.submit({
        name: name.trim(),
        email: email.trim(),
        topic,
        subject: subject.trim(),
        message: message.trim(),
      });
      setTicketCode(res?.data?.ticketCode || 'SUP-RECEIVED');
      setSubject(`${activeTopic?.label || 'General Inquiry'}: `);
      setMessage('');
    } catch (err) {
      setError(err.message || 'Could not send your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF9EE] text-[#1D1C15]">
      <Navbar />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-12 space-y-8">
        {/* Editorial Header */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[#E7E2D7]">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase text-[#765400]">
              <Headphones className="size-3.5" />
              <span>Traveler Concierge & Support</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#1D1C15] tracking-tight leading-tight">
              How Can We Help Your Journey?
            </h1>
            <p className="text-sm text-[#626053] leading-relaxed">
              Have a question about an itinerary, need help with your account, or want to share feedback with the ECHO Egypt team? Send us a direct message and it goes straight to our admin desk.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2.5 text-xs shadow-2xs">
              <div className="flex items-center gap-1.5 text-[#765400] font-bold">
                <Clock className="size-3.5" />
                <span>Response Time</span>
              </div>
              <p className="mt-0.5 text-[#1D1C15] font-semibold">Usually within 24h</p>
            </div>
            <div className="rounded-2xl bg-[#FFFDF9] border border-[#E7E2D7] px-4 py-2.5 text-xs shadow-2xs">
              <div className="flex items-center gap-1.5 text-[#006375] font-bold">
                <ShieldCheck className="size-3.5" />
                <span>Direct Desk</span>
              </div>
              <p className="mt-0.5 text-[#1D1C15] font-semibold">Reviewed by ECHO Staff</p>
            </div>
          </div>
        </header>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Contact Form */}
          <section className="lg:col-span-7 bg-[#FFFDF9] rounded-3xl border border-[#E7E2D7] p-6 sm:p-8 shadow-xs">
            {ticketCode ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto size-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <CheckCircle2 className="size-7" />
                </div>
                <div className="space-y-1.5">
                  <span className="inline-block rounded-full bg-[#F5EFE6] px-3 py-1 font-mono text-xs font-bold text-[#765400]">
                    Reference: {ticketCode}
                  </span>
                  <h2 className="text-2xl font-serif font-bold text-[#1D1C15]">
                    Message Delivered to Our Team
                  </h2>
                  <p className="text-sm text-[#55534A] max-w-md mx-auto">
                    Thank you for reaching out. Our administrators have received your message in the Support Inbox and will reply to <strong className="text-[#1D1C15]">{email}</strong>.
                  </p>
                </div>
                <div className="pt-3 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTicketCode('')}
                    className="px-5 py-2.5 rounded-full bg-[#006375] hover:bg-[#004f5e] text-white text-xs font-semibold transition-all cursor-pointer"
                  >
                    Send Another Message
                  </button>
                  <Link
                    to="/home"
                    className="px-5 py-2.5 rounded-full border border-[#E7E2D7] bg-white hover:bg-[#F5EFE6] text-[#1D1C15] text-xs font-semibold transition-all"
                  >
                    Back to Home
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1">
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1D1C15] flex items-center gap-2">
                    <MessageSquare className="size-5 text-[#006375]" />
                    Send Us a Message
                  </h2>
                  <p className="text-xs sm:text-sm text-[#626053]">
                    Choose a topic and describe how we can assist you.
                  </p>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                    {error}
                  </div>
                )}

                {/* Topic Pills */}
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#626053] block">
                    Topic
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {TOPICS.map((item) => {
                      const active = topic === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectTopic(item)}
                          className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border text-center ${
                            active
                              ? 'bg-[#006375] text-white border-[#006375] shadow-xs'
                              : 'bg-[#F9F3E8] text-[#3E484C] border-[#E7E2D7] hover:border-[#006375]/50 hover:bg-[#F5EFE6]'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="support-name" className="text-xs font-semibold text-[#1D1C15] block">
                      Your Name
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      value={name}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="e.g. Layla Hassan"
                      maxLength={100}
                      className="w-full rounded-xl border border-[#E7E2D7] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#006375] transition-colors"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="support-email" className="text-xs font-semibold text-[#1D1C15] block">
                      Email Address
                    </label>
                    <input
                      id="support-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#E7E2D7] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#006375] transition-colors"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="support-subject" className="text-xs font-semibold text-[#1D1C15] block">
                    Subject
                  </label>
                  <input
                    id="support-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Brief summary of your question or request"
                    maxLength={160}
                    className="w-full rounded-xl border border-[#E7E2D7] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#006375] transition-colors"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="support-message" className="text-xs font-semibold text-[#1D1C15]">
                      Message
                    </label>
                    <span className="text-[11px] text-[#8A857C]">{message.length}/2000</span>
                  </div>
                  <textarea
                    id="support-message"
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here…"
                    maxLength={2000}
                    className="w-full rounded-xl border border-[#E7E2D7] bg-white p-3.5 text-sm outline-none focus:border-[#006375] transition-colors resize-y"
                    required
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#626053]">
                    <Mail className="size-3.5 text-[#765400]" />
                    Delivered directly to ECHO Admins
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#006375] hover:bg-[#004f5e] disabled:opacity-60 text-white text-sm font-semibold shadow-xs transition-all cursor-pointer"
                  >
                    <Send className="size-4" />
                    <span>{submitting ? 'Sending…' : 'Send Message'}</span>
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Right: Quick Links + FAQ */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <Link
                to="/reports"
                className="group rounded-2xl border border-[#E7E2D7] bg-[#F9F3E8] p-5 hover:border-[#006375]/50 transition-all flex items-start gap-3.5"
              >
                <div className="size-10 rounded-xl bg-white border border-[#E7E2D7] flex items-center justify-center text-[#765400] shrink-0 group-hover:scale-105 transition-transform">
                  <Flag className="size-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#1D1C15] group-hover:text-[#006375] transition-colors">
                    Report a Place or Content Issue
                  </h3>
                  <p className="text-xs text-[#626053] leading-relaxed">
                    Need to attach photo evidence for a site, memory, or experience? Submit a tracked report.
                  </p>
                </div>
              </Link>

              <Link
                to="/ai-curator"
                className="group rounded-2xl border border-[#E7E2D7] bg-[#F9F3E8] p-5 hover:border-[#006375]/50 transition-all flex items-start gap-3.5"
              >
                <div className="size-10 rounded-xl bg-white border border-[#E7E2D7] flex items-center justify-center text-[#006375] shrink-0 group-hover:scale-105 transition-transform">
                  <Sparkles className="size-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#1D1C15] group-hover:text-[#006375] transition-colors">
                    AI Trip Curator
                  </h3>
                  <p className="text-xs text-[#626053] leading-relaxed">
                    Looking for route suggestions across Cairo, Luxor, Aswan, or Sinai? Try our smart planner.
                  </p>
                </div>
              </Link>
            </div>

            {/* FAQ Accordion */}
            <div className="rounded-3xl border border-[#E7E2D7] bg-[#FFFDF9] p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Compass className="size-4 text-[#765400]" />
                <h2 className="text-base font-serif font-bold text-[#1D1C15]">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="divide-y divide-[#EFE8DA]">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full flex items-center justify-between gap-3 text-left text-xs sm:text-sm font-semibold text-[#1D1C15] hover:text-[#006375] transition-colors cursor-pointer"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`size-4 shrink-0 text-[#8A857C] transition-transform ${
                            isOpen ? 'rotate-180 text-[#006375]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2 text-xs text-[#626053] leading-relaxed">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
