import React, { useState, useEffect, useMemo } from 'react';
import { Search, Calendar, MapPin, Building2, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { expoService } from '../../services/expoService';
import api from '../../services/api';
import { EXPO_CATEGORIES } from '../../utils/constants';
import { formatDate, getStatusBadgeClass } from '../../utils/formatters';
import useDebounce from '../../hooks/useDebounce';
import toast from 'react-hot-toast';

export const BrowseExpos = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [expos, setExpos] = useState([]);
  const [myAppsMap, setMyAppsMap] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [boothSize, setBoothSize] = useState('Standard (10x10)');
  const [companyName, setCompanyName] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 350);

  const fetchExposAndApps = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = { status: 'published' };
      if (debouncedSearch) params.search = debouncedSearch;
      if (selectedCategory) params.category = selectedCategory;

      const [exposRes, appsRes, meRes] = await Promise.allSettled([
        expoService.getAllExpos(params),
        api.get('/exhibitors/me/applications').catch(() => api.get('/applications/my')),
        api.get('/exhibitors/me'),
      ]);

      if (exposRes.status === 'fulfilled') {
        const list = exposRes.value?.data || exposRes.value || [];
        setExpos(Array.isArray(list) ? list : []);
      } else {
        setError('Failed to load published expos');
      }

      if (appsRes.status === 'fulfilled') {
        const appList = appsRes.value?.data?.applications || appsRes.value?.data || appsRes.value || [];
        const map = {};
        if (Array.isArray(appList)) {
          appList.forEach((a) => {
            const expoId = a.expo?._id || a.expo;
            if (expoId) map[expoId] = a.status || 'pending';
          });
        }
        setMyAppsMap(map);
      }

      if (meRes.status === 'fulfilled') {
        const profile = meRes.value?.data || meRes.value;
        if (profile?.companyName) {
          setCompanyName((prev) => prev || profile.companyName);
        }
      }
    } catch (err) {
      setError(err?.message || 'Failed to load expos');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExposAndApps();
  }, [debouncedSearch, selectedCategory]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!selectedExpo) return;
    if (!companyName.trim() || !notes.trim()) {
      toast.error('Please enter your company name and exhibit summary');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/applications', {
        expoId: selectedExpo._id,
        companyName: companyName.trim(),
        boothPreference: boothSize,
        boothPreferences: [boothSize],
        description: notes.trim(),
      });
      toast.success('Exhibitor application submitted to organizers');
      setMyAppsMap((prev) => ({ ...prev, [selectedExpo._id]: 'pending' }));
      setSelectedExpo(null);
      setNotes('');
    } catch (err) {
      toast.error(err?.message || 'Application submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredExpos = useMemo(() => {
    return expos.filter((expo) => {
      if (selectedCategory && expo.category !== selectedCategory) return false;
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        const title = (expo.title || '').toLowerCase();
        const city = (expo.venue?.city || expo.city || '').toLowerCase();
        return title.includes(q) || city.includes(q);
      }
      return true;
    });
  }, [expos, selectedCategory, debouncedSearch]);

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Filters */}
      <div className="p-8 rounded-3xl bg-[#121212] border border-white/[0.08] space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
              Exhibition Marketplace
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Browse Published Expos
            </h1>
            <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1 max-w-xl">
              Discover upcoming trade shows and submit your exhibitor application for booth allocation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#A0A0A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search expos by title or city..."
                className="w-full bg-[#181818] text-white text-xs pl-10 pr-4 py-3 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#181818] text-white text-xs px-4 py-3 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            >
              <option value="">All Categories</option>
              {EXPO_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {error}
          </span>
        </div>
      )}

      {/* Grid Display */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-96 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : filteredExpos.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <p className="text-xl font-bold text-white mb-2">No expos available</p>
          <p className="text-xs text-[#A0A0A0] mb-6">Try clearing your search or category filter.</p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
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
            const existingStatus = myAppsMap[expo._id];
            const alreadyApplied = Boolean(existingStatus);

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
                    {alreadyApplied && (
                      <span
                        className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase ${getStatusBadgeClass(
                          existingStatus
                        )}`}
                      >
                        Applied: {existingStatus}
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
                    Details
                  </Link>
                  {alreadyApplied ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled
                      leftIcon={<CheckCircle2 className="w-3.5 h-3.5 text-[#49f264]" />}
                    >
                      {existingStatus === 'approved' ? 'Approved' : existingStatus === 'rejected' ? 'Rejected' : 'Applied'}
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setSelectedExpo(expo)}
                      leftIcon={<Building2 className="w-3.5 h-3.5" />}
                    >
                      Apply for Booth
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Application Modal */}
      {selectedExpo && (
        <Modal
          isOpen={Boolean(selectedExpo)}
          onClose={() => setSelectedExpo(null)}
          title="Submit Booth Application"
          subtitle={selectedExpo.title}
        >
          <form onSubmit={handleApply} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
                Company Name
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. NovaTech Solutions Ltd"
                className="w-full bg-[#181818] text-white text-sm rounded-2xl border border-white/[0.08] p-3.5 outline-none focus:border-[#49f264]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
                Desired Booth Size
              </label>
              <select
                value={boothSize}
                onChange={(e) => setBoothSize(e.target.value)}
                className="w-full bg-[#181818] text-white text-sm rounded-2xl border border-white/[0.08] p-3.5 outline-none focus:border-[#49f264]"
              >
                <option value="Standard (10x10)">Standard Booth (10ft x 10ft)</option>
                <option value="Medium (10x20)">Medium Double (10ft x 20ft)</option>
                <option value="Large (20x20)">Large Island (20ft x 20ft)</option>
                <option value="Executive Pavilion">Executive Pavilion (30ft x 30ft)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
                Company Summary & Product Focus
              </label>
              <textarea
                rows={3}
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Briefly describe what your organization will exhibit..."
                className="w-full bg-[#181818] text-white text-sm rounded-2xl border border-white/[0.08] p-3.5 outline-none focus:border-[#49f264] resize-none"
              />
            </div>

            <div className="pt-4 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={() => setSelectedExpo(null)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" isLoading={isSubmitting}>
                Submit Application
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default BrowseExpos;
