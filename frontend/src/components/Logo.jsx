import React from 'react';
import { Link } from 'react-router-dom';

export const Logo = ({ size = 'normal', showTagline = true, lightMode = false, asLink = true }) => {
  const iconSize = size === 'large' ? 'w-12 h-12 sm:w-14 sm:h-14' : size === 'small' ? 'w-8 h-8' : 'w-9 h-9 sm:w-11 sm:h-11';
  const mainTextSize = size === 'large' ? 'text-xl sm:text-2xl' : size === 'small' ? 'text-base' : 'text-base sm:text-xl';
  const subTextSize = size === 'large' ? 'text-[10px] sm:text-xs' : 'text-[9px] sm:text-[11px]';

  const logoGraphic = (
    <div className="flex items-center gap-2 sm:gap-3 group select-none min-w-0">
      {/* Official Sri Balaji Auto Consulting Logo */}
      <div
        className={`relative ${iconSize} flex-shrink-0 flex items-center justify-center rounded-xl bg-white border border-[#E3DBD0] p-0.5 shadow-xs overflow-hidden transition-transform duration-300 group-hover:scale-105`}
      >
        <img
          src="/sri-balaji-logo.jpg"
          alt="Sri Balaji Auto Consulting"
          width="44"
          height="44"
          className="w-full h-full object-contain rounded-lg"
        />
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col justify-center min-w-0">
        <div className="flex items-center gap-1.5 leading-none notranslate">
          <span
            className={`font-heading font-black tracking-tight whitespace-nowrap ${mainTextSize} ${
              lightMode ? 'text-white' : 'text-slate-900'
            }`}
          >
            SRI BALAJI
          </span>
          <span className="hidden sm:inline-block text-[9px] font-extrabold tracking-wider uppercase px-1.5 py-0.5 rounded bg-[#EAF3EB] text-[#2E7D32] border border-[#C8E0CD] shrink-0">
            INDIA
          </span>
        </div>
        <span
          className={`font-heading font-bold tracking-wider uppercase text-[#2E7D32] ${subTextSize} mt-0.5 leading-snug truncate`}
        >
          Auto &amp; Agro Consultancy
        </span>
        {showTagline && (
          <span
            className={`text-[10px] ${
              lightMode ? 'text-slate-400' : 'text-slate-500'
            } font-medium hidden 2xl:block leading-tight whitespace-nowrap`}
          >
            Certified Tractors • Utility Cars • RTO Verified
          </span>
        )}
      </div>
    </div>
  );

  if (!asLink) {
    return logoGraphic;
  }

  return (
    <Link to="/" className="inline-block focus:outline-none focus:ring-2 focus:ring-[#2E7D32] rounded-xl">
      {logoGraphic}
    </Link>
  );
};

export default Logo;
