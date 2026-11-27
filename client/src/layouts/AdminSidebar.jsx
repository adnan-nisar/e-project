import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Logo from '../components/common/Logo';
import ProfileAvatar from '../components/common/ProfileAvatar';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Shield,
  Calendar,
  Building2,
  ClipboardList,
  Grid3X3,
  Map,
  Clock,
  UserCheck,
  BarChart3,
  MessageSquare,
  Bell,
  MessageCircle,
  Settings,
  User,
  LogOut,
  ExternalLink,
} from 'lucide-react';

export const AdminSidebar = ({ onClose, collapsed = false }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard, end: true },
    { label: 'User Management', path: '/admin/users', icon: Users },
    { label: 'Organizer Management', path: '/admin/organizers', icon: Shield },
    { label: 'Expo Management', path: '/admin/expos', icon: Calendar },
    { label: 'Exhibitor Management', path: '/admin/exhibitors', icon: Building2 },
    { label: 'Exhibitor Applications', path: '/admin/applications', icon: ClipboardList },
    { label: 'Booth Management', path: '/admin/booths', icon: Grid3X3 },
    { label: 'Floor Plans', path: '/admin/floor-plans', icon: Map },
    { label: 'Schedule Management', path: '/admin/schedules', icon: Clock },
    { label: 'Attendee Management', path: '/admin/attendees', icon: UserCheck },
    { label: 'Analytics & Reports', path: '/admin/analytics', icon: BarChart3 },
    { label: 'Messages', path: '/admin/messages', icon: MessageSquare },
    { label: 'Notifications', path: '/admin/notifications', icon: Bell },
    { label: 'Feedback Management', path: '/admin/feedback', icon: MessageCircle },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
    { label: 'My Profile', path: '/admin/profile', icon: User },
  ];

  return (
    <aside
      className={`${
        collapsed ? 'w-[76px]' : 'w-64'
      } bg-[#121212] border-r border-white/[0.08] flex flex-col h-full select-none transition-all duration-200 overflow-hidden`}
    >
      {/* Brand Header */}
      <div
        className={`h-16 border-b border-white/[0.08] flex items-center flex-shrink-0 ${
          collapsed ? 'justify-center px-3' : 'justify-between px-5'
        }`}
      >
        <Logo size="md" showText={!collapsed} />
      </div>

      {/* Admin Profile Strip */}
      <div
        className={`border-b border-white/[0.08] bg-[#181818]/50 flex items-center flex-shrink-0 ${
          collapsed ? 'justify-center py-3 px-2' : 'gap-3 px-5 py-3.5'
        }`}
      >
        <ProfileAvatar user={user} size={collapsed ? 'sm' : 'md'} showRoleBadge={!collapsed} />
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || 'Administrator'}</p>
            <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-rose-500/15 text-rose-400 border border-rose-500/25">
              System Admin
            </span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <div className={`flex-1 overflow-y-auto py-4 space-y-1 ${collapsed ? 'px-2.5' : 'px-3'}`}>
        {!collapsed && (
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
            Platform Administration
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onClose}
              title={item.label}
              className={({ isActive }) =>
                `flex items-center ${
                  collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3.5 py-2.5'
                } rounded-xl text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#49f264] text-black font-semibold'
                    : 'text-gray-400 hover:text-white hover:bg-white/[0.05]'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className={`border-t border-white/[0.08] space-y-1.5 flex-shrink-0 ${collapsed ? 'p-2.5' : 'p-3'}`}>
        <NavLink
          to="/"
          title="View Public Site"
          className={`flex items-center ${
            collapsed ? 'justify-center px-0 py-2.5' : 'justify-between px-3.5 py-2'
          } rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-white/[0.05] transition-colors`}
        >
          {!collapsed && <span>View Public Site</span>}
          <ExternalLink className="w-4 h-4 flex-shrink-0" />
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign Out"
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-0 py-2.5' : 'gap-3 px-3.5 py-2.5'
          } rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors`}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
