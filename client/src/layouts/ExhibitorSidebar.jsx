import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import Logo from '../components/common/Logo';
import ProfileAvatar from '../components/common/ProfileAvatar';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Building2,
  Compass,
  FilePlus,
  FileCheck2,
  Grid3X3,
  Store,
  Package,
  UserCheck,
  FileText,
  MessageSquare,
  Bell,
  User,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';

export const ExhibitorSidebar = ({ onClose, collapsed = false }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Overview', path: '/exhibitor/dashboard', icon: LayoutDashboard, end: true },
    { label: 'My Company Profile', path: '/exhibitor/company', icon: Building2 },
    { label: 'Browse Expos', path: '/exhibitor/browse-expos', icon: Compass },
    { label: 'Apply for Expo', path: '/exhibitor/apply', icon: FilePlus },
    { label: 'My Applications', path: '/exhibitor/applications', icon: FileCheck2 },
    { label: 'Booth Selection', path: '/exhibitor/booth-selection', icon: Grid3X3 },
    { label: 'My Booth', path: '/exhibitor/booth', icon: Store },
    { label: 'Products & Services', path: '/exhibitor/products', icon: Package },
    { label: 'Staff Management', path: '/exhibitor/staff', icon: UserCheck },
    { label: 'Documents', path: '/exhibitor/documents', icon: FileText },
    { label: 'Messages', path: '/exhibitor/messages', icon: MessageSquare },
    { label: 'Notifications', path: '/exhibitor/notifications', icon: Bell },
    { label: 'My Profile', path: '/exhibitor/profile', icon: User },
    { label: 'Settings', path: '/exhibitor/settings', icon: Settings },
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

      {/* Exhibitor Profile Strip */}
      <div
        className={`border-b border-white/[0.08] bg-[#181818]/50 flex items-center flex-shrink-0 ${
          collapsed ? 'justify-center py-3 px-2' : 'gap-3 px-5 py-3.5'
        }`}
      >
        <ProfileAvatar user={user} size={collapsed ? 'sm' : 'md'} showRoleBadge={!collapsed} />
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || 'Exhibitor'}</p>
            <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/25">
              Enterprise Exhibitor
            </span>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <div className={`flex-1 overflow-y-auto py-4 space-y-1 ${collapsed ? 'px-2.5' : 'px-3'}`}>
        {!collapsed && (
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
            Exhibitor Suite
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

export default ExhibitorSidebar;
