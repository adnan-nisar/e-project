import React from 'react';
import { Link } from 'react-router-dom';
import { Twitter, Linkedin, Globe, Mail, MapPin, Phone } from 'lucide-react';
import Logo from './Logo';

export const Footer = () => {
  return (
    <footer className="bg-[#0A0A0A] text-white border-t border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Column 1: EventSphere */}
          <div className="space-y-4">
            <Logo size="md" />
            <p className="text-sm text-[#A0A0A0] leading-relaxed max-w-xs">
              The premier platform for orchestrating international trade shows, managing exhibitor floor plans, and connecting global delegates.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="w-9 h-9 rounded-full bg-[#121212] border border-white/[0.08] flex items-center justify-center text-[#A0A0A0] hover:text-white hover:border-[#49f264] transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-[#121212] border border-white/[0.08] flex items-center justify-center text-[#A0A0A0] hover:text-white hover:border-[#49f264] transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://eventsphere.io"
                target="_blank"
                rel="noreferrer"
                aria-label="Website"
                className="w-9 h-9 rounded-full bg-[#121212] border border-white/[0.08] flex items-center justify-center text-[#A0A0A0] hover:text-white hover:border-[#49f264] transition-colors"
              >
                <Globe className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: Platform Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white mb-5">
              Platform
            </h3>
            <ul className="space-y-3 text-sm text-[#A0A0A0]">
              <li>
                <Link to="/explore" className="hover:text-[#49f264] transition-colors">
                  Explore Expos
                </Link>
              </li>
              <li>
                <Link to="/exhibitors" className="hover:text-[#49f264] transition-colors">
                  Exhibitor Directory
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#49f264] transition-colors">
                  Host an Expo
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#49f264] transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white mb-5">
              Company
            </h3>
            <ul className="space-y-3 text-sm text-[#A0A0A0]">
              <li>
                <Link to="/about" className="hover:text-[#49f264] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#49f264] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-[#49f264] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-[#49f264] transition-colors">
                  Support Center
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Info */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white mb-5">
              Contact
            </h3>
            <ul className="space-y-3.5 text-sm text-[#A0A0A0]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#49f264] mt-0.5 flex-shrink-0" />
                <span>One Innovation Tower, Suite 400, New York, NY 10005</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#49f264] flex-shrink-0" />
                <span>concierge@eventsphere.io</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#49f264] flex-shrink-0" />
                <span>+1 (800) 555-3976</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Row */}
        <div className="mt-14 pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#666666]">
          <p>© 2026 EventSphere</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy" className="hover:text-[#A0A0A0] transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="hover:text-[#A0A0A0] transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
