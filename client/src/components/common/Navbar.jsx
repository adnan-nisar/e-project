import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Bell, User, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';
import Logo from './Logo';
import ProfileAvatar from './ProfileAvatar';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const { unreadCount } = useNotifications();

  const isHomePage = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Explore', path: '/explore' },
    { name: 'Exhibitors', path: '/exhibitors' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const getDashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'organizer') return '/organizer/dashboard';
    if (user.role === 'exhibitor') return '/exhibitor/dashboard';
    return '/attendee/dashboard';
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const showSolidBg = isScrolled || !isHomePage;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        showSolidBg
          ? 'bg-[#0A0A0A] border-b border-white/[0.08] py-3.5'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Left: Brand Logo */}
        <Logo size="md" />

        {/* Center: Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main navigation">
          {navLinks.map((link) => {
            const isActive =
              link.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.path);

            return (
              <Link
                key={link.path}
                to={link.path}
                className={`relative py-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-[#A0A0A0] hover:text-white'
                }`}
              >
                {link.name}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#49f264] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link
                to={`${getDashboardPath().replace('/dashboard', '')}/notifications`}
                className="relative p-2 rounded-full hover:bg-[#181818] text-[#A0A0A0] hover:text-white transition-colors"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#49f264] rounded-full" />
                )}
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-white/[0.08] bg-[#121212] hover:bg-[#181818] transition-colors"
                >
                  <ProfileAvatar user={user} size="xs" />
                  <span className="text-sm font-medium text-white max-w-[120px] truncate">
                    {user.name?.split(' ')[0] || 'Account'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#A0A0A0]" />
                </button>

                <AnimatePresence>
                  {userDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 bg-[#121212] border border-white/[0.08] rounded-xl py-2 z-50"
                    >
                      <div className="px-4 py-2.5 border-b border-white/[0.08]">
                        <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                        <p className="text-xs text-[#666666] truncate">{user.email}</p>
                        <span className="inline-block mt-1.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#181818] text-[#49f264] border border-white/[0.08]">
                          {user.role}
                        </span>
                      </div>

                      <Link
                        to={getDashboardPath()}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#A0A0A0] hover:text-white hover:bg-[#181818] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#49f264]" />
                        <span>Dashboard</span>
                      </Link>

                      <Link
                        to={`/${user.role}/profile`}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#A0A0A0] hover:text-white hover:bg-[#181818] transition-colors"
                      >
                        <User className="w-4 h-4 text-[#49f264]" />
                        <span>Profile</span>
                      </Link>

                      <div className="border-t border-white/[0.08] mt-1 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-rose-400 hover:text-rose-300 hover:bg-[#181818] transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-[#A0A0A0] hover:text-white transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-full text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e] hover:opacity-95 transition-opacity"
              >
                Host Expo
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="md:hidden p-2 text-[#A0A0A0] hover:text-white transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Slide-in Drawer from Right */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/80"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="relative w-72 max-w-[85vw] h-full bg-[#0A0A0A] border-l border-white/[0.08] p-6 flex flex-col justify-between z-10"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/[0.08]">
                  <Logo size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 text-[#A0A0A0] hover:text-white"
                    aria-label="Close navigation menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1 mt-6">
                  {navLinks.map((link) => {
                    const isActive =
                      link.path === '/'
                        ? location.pathname === '/'
                        : location.pathname.startsWith(link.path);

                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'text-white bg-[#121212] border-l-2 border-[#49f264]'
                            : 'text-[#A0A0A0] hover:text-white hover:bg-[#121212]'
                        }`}
                      >
                        {link.name}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-6 border-t border-white/[0.08] flex flex-col gap-3">
                {isAuthenticated && user ? (
                  <>
                    <Link
                      to={getDashboardPath()}
                      className="w-full py-2.5 px-4 rounded-full text-center text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e]"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to={`/${user.role}/profile`}
                      className="w-full py-2.5 px-4 rounded-full text-center text-sm font-medium text-white border border-white/[0.08] bg-[#121212]"
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full py-2.5 px-4 rounded-full text-center text-sm font-medium text-rose-400 hover:bg-[#121212]"
                    >
                      Log Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="w-full py-2.5 px-4 rounded-full text-center text-sm font-medium text-white border border-white/[0.08] bg-[#121212]"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="w-full py-2.5 px-4 rounded-full text-center text-sm font-semibold text-black bg-gradient-to-r from-[#49f264] to-[#32d44e]"
                    >
                      Host Expo
                    </Link>
                  </>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
