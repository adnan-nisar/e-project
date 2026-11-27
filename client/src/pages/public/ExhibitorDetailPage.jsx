import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Clock,
  Send,
  CheckCircle2,
  Package,
  Users,
  ArrowLeft,
  ArrowUpRight,
  ShieldCheck,
  Star
} from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export const ExhibitorDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [exhibitor, setExhibitor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Appointment Form State
  const [appointmentData, setAppointmentData] = useState({
    date: '',
    time: '10:00 AM',
    topic: 'Product Demonstration & Procurement Discussion',
    notes: ''
  });

  useEffect(() => {
    const fetchExhibitor = async () => {
      try {
        setIsLoading(true);
        const res = await api.get(`/exhibitors/${id}`);
        setExhibitor(res.data?.data || null);
      } catch (err) {
        console.error('Failed to fetch exhibitor details:', err);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchExhibitor();
  }, [id]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in as an attendee or organizer to request an appointment');
      return;
    }
    try {
      setIsSubmitting(true);
      await api.post('/appointments', {
        exhibitorId: exhibitor._id,
        expoId: exhibitor.expo?._id || exhibitor.expo,
        preferredDate: appointmentData.date || new Date().toISOString(),
        preferredTime: appointmentData.time,
        topic: appointmentData.topic,
        notes: appointmentData.notes
      });
      toast.success('Appointment request sent to exhibitor team!');
      setIsAppointmentModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit appointment request');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black pt-32 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading exhibitor profile..." />
      </div>
    );
  }

  if (!exhibitor) {
    return (
      <div className="min-h-screen bg-black pt-36 pb-20 px-4 text-center">
        <h2 className="text-3xl font-black text-white mb-2">Exhibitor Not Found</h2>
        <p className="text-gray-400 mb-8 max-w-md mx-auto">
          The requested company profile or booth allocation could not be found.
        </p>
        <Link to="/exhibitors">
          <Button variant="primary">Return to Exhibitor Directory</Button>
        </Link>
      </div>
    );
  }

  const defaultBanner =
    exhibitor.bannerImage ||
    'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1600&auto=format&fit=crop&q=80';
  const defaultLogo =
    exhibitor.companyLogo ||
    exhibitor.logo ||
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80';

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-24">
      {/* Banner / Header */}
      <div className="relative h-72 sm:h-96 w-full overflow-hidden">
        <img
          src={defaultBanner}
          alt={exhibitor.companyName}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

        <div className="absolute top-6 left-6">
          <Link
            to="/exhibitors"
            className="inline-flex items-center gap-2 text-xs font-semibold bg-black/60 hover:bg-black/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 transition-all text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Exhibitors
          </Link>
        </div>
      </div>

      {/* Main Profile Info Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
        <div className="bg-[#121212] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <img
              src={defaultLogo}
              alt={exhibitor.companyName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-white/20 bg-[#181818] shadow-lg flex-shrink-0"
            />
            <div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span className="px-3.5 py-1 text-xs font-bold rounded-full bg-[#49f264] text-black">
                  {exhibitor.industry || 'Technology & Innovation'}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full bg-white/5 border border-white/10 text-gray-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#49f264]" /> Verified Exhibitor
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                {exhibitor.companyName}
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-xl">
                {exhibitor.tagline || 'Pioneering breakthrough products and enterprise industrial systems.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsAppointmentModalOpen(true)}
              className="font-bold text-black"
            >
              Request Meeting
            </Button>
            {exhibitor.website && (
              <a
                href={exhibitor.website.startsWith('http') ? exhibitor.website : `https://${exhibitor.website}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-white/20 hover:border-white text-xs font-semibold text-white transition-all bg-white/5"
              >
                <span>Visit Website</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-10">
          {/* Left Column: Overview, Products & Staff */}
          <div className="lg:col-span-8 space-y-10">
            {/* Overview */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold text-white mb-4">About the Company</h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                {exhibitor.description ||
                  'Delivering premier manufacturing, technology systems, and industrial automation solutions across international trade channels.'}
              </p>
            </div>

            {/* Featured Products Showcase */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white">Featured Products & Solutions</h3>
                  <p className="text-xs text-gray-400">Displayed at booth on show floor</p>
                </div>
                <Package className="w-5 h-5 text-[#49f264]" />
              </div>

              {exhibitor.products && exhibitor.products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {exhibitor.products.map((prod, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl bg-[#181818] border border-white/10 flex flex-col justify-between"
                    >
                      <div>
                        {prod.image && (
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-36 object-cover rounded-xl mb-4 border border-white/10"
                          />
                        )}
                        <h4 className="font-bold text-white text-base mb-1">{prod.name}</h4>
                        <p className="text-xs text-gray-400 line-clamp-2 mb-3">{prod.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-white/10 text-xs">
                        <span className="text-[#49f264] font-bold">{prod.category || 'Hardware'}</span>
                        {prod.price && <span className="font-mono text-white">${prod.price}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-[#181818] border border-white/10">
                  <Package className="w-8 h-8 text-gray-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-white">Products Catalog Available at Booth</p>
                  <p className="text-xs text-gray-400 mt-1">Visit during exhibition hours for live demonstrations.</p>
                </div>
              )}
            </div>

            {/* Booth Staff Delegates */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white">Official Booth Delegates</h3>
                  <p className="text-xs text-gray-400">Connect with company representatives on site</p>
                </div>
                <Users className="w-5 h-5 text-[#49f264]" />
              </div>

              {exhibitor.staff && exhibitor.staff.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {exhibitor.staff.map((member, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-[#181818] border border-white/10 flex items-center gap-4"
                    >
                      <div className="w-12 h-12 rounded-full bg-[#49f264]/10 border border-[#49f264]/30 flex items-center justify-center font-bold text-[#49f264] flex-shrink-0">
                        {member.name ? member.name.charAt(0).toUpperCase() : 'D'}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">{member.name}</h4>
                        <p className="text-xs text-[#49f264]">{member.title || 'Exhibition Specialist'}</p>
                        {member.email && <p className="text-[11px] text-gray-400 mt-0.5">{member.email}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400">
                  Accredited booth representatives will be present at the allocated booth location.
                </p>
              )}
            </div>
          </div>

          {/* Right Column: Location, Exhibition & Contact */}
          <div className="lg:col-span-4 space-y-6">
            {/* Booth Allocation Info */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-6 shadow-card-dark">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#49f264] mb-1 block">
                Exhibition Space
              </span>
              <h3 className="text-xl font-bold text-white mb-4">Booth Allocation</h3>

              <div className="p-4 rounded-2xl bg-[#181818] border border-white/10 space-y-3 text-xs mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Assigned Booth:</span>
                  <strong className="text-base font-mono font-bold text-[#49f264]">
                    {exhibitor.boothNumber || 'Hall A • #104'}
                  </strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Floor Zone:</span>
                  <span className="text-white font-semibold">Main Pavilion</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Expo:</span>
                  <span className="text-white font-semibold truncate max-w-[150px]">
                    {exhibitor.expo?.title || 'Global Tech Nexus 2027'}
                  </span>
                </div>
              </div>

              <Link to="/explore">
                <Button variant="outline" size="sm" className="w-full">
                  Locate on Floor Plan
                </Button>
              </Link>
            </div>

            {/* Direct Contact Card */}
            <div className="bg-[#121212] border border-white/10 rounded-3xl p-6 shadow-card-dark">
              <h3 className="text-lg font-bold text-white mb-4">Direct Contact</h3>
              <div className="space-y-4 text-xs text-gray-300">
                {exhibitor.email && (
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-[#49f264] flex-shrink-0" />
                    <span className="truncate">{exhibitor.email}</span>
                  </div>
                )}
                {exhibitor.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-[#49f264] flex-shrink-0" />
                    <span>{exhibitor.phone}</span>
                  </div>
                )}
                {exhibitor.country && (
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-[#49f264] flex-shrink-0" />
                    <span>{exhibitor.city ? `${exhibitor.city}, ` : ''}{exhibitor.country}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Appointment Booking Modal */}
      <Modal
        isOpen={isAppointmentModalOpen}
        onClose={() => setIsAppointmentModalOpen(false)}
        title="Schedule B2B Appointment"
        subtitle={`Meet with ${exhibitor.companyName}`}
      >
        <form onSubmit={handleBookAppointment} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Preferred Date
            </label>
            <input
              type="date"
              required
              value={appointmentData.date}
              onChange={(e) => setAppointmentData({ ...appointmentData, date: e.target.value })}
              className="w-full bg-[#181818] text-white text-sm rounded-2xl border border-white/10 p-3.5 outline-none focus:border-[#49f264]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Time Slot
            </label>
            <select
              value={appointmentData.time}
              onChange={(e) => setAppointmentData({ ...appointmentData, time: e.target.value })}
              className="w-full bg-[#181818] text-white text-sm rounded-2xl border border-white/10 p-3.5 outline-none focus:border-[#49f264]"
            >
              <option value="09:30 AM">09:30 AM - 10:00 AM</option>
              <option value="11:00 AM">11:00 AM - 11:30 AM</option>
              <option value="02:00 PM">02:00 PM - 02:30 PM</option>
              <option value="04:00 PM">04:00 PM - 04:30 PM</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Discussion Topic / Agenda
            </label>
            <input
              type="text"
              required
              value={appointmentData.topic}
              onChange={(e) => setAppointmentData({ ...appointmentData, topic: e.target.value })}
              className="w-full bg-[#181818] text-white text-sm rounded-2xl border border-white/10 p-3.5 outline-none focus:border-[#49f264]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Additional Notes (Optional)
            </label>
            <textarea
              rows={3}
              value={appointmentData.notes}
              onChange={(e) => setAppointmentData({ ...appointmentData, notes: e.target.value })}
              placeholder="What questions or requirements would you like to discuss?"
              className="w-full bg-[#181818] text-white text-sm rounded-2xl border border-white/10 p-3.5 outline-none focus:border-[#49f264] resize-none"
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsAppointmentModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Send Request
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExhibitorDetailPage;
