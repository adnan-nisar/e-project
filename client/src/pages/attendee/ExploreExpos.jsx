import React, { useState, useEffect, useMemo } from 'react';
import { Search, Calendar, MapPin, Ticket, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { expoService } from '../../services/expoService';
import api from '../../services/api';
import { EXPO_CATEGORIES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import useDebounce from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

export const ExploreExpos = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedDateRange, setSelectedDateRange] = useState('');
  const [sortBy, setSortBy] = useState('upcoming');
  const [expos, setExpos] = useState([]);
  const [registeredExpoIds, setRegisteredExpoIds] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [ticketTier, setTicketTier] = useState('free');
  const [isRegistering, setIsRegistering] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 350);
  const debouncedCity = useDebounce(selectedCity, 350);

  const fetchExposAndRegs = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = { sort: sortBy, limit: 24 };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCategory) params.category = selectedCategory;
      if (debouncedCity) params.city = debouncedCity;
      if (selectedDateRange) params.dateRange = selectedDateRange;

      const [exposRes, regsRes] = await Promise.allSettled([
        expoService.getAllExpos(params),
        api.get('/registrations/my'),
      ]);

      if (exposRes.status === 'fulfilled') {
        const list = exposRes.value?.data || exposRes.value || [];
        setExpos(Array.isArray(list) ? list : []);
      } else {
        setError(exposRes.reason?.message || 'Failed to load expos from server');
        setExpos([]);
      }

      if (regsRes.status === 'fulfilled') {
        const regs = regsRes.value?.data || regsRes.value || [];
        const ids = new Set();
        if (Array.isArray(regs)) {
          regs.forEach((r) => {
            const id = r.expo?._id || r.expo;
            if (id && r.status !== 'cancelled') ids.add(String(id));
          });
        }
        setRegisteredExpoIds(ids);
      }
    } catch (err) {
      setError(err?.message || 'Failed to load expos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExposAndRegs();
  }, [debouncedSearch, selectedCategory, debouncedCity, selectedDateRange, sortBy]);

  const handleRegister = async () => {
    if (!selectedExpo) return;
    setIsRegistering(true);
    try {
      await api.post(`/registrations/expo/${selectedExpo._id}`, { ticketTier });
      toast.success(`Pass confirmed for ${selectedExpo.title}`);
      setRegisteredExpoIds((prev) => new Set([...prev, String(selectedExpo._id)]));
      setSelectedExpo(null);
    } catch (err) {
      toast.error(err?.message || 'Registration failed');
    } finally {
      setIsRegistering(false);
    }
  };

  const filteredExpos = expos;

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08] flex flex-col gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Attendee Discovery
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Explore Live Exhibitions
          </h1>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1 max-w-xl">
            Discover upcoming industry summits, keynote agendas, and trade conventions open for visitor registration.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
          <div className="relative">
            <Search className="w-4 h-4 text-[#A0A0A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search expos, topics..."
              className="w-full bg-[#181818] text-white text-xs pl-10 pr-4 py-3 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-[#181818] text-white text-xs px-4 py-3 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            <option value="">All Categories</option>
            {EXPO_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            placeholder="Filter by city..."
            className="bg-[#181818] text-white text-xs px-4 py-3 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          />

          <div className="flex gap-2">
            <select
              value={selectedDateRange}
              onChange={(e) => setSelectedDateRange(e.target.value)}
              className="flex-1 bg-[#181818] text-white text-xs px-3 py-3 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            >
              <option value="">Any Date</option>
              <option value="upcoming">Upcoming</option>
              <option value="this_week">This Week</option>
              <option value="this_month">This Month</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 bg-[#181818] text-white text-xs px-3 py-3 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            >
              <option value="upcoming">Upcoming</option>
              <option value="newest">Newest</option>
              <option value="relevant">Relevant</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid Display */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 rounded-2xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center justify-between gap-4">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </span>
          <Button variant="secondary" size="sm" onClick={fetchExposAndRegs}>
            Retry
          </Button>
        </div>
      ) : filteredExpos.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-[#121212] border border-white/[0.08] p-8">
          <p className="text-xl font-bold text-white mb-2">No exhibitions found</p>
          <p className="text-xs text-[#A0A0A0] mb-6">Try clearing your search or category filter.</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
              setSelectedCity('');
              setSelectedDateRange('');
              setSortBy('upcoming');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExpos.map((expo) => {
            const loc =
              typeof expo.venue === 'string'
                ? expo.venue
                : expo.venue?.city
                ? `${expo.venue.city}${expo.venue.country ? `, ${expo.venue.country}` : ''}`
                : expo.city || 'Global';
            const isRegistered = registeredExpoIds.has(String(expo._id));

            return (
              <div
                key={expo._id}
                className="rounded-3xl bg-[#121212] border border-white/[0.08] overflow-hidden hover:border-[#49f264]/40 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-[#181818]">
                    <img
                      src={
                        expo.coverImage ||
                        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80'
                      }
                      alt={expo.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold bg-[#49f264] text-black">
                      {expo.category || 'Expo'}
                    </span>
                    {isRegistered && (
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold bg-[#49f264]/20 text-[#49f264] border border-[#49f264]/40">
                        Registered
                      </span>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-[#49f264] font-semibold mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDate(expo.startDate)}</span>
                      <span>-</span>
                      <MapPin className="w-3.5 h-3.5" />
                      <span className="truncate">{loc}</span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-1">{expo.title}</h3>
                    <p className="text-xs text-[#A0A0A0] line-clamp-2 leading-relaxed">
                      {expo.shortDescription || expo.description}
                    </p>
                  </div>
                </div>

                <div className="p-6 pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                  <Link
                    to={`/explore/${expo.slug || expo._id}`}
                    className="text-xs font-semibold text-[#A0A0A0] hover:text-white transition-colors"
                  >
                    View Details
                  </Link>
                  {isRegistered ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-[#49f264]" />}
                    >
                      Registered
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setSelectedExpo(expo)}
                      leftIcon={<Ticket className="w-3.5 h-3.5" />}
                    >
                      Register
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Registration Modal */}
      {selectedExpo && (
        <Modal
          isOpen={Boolean(selectedExpo)}
          onClose={() => setSelectedExpo(null)}
          title="Reserve Delegate Pass"
          subtitle={selectedExpo.title}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#A0A0A0]">
              Confirm your admission pass for <strong className="text-white">{selectedExpo.title}</strong>.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
                Pass Tier
              </label>
              <select
                value={ticketTier}
                onChange={(e) => setTicketTier(e.target.value)}
                className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
              >
                <option value="free">Standard Visitor Pass (Free)</option>
                <option value="standard">Standard Delegate Pass</option>
                <option value="vip">VIP All-Access Pass</option>
                <option value="paid">Executive & Workshops Pass</option>
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-[#181818] border border-white/[0.08] space-y-2 text-xs text-gray-300">
              <p className="flex justify-between">
                <span>Location:</span>
                <strong className="text-white">
                  {typeof selectedExpo.venue === 'string' ? selectedExpo.venue : selectedExpo.venue?.city || 'Global Hall'}
                </strong>
              </p>
              <p className="flex justify-between">
                <span>Start Date:</span>
                <strong className="text-white">{formatDate(selectedExpo.startDate)}</strong>
              </p>
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setSelectedExpo(null)}>
                Cancel
              </Button>
              <Button variant="primary" isLoading={isRegistering} onClick={handleRegister}>
                Confirm Registration
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExploreExpos;
