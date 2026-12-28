import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { GoogleTranslate } from './GoogleTranslate';
import { MapPin, Phone, Mail, Clock, ChevronRight } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#EFE9DF] text-[#6B665F] pt-12 pb-40 lg:pb-10 border-t border-[#E3DBD0]">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Clean 4-Column Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10">
          {/* Brand Info */}
          <div className="space-y-3">
            <Logo size="normal" showTagline={true} lightMode={false} />
            <p className="text-xs text-[#6B665F] leading-relaxed max-w-xs">
              Certified pre-owned tractors, cars, trucks &amp; agro equipments with transparent pricing and verified RTO transfer.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading font-bold text-[#111111] text-xs uppercase tracking-widest mb-3.5">
              Quick Links
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Buy Vehicle
                </Link>
              </li>
              <li>
                <Link to="/quotation" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Sell Vehicle
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Vehicle Categories */}
          <div>
            <h3 className="font-heading font-bold text-[#111111] text-xs uppercase tracking-widest mb-3.5">
              Categories
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/products?category=tractor" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Tractors
                </Link>
              </li>
              <li>
                <Link to="/products?category=car" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Cars
                </Link>
              </li>
              <li>
                <Link to="/products?category=truck" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Trucks
                </Link>
              </li>
              <li>
                <Link to="/products?category=agro_equipment" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Agro Equipments
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#2E7D32] flex items-center gap-1 transition-colors text-[#6B665F]">
                  <ChevronRight className="w-3 h-3 text-[#2E7D32] shrink-0" />
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Desk */}
          <div>
            <h3 className="font-heading font-bold text-[#111111] text-xs uppercase tracking-widest mb-3.5">
              Contact Desk
            </h3>
            <div className="text-xs space-y-2.5 text-[#6B665F]">
              <a
                href="https://maps.google.com/?q=Near+Erode+Outer+Ring+Rd,+Rangampalayam,+Erode,+Tamil+Nadu+638009"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 hover:text-[#2E7D32] transition-colors"
              >
                <MapPin className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
                <span>Near Erode Outer Ring Rd, Rangampalayam, Erode, Tamil Nadu 638009</span>
              </a>
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#2E7D32] shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5 notranslate">
                  <a href="tel:+919865899228" className="hover:text-[#2E7D32] font-semibold whitespace-nowrap transition-colors">
                    +91 98658 99228
                  </a>
                  <a href="tel:+918870688998" className="hover:text-[#2E7D32] font-semibold whitespace-nowrap transition-colors">
                    +91 88706 88998
                  </a>
                </div>
              </div>
              <a
                href="mailto:support@balajiconsultancy.com"
                className="flex items-center gap-2 hover:text-[#2E7D32] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#2E7D32] shrink-0" />
                <span className="notranslate break-all">support@balajiconsultancy.com</span>
              </a>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2E7D32] shrink-0" />
                <span>Open 7 Days • 9:00 AM – 8:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Language Bar */}
        <div className="pt-6 border-t border-[#E3DBD0] flex flex-col md:flex-row items-center justify-between text-xs text-[#6B665F] text-center md:text-left gap-4">
          <div>
            © {new Date().getFullYear()} Sri Balaji Auto &amp; Agro Consultancy. All rights reserved.
          </div>

          <div className="flex items-center justify-center">
            <GoogleTranslate variant="navbar" />
          </div>

          <div className="text-[11px] font-medium text-[#6B665F]">
            Tamil Nadu &amp; All-India Delivery
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
