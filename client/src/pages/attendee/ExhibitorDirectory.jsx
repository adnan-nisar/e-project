import React, { useState, useEffect } from 'react';
import { Search, Building2, MessageSquare, MapPin, Globe, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { EXPO_CATEGORIES } from '../../utils/constants';
import useDebounce from '../../hooks/useDebounce';

const INDUSTRIES = [
  ...EXPO_CATEGORIES,
  'Robotics & Automation',
  'Cloud & SaaS',
  'Cybersecurity',
  'Biotech & MedTech',
];

export const ExhibitorDirectory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [industry, setIndustry] = useState('');
  const [exhibitors, setExhibitors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const debouncedSearch = useDebounce(searchTerm, 350);

  useEffect(() => {
    const fetchExhibitors = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (debouncedSearch) params.append('q', debouncedSearch);
        if (industry) params.append('industry', industry);
        const query = params.toString();
        const res = await api.get(`/exhibitors${query ? `?${query}` : ''}`);
        const list = res?.data || res || [];
        setExhibitors(Array.isArray(list) ? list : []);
      } catch (err) {
        setError(err?.message || 'Failed to load exhibitors');
        setExhibitors([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchExhibitors();
  }, [debouncedSearch, industry]);

  return (
    <div className="space-y-6 pb-12">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
          Participating Brands
        </span>
        <h2 className="text-2xl font-black text-white tracking-tight">Exhibitor Directory</h2>
        <p className="text-xs text-[#A0A0A0]">Discover participating companies, view booth locations, and connect</p>
      </div>

      <div className="p-4 bg-[#121212] border border-white/[0.08] rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="w-4 h-4 text-[#A0A0A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search company name or keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#181818] text-white text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          />
        </div>

        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          className="bg-[#181818] text-white text-xs px-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
        >
          <option value="">All Industries</option>
          {INDUSTRIES.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-52 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : exhibitors.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Building2 className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">No Exhibitors Found</h3>
          <p className="text-xs text-[#A0A0A0] mb-6">Try adjusting your search or industry filter.</p>
          {(searchTerm || industry) && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchTerm('');
                setIndustry('');
              }}
            >
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {exhibitors.map((ex) => (
            <div
              key={ex._id}
              className="p-6 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#181818] border border-white/[0.08] flex items-center justify-center overflow-hidden flex-shrink-0">
                    {ex.companyLogo ? (
                      <img src={ex.companyLogo} alt={ex.companyName} className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="w-6 h-6 text-[#49f264]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-white text-base truncate">{ex.companyName}</h4>
                    <span className="text-xs text-[#49f264] font-semibold">{ex.industry || 'Exhibitor'}</span>
                  </div>
                </div>

                <p className="text-xs text-[#A0A0A0] leading-relaxed mb-4 line-clamp-3">
                  {ex.description || 'Participating enterprise exhibitor.'}
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-[#A0A0A0]">
                  {ex.website && (
                    <a
                      href={ex.website}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 hover:text-white transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#49f264]" /> Website
                    </a>
                  )}
                  {ex.boothNumber && (
                    <span className="flex items-center gap-1 font-mono text-white">
                      <MapPin className="w-3.5 h-3.5 text-[#49f264]" /> {ex.boothNumber}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Link to="/attendee/appointments">
                    <Button variant="secondary" size="sm">
                      Book Meeting
                    </Button>
                  </Link>
                  <Link to="/attendee/floor-plan">
                    <Button variant="primary" size="sm" leftIcon={<MessageSquare className="w-3.5 h-3.5" />}>
                      Floor Map
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExhibitorDirectory;
