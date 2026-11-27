import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  CheckCircle,
  XCircle,
  Trash2,
  Edit2,
  RefreshCw,
  Download,
  ChevronLeft,
  ChevronRight,
  Power,
  AlertTriangle
} from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import SelectField from '../../components/forms/SelectField';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const ROLE_OPTIONS = [
  { value: 'attendee', label: 'Attendee (Visitor Passes & Keynotes)' },
  { value: 'exhibitor', label: 'Exhibitor (Booth Applications & Products)' },
  { value: 'organizer', label: 'Organizer (Expo Floor & Schedule Management)' },
  { value: 'admin', label: 'Platform Administrator (Global Root Access)' },
];

export const UserManagement = ({ defaultRole = 'all' }) => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState(defaultRole === 'all' ? '' : defaultRole);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    setRoleFilter(defaultRole === 'all' ? '' : defaultRole);
    setCurrentPage(1);
  }, [defaultRole]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
  });

  // Edit User Modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editRole, setEditRole] = useState('attendee');
  const [editIsActive, setEditIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirmation Modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Quick action loading state
  const [togglingId, setTogglingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = {
        page: currentPage,
        limit: 20,
      };
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (roleFilter) params.role = roleFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/users', { params });
      const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      setUsers(list);

      const pageMeta = res?.pagination || res?.data?.pagination;
      setPagination({
        currentPage: pageMeta?.currentPage || currentPage,
        totalPages: pageMeta?.totalPages || 1,
        totalRecords: pageMeta?.totalRecords ?? list.length,
      });
    } catch (err) {
      toast.error(err.message || 'Failed to load user directory');
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, searchTerm, roleFilter, statusFilter]);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(delayDebounce);
  }, [fetchUsers]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setCurrentPage(1);
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setEditRole(user.role || 'attendee');
    setEditIsActive(user.isActive !== false);
    setIsEditModalOpen(true);
  };

  const updateStatusRequest = async (userId, isActive) => {
    try {
      await api.patch(`/users/${userId}/status`, { isActive });
    } catch (err) {
      if (err.status === 404 || err.status === 405) {
        await api.put(`/users/${userId}`, { isActive });
      } else {
        throw err;
      }
    }
  };

  const updateRoleRequest = async (userId, role) => {
    try {
      await api.patch(`/users/${userId}/role`, { role });
    } catch (err) {
      if (err.status === 404 || err.status === 405) {
        await api.put(`/users/${userId}`, { role });
      } else {
        throw err;
      }
    }
  };

  const handleQuickToggleStatus = async (user) => {
    const nextActive = user.isActive === false;
    try {
      setTogglingId(user._id);
      await updateStatusRequest(user._id, nextActive);
      toast.success(`User ${nextActive ? 'activated' : 'deactivated'}`);
      setUsers((prev) =>
        prev.map((u) => (u._id === user._id ? { ...u, isActive: nextActive } : u))
      );
    } catch (err) {
      toast.error(err.message || 'Failed to update user status');
    } finally {
      setTogglingId(null);
    }
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      setIsSubmitting(true);
      const roleChanged = editRole !== selectedUser.role;
      const statusChanged = editIsActive !== (selectedUser.isActive !== false);

      if (roleChanged) {
        await updateRoleRequest(selectedUser._id, editRole);
      }
      if (statusChanged) {
        await updateStatusRequest(selectedUser._id, editIsActive);
      }
      if (!roleChanged && !statusChanged) {
        await api.put(`/users/${selectedUser._id}`, {
          role: editRole,
          isActive: editIsActive,
        });
      }

      toast.success('User updated successfully');
      setIsEditModalOpen(false);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to update user');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.delete(`/users/${deleteTarget._id}`);
      toast.success('User removed');
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Failed to delete user');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExportCSV = () => {
    if (users.length === 0) {
      toast.error('No users available to export');
      return;
    }

    const escapeCsv = (val) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = ['Name', 'Email', 'Role', 'Status', 'Joined Date'];
    const rows = users.map((u) => [
      escapeCsv(u.name || ''),
      escapeCsv(u.email || ''),
      escapeCsv(u.role || ''),
      escapeCsv(u.isActive !== false ? 'Active' : 'Suspended'),
      escapeCsv(formatDate(u.createdAt)),
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `eventsphere-users-page-${pagination.currentPage}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('User directory exported to CSV');
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'organizer':
        return 'bg-[#49f264]/10 text-[#49f264] border-[#49f264]/30';
      case 'exhibitor':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      default:
        return 'bg-sky-500/10 text-sky-400 border-sky-500/30';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#49f264] mb-1 block">
            System Administration
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            User Directory & Roles
          </h1>
          <p className="text-xs text-[#A0A0A0] mt-1">
            Manage user accounts, enforce permissions, and export platform credentials.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCSV}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Export CSV
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchUsers}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-[#121212] border border-white/[0.08] rounded-2xl p-4">
        <div className="sm:col-span-6 relative">
          <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={handleFilterChange(setSearchTerm)}
            className="w-full bg-[#181818] text-white placeholder-[#666666] text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={roleFilter}
            onChange={handleFilterChange(setRoleFilter)}
            className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            <option value="">All Roles</option>
            <option value="admin">Administrator</option>
            <option value="organizer">Organizer</option>
            <option value="exhibitor">Exhibitor</option>
            <option value="attendee">Attendee</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={handleFilterChange(setStatusFilter)}
            className="w-full bg-[#181818] text-white text-xs p-2.5 rounded-xl border border-white/[0.08] outline-none focus:border-[#49f264]"
          >
            <option value="">All Statuses</option>
            <option value="active">Active Accounts</option>
            <option value="inactive">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[#121212] border border-white/[0.08] rounded-3xl overflow-hidden">
        {isLoading ? (
          <div className="py-24 flex justify-center">
            <LoadingSpinner size="lg" text="Loading users..." />
          </div>
        ) : users.length === 0 ? (
          <div className="py-20 text-center text-[#A0A0A0] text-sm">
            No user accounts found matching your query.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#A0A0A0] font-bold uppercase tracking-wider bg-[#181818]">
                  <th className="py-4 pl-6">Name</th>
                  <th className="py-4 px-4">Email</th>
                  <th className="py-4 px-4">Role</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Joined Date</th>
                  <th className="py-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {users.map((u) => {
                  const isActive = u.isActive !== false;
                  const isRootAdmin = u.email === 'admin@eventsphere.com';
                  return (
                    <tr key={u._id} className="hover:bg-[#181818] transition-colors">
                      <td className="py-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#181818] border border-white/[0.08] flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
                            {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm">{u.name || 'Unnamed User'}</p>
                            {u.company && (
                              <p className="text-[11px] text-[#666666]">{u.company}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-[#A0A0A0]">{u.email}</td>

                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${getRoleBadge(
                            u.role
                          )}`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        {isActive ? (
                          <span className="inline-flex items-center gap-1.5 text-[#49f264] font-semibold text-[11px]">
                            <CheckCircle className="w-3.5 h-3.5" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-rose-400 font-semibold text-[11px]">
                            <XCircle className="w-3.5 h-3.5" /> Suspended
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-[#A0A0A0] font-mono text-[11px]">
                        {formatDate(u.createdAt)}
                      </td>

                      <td className="py-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {!isRootAdmin && (
                            <button
                              type="button"
                              disabled={togglingId === u._id}
                              onClick={() => handleQuickToggleStatus(u)}
                              className={`p-1.5 rounded-lg border transition-colors ${
                                isActive
                                  ? 'bg-[#181818] border-white/[0.08] text-[#A0A0A0] hover:text-amber-400 hover:border-amber-500/30'
                                  : 'bg-[#49f264]/10 border-[#49f264]/30 text-[#49f264] hover:bg-[#49f264]/20'
                              }`}
                              title={isActive ? 'Deactivate User' : 'Activate User'}
                            >
                              <Power className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(u)}
                            className="p-1.5 rounded-lg bg-[#181818] border border-white/[0.08] hover:border-[#49f264]/40 hover:text-[#49f264] text-[#A0A0A0] transition-colors"
                            title="Edit User Role / Status"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {!isRootAdmin && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(u)}
                              className="p-1.5 rounded-lg bg-[#181818] border border-white/[0.08] hover:border-rose-500/40 hover:text-rose-400 text-[#A0A0A0] transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!isLoading && users.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-white/[0.08] bg-[#181818]">
            <span className="text-xs text-[#A0A0A0]">
              Showing page <strong className="text-white">{pagination.currentPage}</strong> of{' '}
              <strong className="text-white">{pagination.totalPages}</strong> (
              {pagination.totalRecords} total users)
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
              >
                Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.currentPage >= pagination.totalPages}
                onClick={() => setCurrentPage((p) => Math.min(pagination.totalPages, p + 1))}
                rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Manage User Permissions"
        subtitle={selectedUser?.email}
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <SelectField
            label="Assigned Role"
            value={editRole}
            onChange={(e) => setEditRole(e.target.value)}
            options={ROLE_OPTIONS}
            placeholder={null}
          />

          <div className="pt-2">
            <label className="flex items-center gap-3 text-xs text-[#A0A0A0] cursor-pointer">
              <input
                type="checkbox"
                checked={editIsActive}
                onChange={(e) => setEditIsActive(e.target.checked)}
                className="w-4 h-4 rounded bg-[#181818] border-white/[0.08] text-[#49f264] focus:ring-[#49f264]"
              />
              <span className="font-semibold text-white">Account Active & Allowed to Sign In</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={isSubmitting}>
              Save Permissions
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm User Removal"
        subtitle="This action cannot be undone"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#181818] border border-white/[0.08]">
            <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-[#A0A0A0] leading-relaxed">
              Are you sure you want to permanently remove{' '}
              <strong className="text-white">{deleteTarget?.name || deleteTarget?.email}</strong> (
              {deleteTarget?.email})? All associated access will be revoked immediately.
            </p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              type="button"
              isLoading={isDeleting}
              onClick={handleConfirmDelete}
            >
              Delete User
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default UserManagement;
