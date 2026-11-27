import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Minus, HelpCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';

const FAQ_DATA = [
  {
    category: 'Exhibitors',
    question: 'How do I apply for an exhibitor booth space?',
    answer:
      'Browse through our active exhibitions, select an event that aligns with your industry, and submit an Exhibitor Application. You can select your preferred booth tier (Standard, Medium, Large, or Executive Pavilion). Once approved by the event organizer, you will be invited to select your specific booth coordinates on our interactive floor map.'
  },
  {
    category: 'Exhibitors',
    question: 'How does EventSphere prevent double-booking of booths?',
    answer:
      'EventSphere utilizes atomic database locking and real-time WebSocket state management. When an organizer or approved exhibitor locks a booth coordinate, atomic conditional queries ensure that concurrent attempts to claim that same space are rejected instantly with zero race conditions.'
  },
  {
    category: 'Organizers',
    question: 'Can organizers customize the floor plan and grid layout?',
    answer:
      'Yes. Organizers can configure custom row and column configurations, designate corner and high-traffic premium zones, set tiered booth pricing, and manage live hall assignments directly from the Organizer Floor Plan manager.'
  },
  {
    category: 'Organizers',
    question: 'How are ticket registrations and delegate badges issued?',
    answer:
      'When an attendee registers for an expo, a unique cryptographically signed QR code pass is automatically generated and added to their EventSphere digital wallet. Accredited staff can scan these badges at gate terminals for immediate real-time check-in.'
  },
  {
    category: 'Attendees',
    question: 'Is admission free for trade attendees and buyers?',
    answer:
      'Standard digital delegate admission to exhibition halls, open keynotes, and product showcases is completely complimentary for verified industry attendees. Premium executive symposiums and hands-on workshops can be reserved within the event agenda.'
  },
  {
    category: 'Attendees',
    question: 'Can I book one-on-one appointments with exhibitors in advance?',
    answer:
      'Yes! Through the Exhibitor Directory and Exhibitor Profile pages, attendees can view available time slots, submit discussion topics, and confirm dedicated B2B meetings at the exhibitor’s physical booth space.'
  },
  {
    category: 'Technical',
    question: 'What security standards protect platform data and communications?',
    answer:
      'EventSphere incorporates end-to-end HTTPS/TLS, HTTP-only secure cookie sessions, bcrypt password hashing, API rate limiting, helmet security headers, and granular role-based access control. All messaging rooms verify user permissions on the server before dispatch.'
  },
  {
    category: 'Technical',
    question: 'Does EventSphere comply with GDPR regulations?',
    answer:
      'Yes. EventSphere provides automated self-service privacy controls in User Settings allowing delegates and exhibitors to review recorded consents, download an immediate machine-readable JSON data export, or submit an automated right-to-erasure deletion request.'
  }
];

export const FAQPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [openIndices, setOpenIndices] = useState([0]);

  const categories = ['All', 'Exhibitors', 'Organizers', 'Attendees', 'Technical'];

  const filteredFaqs = FAQ_DATA.filter((faq) => {
    const matchesCat = activeCategory === 'All' || faq.category === activeCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const toggleAccordion = (idx) => {
    if (openIndices.includes(idx)) {
      setOpenIndices(openIndices.filter((i) => i !== idx));
    } else {
      setOpenIndices([...openIndices, idx]);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-28 pb-24 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto text-center mb-16">
        <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-3 block">
          Knowledge Base & Support
        </span>
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight uppercase mb-6">
          Frequently Asked <span className="text-[#49f264]">Questions</span>
        </h1>
        <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto">
          Everything you need to know about hosting mega-expos, securing exhibitor booths, and attending global trade summits.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto mt-8">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search questions by keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] text-white text-sm pl-11 pr-4 py-3.5 rounded-full border border-white/10 outline-none focus:border-[#49f264]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                activeCategory === cat
                  ? 'bg-[#49f264] text-black shadow-[0_0_12px_rgba(73,242,100,0.3)]'
                  : 'bg-[#181818] text-gray-400 hover:text-white border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Accordion List */}
      <div className="max-w-4xl mx-auto space-y-4">
        {filteredFaqs.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-[#121212] border border-white/10">
            <HelpCircle className="w-10 h-10 text-gray-500 mx-auto mb-3" />
            <p className="text-lg font-bold text-white mb-1">No matching questions found</p>
            <p className="text-xs text-gray-400 mb-6">Try searching for other terms or clear your search.</p>
            <Button variant="secondary" size="sm" onClick={() => { setSearchTerm(''); setActiveCategory('All'); }}>
              Reset Search
            </Button>
          </div>
        ) : (
          filteredFaqs.map((faq, idx) => {
            const isOpen = openIndices.includes(idx);
            return (
              <div
                key={idx}
                className="bg-[#121212] border border-white/10 rounded-2xl overflow-hidden transition-colors hover:border-white/20"
              >
                <button
                  type="button"
                  onClick={() => toggleAccordion(idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left gap-4"
                >
                  <span className="font-bold text-base sm:text-lg text-white tracking-tight">
                    {faq.question}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 transition-all ${
                      isOpen
                        ? 'border-[#49f264] bg-[#49f264]/10 text-[#49f264]'
                        : 'border-white/20 text-gray-400'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-6 pb-6 pt-1 text-sm text-gray-300 leading-relaxed border-t border-white/5">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* Support CTA Box */}
      <div className="max-w-4xl mx-auto mt-16 p-8 sm:p-10 rounded-3xl bg-[#354130] border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">Have a question not listed here?</h3>
          <p className="text-xs sm:text-sm text-gray-200">
            Our enterprise event concierge and technical engineering teams are ready to help.
          </p>
        </div>
        <Link to="/contact">
          <Button variant="primary" size="md" className="font-bold text-black whitespace-nowrap">
            Contact Support Desk
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default FAQPage;
