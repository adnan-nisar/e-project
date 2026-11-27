import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Menu,
  Bell,
  LogOut,
  ChevronDown,
  User,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import ProfileAvatar from '../components/common/ProfileAvatar';
import AdminSidebar from './AdminSidebar';
import OrganizerSidebar from './OrganizerSidebar';
import ExhibitorSidebar from './ExhibitorSidebar';
import AttendeeSidebar from './AttendeeSidebar';

const SIDEBAR_STORAGE_KEY = 'es_sidebar_collapsed';

export const DashboardLayout = () => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed));
    } catch {
      // Ignore storage errors
    }
  }, [collapsed]);

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleMouseDown = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNotificationsOpen(false);
        setUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    await logout();
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const role = user?.role;
    const targetMap = {
      admin: '/admin/expos',
      organizer: '/organizer/expos',
      exhibitor: '/exhibitor/browse-expos',
      attendee: '/attendee/explore',
    };
    const basePath = targetMap[role] || '/explore';
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `${basePath}?search=${encodeURIComponent(trimmed)}` : basePath);
  };

  const renderSidebar = (onClose, isCollapsed = false) => {
    if (!user) return null;
    if (user.role === 'admin') {
      return <AdminSidebar onClose={onClose} collapsed={isCollapsed} />;
    }
    if (user.role === 'organizer') {
      return <OrganizerSidebar onClose={onClose} collapsed={isCollapsed} />;
    }
    if (user.role === 'exhibitor') {
      return <ExhibitorSidebar onClose={onClose} collapsed={isCollapsed} />;
    }
    return <AttendeeSidebar onClose={onClose} collapsed={isCollapsed} />;
  };

  const getPageTitle = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length <= 1) return 'Overview';
    const last = parts[parts.length - 1];
    return last
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const dropdownMotionProps = shouldReduceMotion
    ? { initial: false, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0 } }
    : { initial: { opacity: 0, y: 8, scale: 0.97 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 8, scale: 0.97 }, transition: { duration: 0.15 } };

  return (
    <div className="flex h-screen bg-[#0A0A0A] text-white overflow-hidden">
      {/* Desktop Persistent Sidebar */}
      <div className="hidden lg:block h-full flex-shrink-0">
        {renderSidebar(() => {}, collapsed)}
      </div>

      {/* Mobile Off-canvas Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-[#0A0A0A]/80"
            />
            <motion.div
              initial={shouldReduceMotion ? false : { x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={shouldReduceMotion ? { duration: 0 } : { type: 'spring', damping: 28, stiffness: 260 }}
              className="relative z-10 w-64 h-full bg-[#121212]"
            >
              {renderSidebar(() => setMobileDrawerOpen(false), false)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-[#121212] border-b border-white/[0.08] px-4 sm:px-6 flex items-center justify-between gap-4 z-30 flex-shrink-0">
          {/* Left: Mobile Drawer Toggle + Desktop Collapse Toggle + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-[#181818] text-gray-300 hover:text-white border border-white/[0.08] transition-colors"
              aria-label="Open sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="hidden lg:inline-flex p-2 rounded-xl bg-[#181818] text-gray-400 hover:text-white border border-white/[0.08] transition-colors"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-2 min-w-0">
              <span className="hidden sm:inline text-xs font-medium text-gray-400 capitalize">
                {user?.role || 'Dashboard'}
              </span>
              <span className="hidden sm:inline text-xs text-gray-600">/</span>
              <h1 className="text-sm sm:text-base font-semibold text-white tracking-tight truncate">
                {getPageTitle()}
              </h1>
            </nav>
          </div>

          {/* Center/Right: Compact Search + Notifications + User Dropdown */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Compact Search */}
            <form onSubmit={handleSearchSubmit} className="hidden md:block relative">
              <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search expos, users..."
                aria-label="Search expos, users"
                className="w-48 lg:w-64 h-9 pl-8 pr-3 rounded-xl bg-[#181818] border border-white/[0.08] text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#49f264]/60 transition-colors"
              />
            </form>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen((prev) => !prev);
                  setUserDropdownOpen(false);
                }}
                className="relative p-2 rounded-xl bg-[#181818] hover:bg-white/[0.06] border border-white/[0.08] text-gray-300 hover:text-white transition-colors"
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#49f264]" />
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    {...dropdownMotionProps}
                    className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-[#121212] border border-white/[0.08] shadow-xl p-4 z-50"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white text-sm">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-[#49f264] text-black">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllAsRead}
                          className="text-xs text-[#49f264] hover:underline font-medium"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <div className="py-8 text-center text-xs text-gray-500">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.slice(0, 5).map((n) => (
                          <div
                            key={n._id}
                            onClick={() => markAsRead(n._id)}
                            className={`p-3 rounded-xl cursor-pointer transition-colors border ${
                              n.isRead
                                ? 'bg-[#181818] border-transparent text-gray-400 hover:border-white/[0.08]'
                                : 'bg-[#49f264]/10 border-[#49f264]/25 text-white'
                            }`}
                          >
                            <p className="text-xs font-semibold">{n.title}</p>
                            <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="pt-3 mt-3 border-t border-white/[0.08]">
                      <Link
                        to={`/${user?.role}/notifications`}
                        onClick={() => setNotificationsOpen(false)}
                        className="block w-full text-center text-xs font-medium text-[#49f264] hover:underline"
                      >
                        View all notifications
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setUserDropdownOpen((prev) => !prev);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2.5 p-1 pr-2.5 rounded-xl bg-[#181818] border border-white/[0.08] hover:border-white/20 transition-colors"
                aria-expanded={userDropdownOpen}
              >
                <ProfileAvatar user={user} size="sm" />
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-semibold text-white leading-tight max-w-[110px] truncate">
                    {user?.name || 'My Account'}
                  </span>
                  <span className="text-[10px] text-gray-400 leading-tight uppercase">
                    {user?.role}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              <AnimatePresence>
                {userDropdownOpen && (
                  <motion.div
                    {...dropdownMotionProps}
                    className="absolute right-0 mt-2.5 w-56 rounded-2xl bg-[#121212] border border-white/[0.08] shadow-xl p-2 z-50"
                  >
                    <div className="px-3 py-2 border-b border-white/[0.08] mb-1">
                      <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                      <p className="text-[11px] text-gray-400 truncate">{user?.email}</p>
                    </div>

                    <Link
                      to={`/${user?.role}/profile`}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors font-medium"
                    >
                      <User className="w-4 h-4 text-[#49f264]" />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to={`/${user?.role}/settings`}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs text-gray-300 hover:text-white hover:bg-white/[0.05] rounded-xl transition-colors font-medium mb-1"
                    >
                      <Settings className="w-4 h-4 text-gray-400" />
                      <span>Settings</span>
                    </Link>

                    <div className="border-t border-white/[0.08] pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-colors font-medium text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Dashboard View Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <motion.div
            key={location.pathname}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
