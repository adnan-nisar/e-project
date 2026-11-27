import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Grid3X3, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { boothService } from '../../services/boothService';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import InputField from '../../components/forms/InputField';
import SelectField from '../../components/forms/SelectField';

export const OrganizerFloorPlan = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState(searchParams.get('expo') || '');
  const [booths, setBooths] = useState([]);
  const [isLoadingExpos, setIsLoadingExpos] = useState(true);
  const [isLoadingBooths, setIsLoadingBooths] = useState(false);

  const [rows, setRows] = useState(5);
  const [cols, setCols] = useState(10);
  const [isGenerating, setIsGenerating] = useState(false);

  const [selectedBooth, setSelectedBooth] = useState(null);
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    const fetchExpos = async () => {
      setIsLoadingExpos(true);
      try {
        let res;
        try {
          res = await api.get('/dashboard/organizer/expos');
        } catch {
          res = await api.get('/expos');
        }
        const list = Array.isArray(res)
          ? res
          : res?.data?.expos || res?.expos || res?.data || [];
        const normalized = Array.isArray(list) ? list : [];
        setExpos(normalized);

        const paramExpo = searchParams.get('expo');
        if (paramExpo) {
          setSelectedExpoId(paramExpo);
        } else if (normalized.length > 0) {
          setSelectedExpoId(normalized[0]._id);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load expos');
      } finally {
        setIsLoadingExpos(false);
      }
    };
    fetchExpos();
  }, []);

  const fetchFloorPlan = async (expoId) => {
    if (!expoId) {
      setBooths([]);
      return;
    }
    setIsLoadingBooths(true);
    try {
      const res = await boothService.getFloorPlan(expoId);
      const list = Array.isArray(res)
        ? res
        : res?.data?.booths || res?.booths || res?.data || [];
      setBooths(Array.isArray(list) ? list : []);
    } catch (err) {
      toast.error(err.message || 'Failed to load floor plan');
      setBooths([]);
    } finally {
      setIsLoadingBooths(false);
    }
  };

  useEffect(() => {
    if (selectedExpoId) {
      fetchFloorPlan(selectedExpoId);
    }
  }, [selectedExpoId]);

  const handleExpoChange = (e) => {
    const nextId = e.target.value;
    setSelectedExpoId(nextId);
    if (nextId) {
      setSearchParams({ expo: nextId });
    } else {
      setSearchParams({});
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedExpoId) {
      toast.error('Please select an expo first');
      return;
    }
    setIsGenerating(true);
    try {
      await boothService.generateFloorPlan(selectedExpoId, {
        rows: Number(rows) || 5,
        cols: Number(cols) || 10,
      });
      toast.success('Floor plan generated');
      fetchFloorPlan(selectedExpoId);
    } catch (err) {
      toast.error(err.message || 'Failed to generate floor plan');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAssignBooth = async () => {
    if (!selectedBooth) return;
    setIsAssigning(true);
    try {
      await boothService.assignBooth(selectedBooth._id, {});
      toast.success(`Booth ${selectedBooth.boothNumber} assigned`);
      setSelectedBooth(null);
      fetchFloorPlan(selectedExpoId);
    } catch (err) {
      toast.error(err.message || 'Failed to assign booth');
    } finally {
      setIsAssigning(false);
    }
  };

  const getBoothStyle = (status) => {
    const normalized = status?.toLowerCase();
    if (normalized === 'available') {
      return 'bg-green-500/20 border-green-500/40 text-green-400';
    }
    if (normalized === 'reserved' || normalized === 'requested') {
      return 'bg-amber-500/20 border-amber-500/40 text-amber-400 cursor-pointer hover:bg-amber-500/30';
    }
    if (normalized === 'occupied') {
      return 'bg-rose-500/20 border-rose-500/40 text-rose-400';
    }
    return 'bg-[#181818] border-white/[0.08] text-[#A0A0A0]';
  };

  const handleBoothClick = (booth) => {
    const normalized = booth.status?.toLowerCase();
    if (normalized === 'reserved' || normalized === 'requested') {
      setSelectedBooth(booth);
    }
  };

  const getExhibitorName = (booth) => {
    if (!booth.exhibitor) return '';
    if (typeof booth.exhibitor === 'string') return booth.exhibitor;
    return booth.exhibitor.companyName || booth.exhibitor.name || '';
  };

  const expoOptions = expos.map((expo) => ({
    value: expo._id,
    label: expo.title,
  }));

  return (
    <div className="space-y-6 pb-12 text-white">
      {/* Header & Expo Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#121212] border border-white/[0.08]">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Floor Plan Manager
          </h1>
          <p className="text-sm text-[#A0A0A0] mt-1">
            Generate exhibition booth grids, monitor occupancy, and confirm booth assignments.
          </p>
        </div>

        <div className="w-full md:w-72">
          <SelectField
            placeholder={isLoadingExpos ? 'Loading expos...' : 'Select an expo'}
            options={expoOptions}
            value={selectedExpoId}
            onChange={handleExpoChange}
            disabled={isLoadingExpos}
          />
        </div>
      </div>

      {/* Generate Floor Plan Panel */}
      <form
        onSubmit={handleGenerate}
        className="p-5 rounded-2xl bg-[#121212] border border-white/[0.08] flex flex-col sm:flex-row sm:items-end gap-4"
      >
        <div className="w-full sm:w-36">
          <InputField
            label="Rows"
            type="number"
            min="1"
            max="50"
            value={rows}
            onChange={(e) => setRows(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-36">
          <InputField
            label="Cols"
            type="number"
            min="1"
            max="50"
            value={cols}
            onChange={(e) => setCols(e.target.value)}
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          size="md"
          leftIcon={<Sparkles className="w-4 h-4" />}
          isLoading={isGenerating}
          disabled={!selectedExpoId}
        >
          Generate
        </Button>
      </form>

      {/* Floor Plan Grid */}
      <div className="p-6 rounded-2xl bg-[#121212] border border-white/[0.08] space-y-5">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-6 text-xs text-[#A0A0A0] pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-green-500/20 border border-green-500/40 inline-block" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-amber-500/20 border border-amber-500/40 inline-block" />
            <span>Reserved</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-rose-500/20 border border-rose-500/40 inline-block" />
            <span>Occupied</span>
          </div>
        </div>

        {isLoadingBooths ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner size="md" text="Loading floor plan..." />
          </div>
        ) : !selectedExpoId ? (
          <div className="py-12 text-center">
            <Grid3X3 className="w-10 h-10 text-[#666666] mx-auto mb-3" />
            <p className="text-sm text-[#A0A0A0]">
              Select an expo to view or generate its floor plan.
            </p>
          </div>
        ) : booths.length === 0 ? (
          <div className="py-12 text-center">
            <Grid3X3 className="w-10 h-10 text-[#666666] mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No booths generated yet</h3>
            <p className="text-sm text-[#A0A0A0] mt-1">
              Use the generator above to create your booth layout.
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {booths.map((booth, idx) => {
              const exhibitorName = getExhibitorName(booth);
              return (
                <motion.div
                  key={booth._id || booth.boothNumber || idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.15, delay: Math.min(idx * 0.01, 0.3) }}
                  onClick={() => handleBoothClick(booth)}
                  className={`min-w-[70px] min-h-[70px] px-2.5 py-2 rounded-xl border flex flex-col items-center justify-between text-center transition-colors ${getBoothStyle(
                    booth.status
                  )}`}
                >
                  <span className="text-xs font-bold">{booth.boothNumber}</span>
                  {booth.status?.toLowerCase() === 'occupied' && exhibitorName && (
                    <span className="text-[10px] leading-tight line-clamp-2 opacity-90">
                      {exhibitorName}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Assign Booth Modal */}
      <Modal
        isOpen={Boolean(selectedBooth)}
        onClose={() => setSelectedBooth(null)}
        title="Assign Booth"
        subtitle={selectedBooth ? `Booth ${selectedBooth.boothNumber}` : ''}
        maxWidth="max-w-md"
      >
        {selectedBooth && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-[#181818] border border-white/[0.08] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Booth Number</span>
                <span className="font-bold text-white">{selectedBooth.boothNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#A0A0A0]">Current Status</span>
                <span className="capitalize text-amber-400 font-medium">
                  {selectedBooth.status}
                </span>
              </div>
              {getExhibitorName(selectedBooth) && (
                <div className="flex justify-between">
                  <span className="text-[#A0A0A0]">Applicant / Exhibitor</span>
                  <span className="font-medium text-white">
                    {getExhibitorName(selectedBooth)}
                  </span>
                </div>
              )}
              {selectedBooth.application?.notes && (
                <div className="pt-2 border-t border-white/[0.08]">
                  <p className="text-xs text-[#666666] mb-1">Application Notes</p>
                  <p className="text-xs text-[#A0A0A0]">{selectedBooth.application.notes}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setSelectedBooth(null)}
                disabled={isAssigning}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleAssignBooth}
                isLoading={isAssigning}
              >
                Confirm Assign
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default OrganizerFloorPlan;
