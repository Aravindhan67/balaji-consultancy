import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Layers, 
  FileText, 
  Phone, 
  Menu
} from 'lucide-react';

export const MobileBottomNav = ({ onOpenSideDrawer }) => {
  const location = useLocation();

  const isCurrent = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-[#F5F1EB]/95 backdrop-blur-md border-t border-[#E3DBD0] py-1.5 px-3">
      <div className="grid grid-cols-5 items-end justify-around max-w-md mx-auto gap-1">
        {/* 1. Home */}
        <Link
          to="/"
          className={`flex flex-col items-center justify-center py-1 min-w-0 rounded-xl transition-all ${
            isCurrent('/') ? 'text-[#2E7D32] font-bold' : 'text-[#6B665F] hover:text-[#2E7D32] font-medium'
          }`}
        >
          <Home className={`w-5 h-5 shrink-0 ${isCurrent('/') ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="w-full text-center truncate text-[10px] leading-tight mt-1 uppercase tracking-wide">Home</span>
        </Link>

        {/* 2. Valuation / Sell */}
        <Link
          to="/quotation"
          className={`flex flex-col items-center justify-center py-1 min-w-0 rounded-xl transition-all ${
            isCurrent('/quotation') ? 'text-[#2E7D32] font-bold' : 'text-[#6B665F] hover:text-[#2E7D32] font-medium'
          }`}
        >
          <FileText className={`w-5 h-5 shrink-0 ${isCurrent('/quotation') ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="w-full text-center truncate text-[10px] leading-tight mt-1 uppercase tracking-wide">Valuation</span>
        </Link>

        {/* 3. Center Elevated Action: Stock (Inventory) */}
        <div className="flex flex-col items-center min-w-0 -mt-5">
          <Link
            to="/products"
            className="w-12 h-12 shrink-0 rounded-full flex items-center justify-center border-2 border-[#F5F1EB] bg-[#2E7D32] hover:bg-[#236628] text-white transform active:scale-95 transition-all shadow-md shadow-[#2E7D32]/20"
            title="Browse Certified Vehicle Stock"
            aria-label="Browse Certified Vehicle Stock"
          >
            <Layers className="w-5 h-5 shrink-0 text-white stroke-[2.5]" />
            <span className="sr-only">Browse Certified Vehicle Stock</span>
          </Link>
          <span className="w-full text-center truncate text-[10px] leading-tight font-bold uppercase tracking-wide text-[#2E7D32] mt-1">Stock</span>
        </div>

        {/* 4. Contact */}
        <Link
          to="/contact"
          className={`flex flex-col items-center justify-center py-1 min-w-0 rounded-xl transition-all ${
            isCurrent('/contact') ? 'text-[#111111] font-bold' : 'text-[#6B665F] hover:text-[#111111] font-medium'
          }`}
        >
          <Phone className={`w-5 h-5 shrink-0 ${isCurrent('/contact') ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="w-full text-center truncate text-[10px] leading-tight mt-1 uppercase tracking-wide">Contact</span>
        </Link>

        {/* 5. Side Menu Drawer Trigger */}
        <button
          onClick={onOpenSideDrawer}
          className="flex flex-col items-center justify-center py-1 min-w-0 rounded-xl text-[#6B665F] hover:text-[#111111] font-medium transition-all"
        >
          <Menu className="w-5 h-5 shrink-0 stroke-2" />
          <span className="w-full text-center truncate text-[10px] leading-tight mt-1 uppercase tracking-wide">Menu</span>
        </button>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
