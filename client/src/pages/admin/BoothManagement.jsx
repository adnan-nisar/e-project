import React, { useState, useEffect, useCallback } from 'react';
import { Grid3X3, Plus, RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { expoService } from '../../services/expoService';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

export const BoothManagement = () => {
  const { user } = useAuth();
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [booths, setBooths] = useState([]);
  const [exhibitors, setExhibitors] = useState([]);
  const [isLoadingExpos, setIsLoadingExpos] = useState(true);
  const [isLoadingBooths, setIsLoadingBooths] = useState(false);
  const [isMutating, setIsMutating] = useState(false);

  // Selected booth modal state
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [selectedExhibitorId, setSelectedExhibitorId] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStatus, setEditStatus] = useState('available');
  const [editNotes, setEditNotes] = useState('');

  // Generate floor plan modal state
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [gridRows, setGridRows] = useState(5);
  const [gridCols, setGridCols] = useState(10);

  const fetchExpos = useCallback(async () => {
    setIsLoadingExpos(true);
    try {
      let expoList = [];
      if (user?.role === 'organizer') {
        try {
          const orgRes = await api.get('/dashboard/organizer/expos');
          const d = orgRes?.data || orgRes;
          expoList = Array.isArray(d) ? d : (Array.isArray(d?.expos) ? d.expos : []);
        } catch {
          const fallbackRes = await expoService.getAllExpos({ limit: 100 });
          const d = fallbackRes?.data || fallbackRes;
          expoList = Array.isArray(d) ? d : [];
        }
      } else {
        const res = await expoService.getAllExpos({ limit: 100 });
        const d = res?.data || res;
        expoList = Array.isArray(d) ? d : [];
      }

      setExpos(expoList);
      if (expoList.length > 0) {
        setSelectedExpoId((prev) => prev || expoList[0]._id);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load expos');
      setExpos([]);
    } finally {
      setIsLoadingExpos(false);
    }
  }, [user?.role]);

  const fetchExhibitors = useCallback(async () => {
    try {
      const res = await api.get('/exhibitors', { params: { limit: 100 } });
      const list = res?.data || res;
      setExhibitors(Array.isArray(list) ? list : []);
    } catch {
      setExhibitors([]);
    }
  }, []);

  const fetchFloorPlan = useCallback(async (expoId) => {
    if (!expoId) {
      setBooths([]);
      return;
    }
    setIsLoadingBooths(true);
    try {
      const res = await api.get(`/booths/floorplan/${expoId}`);
      const list = res?.data || res;
      setBooths(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load floor plan');
      setBooths([]);
    } finally {
      setIsLoadingBooths(false);
    }
  }, []);

  useEffect(() => {
    fetchExpos();
    fetchExhibitors();
  }, [fetchExpos, fetchExhibitors]);

  useEffect(() => {
    if (selectedExpoId) {
      fetchFloorPlan(selectedExpoId);
    }
  }, [selectedExpoId, fetchFloorPlan]);

  const stats = {
    total: booths.length,
    available: booths.filter((b) => b.status === 'available').length,
    reserved: booths.filter((b) => b.status === 'reserved').length,
    occupied: booths.filter((b) => b.status === 'occupied').length,
    maintenance: booths.filter((b) => b.status === 'maintenance').length,
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 hover:border-emerald-400';
      case 'reserved':
        return 'bg-amber-500/20 border-amber-500/50 text-amber-400 hover:border-amber-400';
      case 'occupied':
        return 'bg-rose-500/20 border-rose-500/50 text-rose-400 hover:border-rose-400';
      case 'maintenance':
      default:
        return 'bg-gray-500/20 border-gray-500/50 text-gray-400';
    }
  };

  const openBoothModal = (booth) => {
    setSelectedBooth(booth);
    setSelectedExhibitorId(booth.assignedExhibitor?._id || '');
    setEditPrice(String(booth.price ?? 0));
    setEditStatus(booth.status || 'available');
    setEditNotes(booth.notes || '');
  };

  const handleAssignBooth = async () => {
    if (!selectedBooth) return;
    if (!selectedExhibitorId) {
      toast.error('Please select an exhibitor to assign this booth.');
      return;
    }
    setIsMutating(true);
    try {
      await api.patch(`/booths/${selectedBooth._id}/assign`, {
        exhibitorId: selectedExhibitorId,
      });
      toast.success(`Booth ${selectedBooth.boothNumber} assigned successfully`);
      setSelectedBooth(null);
      await fetchFloorPlan(selectedExpoId);
    } catch (err) {
      toast.error(err.message || 'Failed to assign booth');
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateDetails = async () => {
    if (!selectedBooth) return;
    setIsMutating(true);
    try {
      await api.put(`/booths/${selectedBooth._id}`, {
        status: editStatus,
        price: Number(editPrice) || 0,
        notes: editNotes,
      });
      toast.success(`Booth ${selectedBooth.boothNumber} updated`);
      setSelectedBooth(null);
      await fetchFloorPlan(selectedExpoId);
    } catch (err) {
      toast.error(err.message || 'Failed to update booth');
    } finally {
      setIsMutating(false);
    }
  };

  const handleGenerateFloorPlan = async (e) => {
    e.preventDefault();
    if (!selectedExpoId) {
      toast.error('Select an expo first');
      return;
    }
    setIsMutating(true);
    try {
      const res = await api.post(`/booths/generate/${selectedExpoId}`, {
        rows: Number(gridRows) || 5,
        cols: Number(gridCols) || 10,
      });
      toast.success(res?.message || 'Floor plan generated');
      setIsGenerateOpen(false);
      await fetchFloorPlan(selectedExpoId);
    } catch (err) {
      toast.error(err.message || 'Failed to generate floor plan');
    } finally {
      setIsMutating(false);
    }
  };

  const selectedExpo = expos.find((e) => e._id === selectedExpoId);

  return (
    <div className="space-y-6">
      {/* Header & Expo Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Interactive Floor Plan & Booths</h2>
          <p className="text-xs text-gray-400">Live spatial overview, availability map, and hall assignments</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedExpoId}
            onChange={(e) => setSelectedExpoId(e.target.value)}
            disabled={isLoadingExpos || expos.length === 0}
            className="bg-[#181818] text-white text-xs px-4 py-2.5 rounded-2xl border border-white/10 outline-none focus:border-[#49f264] max-w-xs"
          >
            {expos.length === 0 ? (
              <option value="">No expos available</option>
            ) : (
              expos.map((expo) => (
                <option key={expo._id} value={expo._id}>
                  {expo.title}
                </option>
              ))
            )}
          </select>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => fetchFloorPlan(selectedExpoId)}
            disabled={!selectedExpoId || isLoadingBooths}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isLoadingBooths ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>

          {booths.length === 0 && selectedExpoId && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsGenerateOpen(true)}
              leftIcon={<Plus className="w-3.5 h-3.5" />}
            >
              Generate Floor Plan
            </Button>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-[#121212] border border-white/[0.08] text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Booths</span>
          <p className="text-2xl font-black text-white mt-0.5">{stats.total}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#121212] border border-emerald-500/30 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Available</span>
          <p className="text-2xl font-black text-emerald-400 mt-0.5">{stats.available}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#121212] border border-amber-500/30 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Reserved</span>
          <p className="text-2xl font-black text-amber-400 mt-0.5">{stats.reserved}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#121212] border border-rose-500/30 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400">Occupied</span>
          <p className="text-2xl font-black text-rose-400 mt-0.5">{stats.occupied}</p>
        </div>
        <div className="p-4 rounded-2xl bg-[#121212] border border-gray-500/30 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Maintenance</span>
          <p className="text-2xl font-black text-gray-400 mt-0.5">{stats.maintenance}</p>
        </div>
      </div>

      {/* Interactive Floor Plan Grid View */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#121212] border border-white/[0.08]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">
              {selectedExpo ? `${selectedExpo.title} — Floor Plan` : 'Exhibition Hall Floor Plan'}
            </h3>
            <p className="text-xs text-gray-400">Click any booth node to inspect, update status, or assign an exhibitor</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-3 h-3 rounded-md bg-emerald-500" /> Available
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-3 h-3 rounded-md bg-amber-500" /> Reserved
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-3 h-3 rounded-md bg-rose-500" /> Occupied
            </span>
            <span className="flex items-center gap-1.5 text-gray-400">
              <span className="w-3 h-3 rounded-md bg-gray-500" /> Maintenance
            </span>
          </div>
        </div>

        {/* Floor Map Layout */}
        {isLoadingExpos || isLoadingBooths ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : booths.length === 0 ? (
          <div className="py-16 text-center bg-[#0A0A0A] rounded-2xl border border-white/[0.08] space-y-4">
            <Grid3X3 className="w-10 h-10 text-gray-500 mx-auto opacity-50" />
            <div>
              <p className="text-sm font-semibold text-gray-300">No booths generated for this expo yet</p>
              <p className="text-xs text-gray-500 mt-1">Generate a grid floor plan to start assigning exhibitor booths.</p>
            </div>
            {selectedExpoId && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsGenerateOpen(true)}
                leftIcon={<Plus className="w-4 h-4" />}
              >
                Generate Floor Plan
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-3 p-6 bg-[#0A0A0A] rounded-2xl border border-white/[0.08]">
            {booths.map((booth) => (
              <button
                key={booth._id}
                type="button"
                onClick={() => openBoothModal(booth)}
                className={`p-3 rounded-xl border transition-all text-center flex flex-col justify-between items-center h-24 hover:scale-105 active:scale-95 ${getStatusColor(
                  booth.status
                )}`}
              >
                <span className="text-xs font-black font-mono tracking-tight">{booth.boothNumber}</span>
                <span className="text-[10px] uppercase font-bold truncate max-w-full">
                  {booth.exhibitorName || booth.assignedExhibitor?.companyName || booth.status}
                </span>
                <span className="text-[9px] opacity-75 font-mono">${booth.price}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Booth Details Modal */}
      {selectedBooth && (
        <Modal
          isOpen={!!selectedBooth}
          onClose={() => setSelectedBooth(null)}
          title={`Booth ${selectedBooth.boothNumber}`}
          subtitle={`Size: ${selectedBooth.size || 'Standard'}`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#181818] space-y-2 text-gray-300 border border-white/10">
              <p className="flex justify-between">
                <span>Current Status:</span>
                <span className="font-bold uppercase text-white">{selectedBooth.status}</span>
              </p>
              <p className="flex justify-between">
                <span>Assigned Exhibitor:</span>
                <span className="text-[#49f264] font-semibold">
                  {selectedBooth.exhibitorName ||
                    selectedBooth.assignedExhibitor?.companyName ||
                    selectedBooth.assignedTo?.company ||
                    selectedBooth.assignedTo?.name ||
                    'Unassigned'}
                </span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
                >
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="occupied">Occupied</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                  Price (USD)
                </label>
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Notes
              </label>
              <input
                type="text"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="Optional booth notes..."
                className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
              />
            </div>

            <div className="pt-2 border-t border-white/10">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Assign to Exhibitor
              </label>
              <div className="flex gap-2">
                <select
                  value={selectedExhibitorId}
                  onChange={(e) => setSelectedExhibitorId(e.target.value)}
                  className="flex-1 bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
                >
                  <option value="">Select exhibitor...</option>
                  {exhibitors.map((ex) => (
                    <option key={ex._id} value={ex._id}>
                      {ex.companyName} ({ex.industry || 'General'})
                    </option>
                  ))}
                </select>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAssignBooth}
                  disabled={isMutating || !selectedExhibitorId}
                >
                  Assign
                </Button>
              </div>
            </div>

            <div className="pt-4 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedBooth(null)}>
                Cancel
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleUpdateDetails}
                disabled={isMutating}
              >
                Save Details
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Generate Floor Plan Modal */}
      <Modal
        isOpen={isGenerateOpen}
        onClose={() => setIsGenerateOpen(false)}
        title="Generate Floor Plan"
        subtitle="Create a grid of exhibition booths for this expo"
      >
        <form onSubmit={handleGenerateFloorPlan} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Rows
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={gridRows}
                onChange={(e) => setGridRows(e.target.value)}
                className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">
                Columns
              </label>
              <input
                type="number"
                min={1}
                max={20}
                value={gridCols}
                onChange={(e) => setGridCols(e.target.value)}
                className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/10 outline-none focus:border-[#49f264]"
              />
            </div>
          </div>
          <p className="text-gray-400">
            This will generate {(Number(gridRows) || 0) * (Number(gridCols) || 0)} booths.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsGenerateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" type="submit" disabled={isMutating}>
              {isMutating ? 'Generating...' : 'Generate Grid'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BoothManagement;
