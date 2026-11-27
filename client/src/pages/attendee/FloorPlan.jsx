import React, { useState, useEffect, useCallback } from 'react';
import { Search, Building2, AlertCircle, Grid3X3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const FloorPlan = () => {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [booths, setBooths] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [isLoadingExpos, setIsLoadingExpos] = useState(true);
  const [isLoadingBooths, setIsLoadingBooths] = useState(false);

  useEffect(() => {
    const loadExpos = async () => {
      setIsLoadingExpos(true);
      try {
        const [regRes, expRes] = await Promise.allSettled([
          api.get('/registrations/my'),
          api.get('/expos?status=published'),
        ]);

        const expoMap = new Map();
        if (regRes.status === 'fulfilled') {
          const regs = regRes.value?.data || regRes.value || [];
          if (Array.isArray(regs)) {
            regs.forEach((r) => {
              if (r.expo?._id && r.status !== 'cancelled') {
                expoMap.set(r.expo._id, r.expo);
              }
            });
          }
        }

        if (expoMap.size === 0 && expRes.status === 'fulfilled') {
          const list = expRes.value?.data || expRes.value || [];
          if (Array.isArray(list)) {
            list.forEach((e) => expoMap.set(e._id, e));
          }
        }

        const list = Array.from(expoMap.values());
        setExpos(list);
        if (list.length > 0) setSelectedExpoId(list[0]._id);
      } catch {
        toast.error('Failed to load expos');
      } finally {
        setIsLoadingExpos(false);
      }
    };
    loadExpos();
  }, []);

  const fetchFloorPlan = useCallback(async (expoId) => {
    if (!expoId) return;
    setIsLoadingBooths(true);
    setSelectedBooth(null);
    try {
      const res = await api.get(`/booths/floorplan/${expoId}`);
      const list = res?.data?.booths || res?.data || res || [];
      const safe = Array.isArray(list) ? list : [];
      setBooths(safe);
      const firstOccupied = safe.find((b) => b.status === 'occupied' || b.exhibitor);
      if (firstOccupied) setSelectedBooth(firstOccupied);
    } catch {
      setBooths([]);
    } finally {
      setIsLoadingBooths(false);
    }
  }, []);

  useEffect(() => {
    if (selectedExpoId) {
      fetchFloorPlan(selectedExpoId);
    }
  }, [selectedExpoId, fetchFloorPlan]);

  const getExhibitorName = (b) =>
    b.exhibitor?.companyName || b.exhibitorName || (typeof b.exhibitor === 'string' ? b.exhibitor : null);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Venue Navigation
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">Interactive Exhibition Floor Plan</h2>
          <p className="text-xs text-[#A0A0A0]">Select a registered expo and click an occupied booth to view exhibitor details</p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          {expos.length > 0 && (
            <select
              value={selectedExpoId}
              onChange={(e) => setSelectedExpoId(e.target.value)}
              className="bg-[#121212] text-white text-xs px-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            >
              {expos.map((ex) => (
                <option key={ex._id} value={ex._id}>
                  {ex.title}
                </option>
              ))}
            </select>
          )}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#A0A0A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search exhibitor or booth..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#121212] text-white text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Floor Plan Grid */}
        <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08] mb-6">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Grid3X3 className="w-4 h-4 text-[#49f264]" /> Floor Layout
            </span>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-[#49f264]">
                <span className="w-3 h-3 rounded bg-[#49f264]" /> Occupied
              </span>
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-3 h-3 rounded bg-amber-500" /> Reserved
              </span>
              <span className="flex items-center gap-1.5 text-[#A0A0A0]">
                <span className="w-3 h-3 rounded bg-white/10" /> Available
              </span>
            </div>
          </div>

          {isLoadingExpos || isLoadingBooths ? (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="h-24 rounded-2xl bg-[#181818] animate-pulse" />
              ))}
            </div>
          ) : booths.length === 0 ? (
            <div className="py-16 text-center text-xs text-[#A0A0A0]">
              <AlertCircle className="w-10 h-10 text-[#A0A0A0] mx-auto mb-3" />
              <p className="text-sm font-bold text-white mb-1">Floor plan not available</p>
              <p>No booths have been published for this expo yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 p-4 sm:p-6 bg-[#181818] rounded-2xl border border-white/[0.08]">
              {booths.map((b) => {
                const exName = getExhibitorName(b);
                const isOccupied = b.status === 'occupied' || Boolean(exName);
                const isReserved = b.status === 'reserved';
                const isSelected = selectedBooth?._id === b._id;
                const matchesSearch =
                  searchTerm.trim() &&
                  ((exName && exName.toLowerCase().includes(searchTerm.toLowerCase())) ||
                    (b.boothNumber || '').toLowerCase().includes(searchTerm.toLowerCase()));

                return (
                  <button
                    key={b._id}
                    type="button"
                    onClick={() => setSelectedBooth(b)}
                    className={`p-3 rounded-2xl border transition-all text-center flex flex-col justify-between items-center h-24 ${
                      isSelected
                        ? 'ring-2 ring-[#49f264] border-[#49f264] bg-[#49f264]/20 scale-105'
                        : matchesSearch
                        ? 'ring-2 ring-white border-white bg-white/15'
                        : isOccupied
                        ? 'bg-[#49f264]/15 border-[#49f264]/40 text-white hover:border-[#49f264]'
                        : isReserved
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                        : 'bg-[#121212] border-white/[0.08] text-[#A0A0A0] hover:border-white/20'
                    }`}
                  >
                    <span className="text-xs font-mono font-bold">{b.boothNumber}</span>
                    <span className="text-[10px] font-semibold truncate max-w-full">
                      {exName || b.status}
                    </span>
                    <span className="text-[9px] uppercase font-bold text-[#49f264]">
                      {b.size || 'medium'}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Booth Exhibitor Card */}
        <div className="lg:col-span-4 p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08] sticky top-28">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-4">
            <h3 className="font-bold text-white text-base">Booth Details</h3>
            {selectedBooth && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono bg-[#49f264]/15 text-[#49f264]">
                {selectedBooth.boothNumber}
              </span>
            )}
          </div>

          {!selectedBooth ? (
            <div className="py-10 text-center text-xs text-[#A0A0A0]">
              Click any booth on the floor grid to inspect its exhibitor details.
            </div>
          ) : getExhibitorName(selectedBooth) ? (
            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#181818] border border-white/[0.08] flex items-center justify-center text-[#49f264] overflow-hidden flex-shrink-0">
                  {selectedBooth.exhibitor?.companyLogo ? (
                    <img
                      src={selectedBooth.exhibitor.companyLogo}
                      alt={getExhibitorName(selectedBooth)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-sm truncate">{getExhibitorName(selectedBooth)}</h4>
                  <span className="text-xs text-[#49f264] font-semibold">
                    {selectedBooth.exhibitor?.industry || 'Exhibitor'}
                  </span>
                </div>
              </div>

              {selectedBooth.exhibitor?.description && (
                <p className="text-[#A0A0A0] leading-relaxed">{selectedBooth.exhibitor.description}</p>
              )}

              <div className="p-4 rounded-2xl bg-[#181818] space-y-2 border border-white/[0.08]">
                <p className="flex justify-between">
                  <span className="text-[#A0A0A0]">Booth Number:</span>
                  <strong className="text-white font-mono">{selectedBooth.boothNumber}</strong>
                </p>
                <p className="flex justify-between">
                  <span className="text-[#A0A0A0]">Booth Size:</span>
                  <strong className="text-white capitalize">{selectedBooth.size || 'medium'}</strong>
                </p>
                <p className="flex justify-between">
                  <span className="text-[#A0A0A0]">Status:</span>
                  <strong className="text-[#49f264] capitalize">{selectedBooth.status}</strong>
                </p>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <Link to="/attendee/appointments">
                  <Button variant="primary" size="sm" className="w-full">
                    Book Meeting
                  </Button>
                </Link>
                <Link to="/attendee/exhibitors">
                  <Button variant="secondary" size="sm" className="w-full">
                    View Exhibitor Directory
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-[#A0A0A0] space-y-2">
              <p className="text-white font-bold">Booth {selectedBooth.boothNumber}</p>
              <p className="capitalize">Status: {selectedBooth.status}</p>
              <p>No exhibitor is currently assigned to this booth.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FloorPlan;
