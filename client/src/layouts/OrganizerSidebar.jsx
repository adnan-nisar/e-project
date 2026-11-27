import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Logo from '../components/common/Logo';
import ProfileAvatar from '../components/common/ProfileAvatar';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Calendar,
  PlusCircle,
  ClipboardList,
  Building2,
  Grid3X3,
  Map,
  Clock,
  Users,
  BarChart3,
  MessageSquare,
  Bell,
  MessageCircle,
  User,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';

export const OrganizerSidebar = ({ onClose, collapsed = false }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Overview', path: '/organizer/dashboard', icon: LayoutDashboard, end: true },
    { label: 'My Expos', path: '/organizer/expos', icon: Calendar },
    { label: 'Create Expo', path: '/organizer/create-expo', icon: PlusCircle },
    { label: 'Exhibitor Applications', path: '/organizer/applications', icon: ClipboardList },
    { label: 'Exhibitors', path: '/organizer/exhibitors', icon: Building2 },
    { label: 'Booth Management', path: '/organizer/booths', icon: Grid3X3 },
    { label: 'Floor Plans', path: '/organizer/floorplan', icon: Map },
    { label: 'Schedule Management', path: '/organizer/schedule', icon: Clock },
    { label: 'Attendees', path: '/organizer/attendees', icon: Users },
    { label: 'Analytics', path: '/organizer/analytics', icon: BarChart3 },
    { label: 'Messages', path: '/organizer/messages', icon: MessageSquare },
    { label: 'Notifications', path: '/organizer/notifications', icon: Bell },
    { label: 'Feedback', path: '/organizer/feedback', icon: MessageCircle },
    { label: 'My Profile', path: '/organizer/profile', icon: User },
    { label: 'Settings', path: '/organizer/settings', icon: Settings },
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

      {/* Organizer Profile Strip */}
      <div
        className={`border-b border-white/[0.08] bg-[#181818]/50 flex items-center flex-shrink-0 ${
          collapsed ? 'justify-center py-3 px-2' : 'gap-3 px-5 py-3.5'
        }`}
      >
        <ProfileAvatar user={user} size={collapsed ? 'sm' : 'md'} showRoleBadge={!collapsed} />
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || 'Organizer'}</p>
            <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-[#49f264]/15 text-[#49f264] border border-[#49f264]/25">
              Event Host
            </span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <div className={`flex-1 overflow-y-auto py-4 space-y-1 ${collapsed ? 'px-2.5' : 'px-3'}`}>
        {!collapsed && (
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
            Convention Operations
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

export default OrganizerSidebar;
