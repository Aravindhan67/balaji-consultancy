import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Logo } from './Logo';
import { PhoneCall, Menu, User } from 'lucide-react';
import { GoogleTranslate } from './GoogleTranslate';
import { useUserAuth } from '../context/UserAuthContext';

export const Navbar = ({ onOpenSideDrawer }) => {
  const location = useLocation();
  const { user, isUserAuthenticated } = useUserAuth();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Vehicle Stock', path: '/products' },
    { label: 'About Us', path: '/about' },
    { label: 'Get Quotation / Sell', path: '/quotation' },
    { label: 'Contact & Enquiry', path: '/contact' }
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-30 bg-[#F5F1EB]/95 backdrop-blur-md border-b border-[#E3DBD0] transition-all">
      {/* Main Navigation Bar */}
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between min-h-[4rem] sm:min-h-[5rem] py-2 gap-2 sm:gap-3">
          {/* Brand Logo */}
          <div className="min-w-0 flex-1 lg:flex-none lg:shrink-0 lg:max-w-[250px] xl:max-w-[300px]">
            <Logo size="normal" showTagline={true} />
          </div>

          {/* Desktop Nav Links - Wraps safely for long translated labels */}
          <nav className="hidden lg:flex items-center justify-center flex-wrap gap-1 min-w-0 flex-1 px-1">
            {navLinks.map((item) => {
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-2.5 xl:px-3.5 py-1.5 rounded-full text-[11px] xl:text-[13px] leading-tight text-center transition-colors duration-200 max-w-[190px] ${
                    active
                      ? 'text-white font-semibold'
                      : 'text-[#6B665F] hover:text-[#2E7D32] hover:bg-[#EAF3EB]/70 font-medium'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbarActivePill"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-[#2E7D32] rounded-full -z-10 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action CTAs & Language Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/account"
              title="Account / Sign in"
              className="hidden sm:inline-flex items-center gap-1.5 bg-white hover:bg-[#EAF3EB] text-[#111111] py-2 px-3 rounded-xl text-xs font-semibold border border-[#E3DBD0] hover:border-[#2E7D32]/50 transition-colors shrink-0"
            >
              <User className="w-3.5 h-3.5 text-[#2E7D32] shrink-0" />
              <span className="max-w-[90px] truncate">
                {isUserAuthenticated && user?.name ? user.name.split(' ')[0] : 'Account'}
              </span>
            </Link>

            <GoogleTranslate variant="navbar" />

            <a
              href="tel:+919865899228"
              title="Direct Yard Call"
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#2E7D32] hover:bg-[#236628] text-white py-2 px-3 xl:px-4 rounded-xl text-xs xl:text-sm font-semibold whitespace-nowrap transition-colors shrink-0 notranslate"
            >
              <PhoneCall className="w-3.5 h-3.5 text-white shrink-0" />
              <span className="hidden xl:inline">+91 98658 99228</span>
              <span className="xl:hidden">Call</span>
            </a>

            {/* Mobile Menu Trigger (Opens Side Drawer) */}
            <div className="flex lg:hidden">
              <button
                onClick={onOpenSideDrawer}
                className="p-2.5 rounded-full text-[#111111] hover:bg-[#EAE3D7] focus:outline-none transition-colors border border-[#E3DBD0]"
                aria-label="Open side navigation menu"
              >
                <Menu className="w-5 h-5 text-[#111111]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
