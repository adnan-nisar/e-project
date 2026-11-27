import React, { useState, useEffect, useCallback } from 'react';
import { Grid3X3, Lock, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export const BoothSelection = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [booths, setBooths] = useState([]);
  const [myExhibitorId, setMyExhibitorId] = useState(null);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [isLoadingExpos, setIsLoadingExpos] = useState(true);
  const [isLoadingBooths, setIsLoadingBooths] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      setIsLoadingExpos(true);
      try {
        const [appsRes, exposRes, meRes] = await Promise.allSettled([
          api.get('/exhibitors/me/applications').catch(() => api.get('/applications/my')),
          api.get('/expos?status=published'),
          api.get('/exhibitors/me'),
        ]);

        if (meRes.status === 'fulfilled') {
          const me = meRes.value?.data || meRes.value;
          if (me?._id) setMyExhibitorId(me._id);
        }

        const expoMap = new Map();
        if (appsRes.status === 'fulfilled') {
          const appList = appsRes.value?.data?.applications || appsRes.value?.data || appsRes.value || [];
          if (Array.isArray(appList)) {
            appList.forEach((a) => {
              if (a.expo?._id && a.status === 'approved') {
                expoMap.set(a.expo._id, a.expo);
              }
            });
          }
        }

        if (expoMap.size === 0 && exposRes.status === 'fulfilled') {
          const expList = exposRes.value?.data || exposRes.value || [];
          if (Array.isArray(expList)) {
            expList.forEach((e) => expoMap.set(e._id, e));
          }
        }

        const list = Array.from(expoMap.values());
        setExpos(list);
        if (list.length > 0) {
          setSelectedExpoId(list[0]._id);
        }
      } catch {
        toast.error('Failed to load expos');
      } finally {
        setIsLoadingExpos(false);
      }
    };
    loadInitial();
  }, []);

  const fetchFloorPlan = useCallback(async (expoId) => {
    if (!expoId) return;
    setIsLoadingBooths(true);
    try {
      const res = await api.get(`/booths/floorplan/${expoId}`);
      const list = res?.data?.booths || res?.data || res || [];
      setBooths(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err?.message || 'Failed to load floor plan');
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

  useEffect(() => {
    if (!socket) return;
    const handleBoothUpdate = () => {
      if (selectedExpoId) fetchFloorPlan(selectedExpoId);
    };
    socket.on('boothAssigned', handleBoothUpdate);
    return () => socket.off('boothAssigned', handleBoothUpdate);
  }, [socket, selectedExpoId, fetchFloorPlan]);

  const isOwnBooth = (booth) => {
    const assignedUserId = booth.exhibitor?.user?._id || booth.exhibitor?.user || booth.assignedToUser;
    const assignedExhibitorId = booth.exhibitor?._id || booth.exhibitorId || booth.assignedTo;
    const requestedByMe = booth.requestedBy === user?._id || booth.requestedBy?._id === user?._id;
    return (
      requestedByMe ||
      (user?._id && assignedUserId === user._id) ||
      (myExhibitorId && assignedExhibitorId === myExhibitorId)
    );
  };

  const handleRequestBooth = async () => {
    if (!selectedBooth) return;
    setIsRequesting(true);
    try {
      await api.post(`/booths/${selectedBooth._id}/request`, { expoId: selectedExpoId });
      toast.success(`Booth ${selectedBooth.boothNumber} requested successfully`);
      setSelectedBooth(null);
      await fetchFloorPlan(selectedExpoId);
    } catch (err) {
      toast.error(err?.message || 'Failed to request booth');
    } finally {
      setIsRequesting(false);
    }
  };

  const getBoothStyle = (booth) => {
    if (isOwnBooth(booth)) {
      return 'bg-[#49f264]/20 border-[#49f264] text-[#49f264] ring-2 ring-[#49f264]/50';
    }
    switch ((booth.status || '').toLowerCase()) {
      case 'available':
        return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:border-[#49f264] hover:scale-105 cursor-pointer';
      case 'reserved':
        return 'bg-amber-500/15 border-amber-500/40 text-amber-300 cursor-not-allowed opacity-85';
      case 'occupied':
      default:
        return 'bg-rose-500/15 border-rose-500/40 text-rose-300 cursor-not-allowed opacity-75';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Floor Plan Allocation
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">Interactive Booth Selection</h2>
          <p className="text-xs text-[#A0A0A0]">
            Select an available booth on the convention floor plan to submit a booth request.
          </p>
        </div>

        <div className="flex items-center gap-3">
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
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchFloorPlan(selectedExpoId)}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Legend Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#121212] border border-white/[0.08] text-xs">
        <span className="text-[#A0A0A0] font-semibold flex items-center gap-2">
          <Grid3X3 className="w-4 h-4 text-[#49f264]" /> Exhibition Floor Grid
        </span>
        <div className="flex flex-wrap items-center gap-5">
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-3 h-3 rounded bg-emerald-500" /> Available
          </span>
          <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
            <span className="w-3 h-3 rounded bg-amber-500" /> Reserved
          </span>
          <span className="flex items-center gap-1.5 text-rose-400 font-semibold">
            <span className="w-3 h-3 rounded bg-rose-500" /> Occupied
          </span>
          <span className="flex items-center gap-1.5 text-[#49f264] font-bold">
            <span className="w-3 h-3 rounded bg-[#49f264]" /> Your Booth
          </span>
        </div>
      </div>

      {/* Floor Grid */}
      <div className="p-6 sm:p-8 rounded-3xl bg-[#121212] border border-white/[0.08]">
        {isLoadingExpos || isLoadingBooths ? (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3.5">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-[#181818] animate-pulse" />
            ))}
          </div>
        ) : booths.length === 0 ? (
          <div className="py-16 text-center text-xs text-[#A0A0A0]">
            <AlertCircle className="w-10 h-10 text-[#A0A0A0] mx-auto mb-3" />
            <p className="text-sm font-bold text-white mb-1">No floor plan generated yet</p>
            <p>The organizer has not published booth slots for this expo yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-3.5 p-4 sm:p-6 bg-[#181818] rounded-2xl border border-white/[0.08]">
            {booths.map((booth) => {
              const isAvail = booth.status === 'available';
              const mine = isOwnBooth(booth);

              return (
                <button
                  key={booth._id}
                  type="button"
                  disabled={!isAvail}
                  onClick={() => isAvail && setSelectedBooth(booth)}
                  className={`p-3 rounded-2xl border transition-all text-center flex flex-col justify-between items-center h-24 ${getBoothStyle(
                    booth
                  )}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-mono font-black">{booth.boothNumber}</span>
                    {mine ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#49f264]" />
                    ) : !isAvail ? (
                      <Lock className="w-3 h-3 opacity-70" />
                    ) : null}
                  </div>
                  <span className="text-[10px] font-bold uppercase truncate max-w-full">
                    {mine ? 'Yours' : booth.size || 'medium'}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-white">
                    {booth.price ? `$${booth.price}` : booth.status}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Request Confirmation Modal */}
      {selectedBooth && (
        <Modal
          isOpen={Boolean(selectedBooth)}
          onClose={() => setSelectedBooth(null)}
          title={`Request Booth ${selectedBooth.boothNumber}`}
          subtitle={`Size: ${(selectedBooth.size || 'medium').toUpperCase()}`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#181818] space-y-2.5 text-gray-300 border border-white/[0.08]">
              <p className="flex justify-between">
                <span>Booth Number:</span>
                <strong className="text-white font-mono">{selectedBooth.boothNumber}</strong>
              </p>
              <p className="flex justify-between">
                <span>Category / Size:</span>
                <strong className="text-white capitalize">{selectedBooth.size || 'medium'}</strong>
              </p>
              {selectedBooth.position && (
                <p className="flex justify-between">
                  <span>Grid Position:</span>
                  <strong className="text-white font-mono">
                    Row {selectedBooth.position.row}, Col {selectedBooth.position.col}
                  </strong>
                </p>
              )}
              {selectedBooth.price !== undefined && (
                <p className="flex justify-between pt-2 border-t border-white/[0.08]">
                  <span className="text-sm font-bold text-white">Booth Fee:</span>
                  <span className="text-base font-black text-[#49f264] font-mono">
                    ${selectedBooth.price} USD
                  </span>
                </p>
              )}
            </div>

            <p className="text-[#A0A0A0] leading-relaxed">
              Submitting this request reserves Booth {selectedBooth.boothNumber} for organizer confirmation.
            </p>

            <div className="pt-4 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setSelectedBooth(null)}>
                Cancel
              </Button>
              <Button variant="primary" isLoading={isRequesting} onClick={handleRequestBooth}>
                Confirm Booth Request
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default BoothSelection;
