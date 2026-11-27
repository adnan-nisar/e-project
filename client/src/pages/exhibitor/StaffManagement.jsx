import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import InputField from '../../components/forms/InputField';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    email: '',
    badgeType: 'Full Booth Access',
  });

  const fetchStaff = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get('/exhibitors/me/staff');
      const list = res?.data?.staff || res?.data || res || [];
      setStaff(Array.isArray(list) ? list : []);
    } catch (err) {
      if (err?.status === 404) {
        setStaff([]);
      } else {
        setError(err?.message || 'Failed to load staff members');
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error('Name and email are required');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await api.post('/exhibitors/me/staff', formData);
      const added = res?.data || res;
      if (Array.isArray(added)) {
        setStaff(added);
      } else if (added?._id) {
        setStaff((prev) => [added, ...prev]);
      } else {
        await fetchStaff();
      }
      toast.success(`Staff pass issued for ${formData.email}`);
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err?.message || 'Failed to add staff member');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async (staffId) => {
    try {
      await api.delete(`/exhibitors/me/staff/${staffId}`);
      setStaff((prev) => prev.filter((s) => s._id !== staffId));
      toast.success('Staff member removed');
    } catch (err) {
      toast.error(err?.message || 'Failed to remove staff member');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            Booth Personnel
          </span>
          <h2 className="text-2xl font-black text-white tracking-tight">Staff & Credential Management</h2>
          <p className="text-xs text-[#A0A0A0]">Issue exhibitor floor credentials and assign booth delegates</p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => {
            setFormData({ name: '', role: '', email: '', badgeType: 'Full Booth Access' });
            setIsModalOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Staff Member
        </Button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-44 rounded-3xl bg-[#121212] border border-white/[0.08] animate-pulse" />
          ))}
        </div>
      ) : staff.length === 0 ? (
        <div className="py-20 text-center rounded-3xl bg-[#121212] border border-white/[0.08] p-8">
          <Users className="w-12 h-12 text-[#A0A0A0] mx-auto mb-3" />
          <h3 className="text-xl font-bold text-white mb-2">No Staff Members Added</h3>
          <p className="text-xs text-[#A0A0A0] max-w-md mx-auto mb-6">
            Add team members who will represent your company at the exhibition booth.
          </p>
          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setFormData({ name: '', role: '', email: '', badgeType: 'Full Booth Access' });
              setIsModalOpen(true);
            }}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Add First Staff Member
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {staff.map((s) => (
            <div
              key={s._id}
              className="p-6 rounded-3xl bg-[#121212] border border-white/[0.08] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-2xl bg-[#49f264]/15 border border-[#49f264]/30 flex items-center justify-center font-bold text-[#49f264] text-sm">
                    {(s.name || 'S').charAt(0).toUpperCase()}
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#49f264]/10 text-[#49f264] border border-[#49f264]/20 uppercase">
                    {s.badgeType || 'Booth Staff'}
                  </span>
                </div>

                <h4 className="font-bold text-white text-base">{s.name}</h4>
                <p className="text-xs text-[#49f264] font-semibold">{s.role || 'Representative'}</p>
                <p className="text-xs text-[#A0A0A0] mt-2 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> {s.email}
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between mt-6">
                <span className="text-[11px] text-[#49f264] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active Credential
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(s._id)}
                  className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                  title="Remove staff"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Booth Staff Member"
        subtitle="Assign exhibitor credentials to a team delegate"
      >
        <form onSubmit={handleAddStaff} className="space-y-4">
          <InputField
            label="Full Name"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Alex Henderson"
          />

          <InputField
            label="Role / Title"
            required
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            placeholder="e.g. Technical Sales Lead"
          />

          <InputField
            label="Business Email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="alex@company.com"
          />

          <div>
            <label className="block text-xs font-semibold uppercase text-gray-300 mb-2">
              Badge Access Tier
            </label>
            <select
              value={formData.badgeType}
              onChange={(e) => setFormData({ ...formData, badgeType: e.target.value })}
              className="w-full bg-[#181818] text-white text-xs p-3.5 rounded-2xl border border-white/[0.08] outline-none focus:border-[#49f264]"
            >
              <option value="Full Booth Access">Full Booth Access</option>
              <option value="VIP Exhibitor Pass">VIP Exhibitor Pass</option>
              <option value="Setup / Freight Crew">Setup / Freight Crew</option>
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Issue Staff Pass
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default StaffManagement;
