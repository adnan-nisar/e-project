import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  LayoutGrid,
  List,
  SlidersHorizontal,
  RotateCcw,
  X,
  Calendar,
  MapPin,
  Users,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { expoService } from '../../services/expoService';
import { registrationService } from '../../services/registrationService';
import { useAuth } from '../../context/AuthContext';
import { EXPO_CATEGORIES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import useDebounce from '../../hooks/useDebounce';

export const ExplorePage = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || '');
  const [selectedDateRange, setSelectedDateRange] = useState(searchParams.get('dateRange') || '');
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || '');
  const [selectedCountry, setSelectedCountry] = useState(searchParams.get('country') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'upcoming');
  const [viewMode, setViewMode] = useState('grid');

  const [expos, setExpos] = useState([]);
  const [registeredExpoIds, setRegisteredExpoIds] = useState(new Set());
  const [categories, setCategories] = useState(EXPO_CATEGORIES);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const limit = 9;

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const debouncedSearch = useDebounce(searchTerm, 350);

  // Sync category and search from URL query changes
  useEffect(() => {
    const urlCat = searchParams.get('category') || '';
    const urlSearch = searchParams.get('search') || '';
    if (urlCat !== selectedCategory) {
      setSelectedCategory(urlCat);
      setCurrentPage(1);
    }
    if (urlSearch !== searchTerm) {
      setSearchTerm(urlSearch);
      setCurrentPage(1);
    }
  }, [searchParams]);

  // Load attendee's active registrations if signed in
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'attendee') {
      setRegisteredExpoIds(new Set());
      return;
    }
    const fetchMyRegs = async () => {
      try {
        const res = await registrationService.getMyRegistrations();
        const regs = res?.data || res || [];
        const ids = new Set();
        if (Array.isArray(regs)) {
          regs.forEach((r) => {
            const id = r.expo?._id || r.expo;
            if (id && r.status !== 'cancelled') ids.add(String(id));
          });
        }
        setRegisteredExpoIds(ids);
      } catch {
        // Non-blocking
      }
    };
    fetchMyRegs();
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await expoService.getCategories();
        if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setCategories(res.data);
        }
      } catch {
        // Fallback to static constants
      }
    };
    fetchCats();
  }, []);

  const fetchExpos = useCallback(async () => {
    setIsLoading(true);
    setApiError(null);
    try {
      const params = {
        page: currentPage,
        limit,
        sort: sortBy,
      };

      if (debouncedSearch && debouncedSearch.trim()) {
        params.search = debouncedSearch.trim();
      }
      if (selectedCategory && selectedCategory !== 'All') {
        params.category = selectedCategory;
      }
      if (selectedStatus && selectedStatus !== 'all') {
        params.status = selectedStatus;
      }
      if (selectedDateRange && selectedDateRange !== 'all') {
        params.dateRange = selectedDateRange;
      }
      if (selectedCity && selectedCity.trim()) {
        params.city = selectedCity.trim();
      }
      if (selectedCountry && selectedCountry.trim()) {
        params.country = selectedCountry.trim();
      }

      const res = await expoService.getAllExpos(params);
      const dataList = res?.data?.expos || res?.data || [];
      setExpos(Array.isArray(dataList) ? dataList : []);

      if (res?.pagination) {
        setTotalPages(res.pagination.totalPages || 1);
        setTotalRecords(res.pagination.totalRecords || dataList.length);
      } else {
        setTotalPages(1);
        setTotalRecords(Array.isArray(dataList) ? dataList.length : 0);
      }
    } catch (err) {
      setApiError(err.message || 'Unable to connect to expo service');
      setExpos([]);
      setTotalRecords(0);
      setTotalPages(1);
    } finally {
      setIsLoading(false);
    }
  }, [
    debouncedSearch,
    selectedCategory,
    selectedStatus,
    selectedDateRange,
    selectedCity,
    selectedCountry,
    sortBy,
    currentPage,
  ]);

  useEffect(() => {
    fetchExpos();
  }, [fetchExpos]);

  const handleFilterChange = (setter, val) => {
    setter(val);
    setCurrentPage(1);
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    if (cat) {
      setSearchParams({ category: cat });
    } else {
      setSearchParams({});
    }
  };

  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedStatus('');
    setSelectedDateRange('');
    setSelectedCity('');
    setSelectedCountry('');
    setSortBy('upcoming');
    setCurrentPage(1);
    setSearchParams({});
  };

  const hasActiveFilters = useMemo(() => {
    return Boolean(
      searchTerm ||
        selectedCategory ||
        selectedStatus ||
        selectedDateRange ||
        selectedCity ||
        selectedCountry ||
        sortBy !== 'upcoming'
    );
  }, [
    searchTerm,
    selectedCategory,
    selectedStatus,
    selectedDateRange,
    selectedCity,
    selectedCountry,
    sortBy,
  ]);

  const getVenueText = (expo) => {
    if (typeof expo.venue === 'string') return expo.venue;
    if (expo.venue?.city) {
      return expo.venue.country ? `${expo.venue.city}, ${expo.venue.country}` : expo.venue.city;
    }
    return expo.city || 'Global Venue';
  };

  const getRegistrationsCount = (expo) => {
    return (
      expo.registrationsCount ??
      expo.stats?.attendeeCount ??
      expo.attendeeCount ??
      0
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white pt-20 pb-24 selection:bg-[#49f264] selection:text-black">
      {/* Hero with Search Bar */}
      <section className="bg-[#000000] border-b border-white/[0.08] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl mx-auto text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#49f264] mb-4">
              Exhibition Directory
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
              Discover Premier Trade Shows &amp; Expos
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#A0A0A0] max-w-xl mx-auto leading-relaxed">
              Browse upcoming international exhibitions by sector, location, or date.
            </p>

            {/* Search Input */}
            <div className="mt-8 relative max-w-2xl mx-auto">
              <Search className="w-5 h-5 text-[#666666] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search by expo title, category, or city..."
                className="w-full bg-[#121212] text-white text-sm pl-12 pr-10 py-4 rounded-xl border border-white/[0.08] focus:outline-none focus:border-[#49f264] transition-colors placeholder-[#666666]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#A0A0A0] hover:text-white hover:bg-[#181818]"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Filter Pills */}
      <section className="bg-[#0A0A0A] border-b border-white/[0.08] sticky top-[62px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => handleCategorySelect('')}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === ''
                  ? 'bg-[#49f264] text-black'
                  : 'bg-[#121212] text-[#A0A0A0] border border-white/[0.08] hover:text-white hover:border-white/25'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategorySelect(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-[#49f264] text-black'
                      : 'bg-[#121212] text-[#A0A0A0] border border-white/[0.08] hover:text-white hover:border-white/25'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-1">
            <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08] sticky top-36">
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                <div className="flex items-center gap-2 text-white font-semibold text-sm">
                  <SlidersHorizontal className="w-4 h-4 text-[#49f264]" />
                  <span>Filters</span>
                </div>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-xs text-[#A0A0A0] hover:text-white flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>

              <div className="space-y-5 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                    Status
                  </label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => handleFilterChange(setSelectedStatus, e.target.value)}
                    className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none focus:border-[#49f264]"
                  >
                    <option value="">All Statuses</option>
                    <option value="published">Registration Open</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                    Date Range
                  </label>
                  <select
                    value={selectedDateRange}
                    onChange={(e) => handleFilterChange(setSelectedDateRange, e.target.value)}
                    className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none focus:border-[#49f264]"
                  >
                    <option value="">All Dates</option>
                    <option value="today">Today</option>
                    <option value="this_week">This Week</option>
                    <option value="this_month">This Month</option>
                    <option value="upcoming">Upcoming</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    value={selectedCity}
                    onChange={(e) => handleFilterChange(setSelectedCity, e.target.value)}
                    placeholder="e.g. San Francisco, London"
                    className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none focus:border-[#49f264] placeholder-[#666666]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    value={selectedCountry}
                    onChange={(e) => handleFilterChange(setSelectedCountry, e.target.value)}
                    placeholder="e.g. United States, Germany"
                    className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none focus:border-[#49f264] placeholder-[#666666]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => handleFilterChange(setSortBy, e.target.value)}
                    className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none focus:border-[#49f264]"
                  >
                    <option value="upcoming">Upcoming First</option>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="relevant">Most Relevant</option>
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <section className="lg:col-span-3 space-y-6">
            {/* Results Header */}
            <div className="bg-[#121212] border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-xl bg-[#181818] border border-white/[0.08] text-xs font-semibold text-white"
                >
                  <Filter className="w-3.5 h-3.5 text-[#49f264]" />
                  Filters
                </button>
                <span className="text-sm font-semibold text-white">
                  {totalRecords} {totalRecords === 1 ? 'Exhibition' : 'Exhibitions'} Found
                </span>
              </div>

              <div className="flex items-center bg-[#181818] border border-white/[0.08] rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#49f264] text-black'
                      : 'text-[#A0A0A0] hover:text-white'
                  }`}
                  aria-label="Grid layout"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === 'list'
                      ? 'bg-[#49f264] text-black'
                      : 'text-[#A0A0A0] hover:text-white'
                  }`}
                  aria-label="List layout"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl bg-[#121212] border border-white/[0.08] overflow-hidden animate-pulse h-88"
                  >
                    <div className="h-44 bg-[#181818]" />
                    <div className="p-6 space-y-3">
                      <div className="h-4 bg-[#181818] rounded w-1/3" />
                      <div className="h-6 bg-[#181818] rounded w-3/4" />
                      <div className="h-4 bg-[#181818] rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : apiError ? (
              <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  {apiError}
                </span>
                <button
                  type="button"
                  onClick={fetchExpos}
                  className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-white text-xs font-semibold transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : expos.length === 0 ? (
              <div className="py-20 text-center rounded-2xl bg-[#121212] border border-white/[0.08] p-8 space-y-4">
                <Search className="w-10 h-10 text-[#666666] mx-auto" />
                <h3 className="text-xl font-semibold text-white">No Matching Expos Found</h3>
                <p className="text-[#A0A0A0] text-sm max-w-md mx-auto">
                  No exhibitions match your current filters. Try clearing your search or selecting another category.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-6 py-2.5 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e]"
                  >
                    Clear All Filters
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6'
                    : 'space-y-4'
                }
              >
                {expos.map((expo) => {
                  const detailPath = `/explore/${expo.slug || expo._id}`;
                  const coverImg =
                    expo.coverImage ||
                    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80';
                  const regCount = getRegistrationsCount(expo);

                  return (
                    <article
                      key={expo._id}
                      className={`group rounded-2xl bg-[#121212] border border-white/[0.08] hover:border-white/25 overflow-hidden transition-colors flex ${
                        viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col justify-between'
                      }`}
                    >
                      <div
                        className={`relative overflow-hidden bg-[#181818] flex-shrink-0 ${
                          viewMode === 'list' ? 'sm:w-64 h-48 sm:h-auto' : 'h-48 w-full'
                        }`}
                      >
                        <img
                          src={coverImg}
                          alt={expo.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-[#000000] text-[#49f264] border border-white/[0.08]">
                          {expo.category || 'Expo'}
                        </span>
                        {registeredExpoIds.has(String(expo._id)) && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#49f264] text-black">
                            <CheckCircle2 className="w-3 h-3" />
                            Registered
                          </span>
                        )}
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-white tracking-tight mb-2 line-clamp-1 group-hover:text-[#49f264] transition-colors">
                            {expo.title}
                          </h3>
                          <div className="space-y-1.5 text-xs text-[#A0A0A0] mb-4">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5 text-[#666666]" />
                              <span>{formatDate(expo.startDate)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-[#666666]" />
                              <span className="truncate">{getVenueText(expo)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="w-3.5 h-3.5 text-[#666666]" />
                              <span>{regCount.toLocaleString()} Registered</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                          <span className="text-xs text-[#666666] capitalize">
                            {expo.status || 'published'}
                          </span>
                          <Link
                            to={detailPath}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity"
                          >
                            <span>View Details</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6">
                <button
                  type="button"
                  disabled={currentPage <= 1 || isLoading}
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-medium bg-[#121212] border border-white/[0.08] text-white disabled:opacity-40 hover:border-white/25"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous
                </button>

                <div className="flex items-center gap-1.5">
                  {[...Array(totalPages)].map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 rounded-full text-xs font-semibold transition-colors ${
                          currentPage === pageNum
                            ? 'bg-[#49f264] text-black'
                            : 'bg-[#121212] text-[#A0A0A0] border border-white/[0.08] hover:text-white'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={currentPage >= totalPages || isLoading}
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-medium bg-[#121212] border border-white/[0.08] text-white disabled:opacity-40 hover:border-white/25"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        </div>
      </section>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-black/80"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative w-80 max-w-[85vw] h-full bg-[#0A0A0A] border-l border-white/[0.08] p-6 flex flex-col justify-between overflow-y-auto z-10"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-6">
                  <span className="font-semibold text-white text-base">Filter Expos</span>
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-1 text-[#A0A0A0] hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-5 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                      Status
                    </label>
                    <select
                      value={selectedStatus}
                      onChange={(e) => handleFilterChange(setSelectedStatus, e.target.value)}
                      className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none"
                    >
                      <option value="">All Statuses</option>
                      <option value="published">Registration Open</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                      Date Range
                    </label>
                    <select
                      value={selectedDateRange}
                      onChange={(e) => handleFilterChange(setSelectedDateRange, e.target.value)}
                      className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none"
                    >
                      <option value="">All Dates</option>
                      <option value="today">Today</option>
                      <option value="this_week">This Week</option>
                      <option value="this_month">This Month</option>
                      <option value="upcoming">Upcoming</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                      City
                    </label>
                    <input
                      type="text"
                      value={selectedCity}
                      onChange={(e) => handleFilterChange(setSelectedCity, e.target.value)}
                      placeholder="e.g. San Francisco"
                      className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#A0A0A0] mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      value={selectedCountry}
                      onChange={(e) => handleFilterChange(setSelectedCountry, e.target.value)}
                      placeholder="e.g. United States"
                      className="w-full bg-[#181818] text-white rounded-xl border border-white/[0.08] p-3 outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/[0.08] flex gap-2">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="flex-1 py-2.5 rounded-full text-xs font-semibold text-white border border-white/[0.08] bg-[#121212]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex-1 py-2.5 rounded-full text-xs font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e]"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ExplorePage;
