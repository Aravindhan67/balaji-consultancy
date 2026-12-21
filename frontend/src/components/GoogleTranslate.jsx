import React, { useEffect, useState, useRef } from 'react';
import { Globe, ChevronDown, Check, Languages } from 'lucide-react';

export const INDIAN_LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', flag: '🇬🇧' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', flag: '🌾', badge: 'Tamil Nadu' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', badge: 'National' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', flag: '🌾' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', flag: '🌾' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', flag: '🌾' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', flag: '🌾' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', flag: '🌾' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', flag: '🌾' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', flag: '🌾' }
];

export const OTHER_LANGUAGES = [
  { code: 'ur', name: 'Urdu', native: 'اردو' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া' },
  { code: 'ne', name: 'Nepali', native: 'नेपाली' },
  { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'es', name: 'Spanish', native: 'Español' },
  { code: 'fr', name: 'French', native: 'Français' },
  { code: 'de', name: 'German', native: 'Deutsch' },
  { code: 'ru', name: 'Russian', native: 'Русский' },
  { code: 'zh-CN', name: 'Chinese', native: '中文' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'id', name: 'Indonesian', native: 'Bahasa Indonesia' },
  { code: 'ms', name: 'Malay', native: 'Bahasa Melayu' },
  { code: 'th', name: 'Thai', native: 'ไทย' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' },
  { code: 'si', name: 'Sinhala', native: 'සිංහල' }
];

const getRootDomain = (hostname) => {
  const parts = hostname.split('.');
  if (parts.length > 2) {
    return `.${parts.slice(-2).join('.')}`;
  }
  return `.${hostname}`;
};

const clearGoogTransCookies = () => {
  const host = window.location.hostname;
  const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT;';
  document.cookie = `googtrans=; path=/; ${expired}`;
  if (host !== 'localhost' && host !== '127.0.0.1') {
    document.cookie = `googtrans=; path=/; domain=${host}; ${expired}`;
    document.cookie = `googtrans=; path=/; domain=.${host}; ${expired}`;
    document.cookie = `googtrans=; path=/; domain=${getRootDomain(host)}; ${expired}`;
  }
};

export const setSiteLanguage = (langCode) => {
  const host = window.location.hostname;
  const expires = 'expires=Fri, 31 Dec 2030 23:59:59 GMT;';

  clearGoogTransCookies();

  if (langCode && langCode !== 'en') {
    const cookieValue = `/en/${langCode}`;
    document.cookie = `googtrans=${cookieValue}; path=/; ${expires}`;
    if (host !== 'localhost' && host !== '127.0.0.1') {
      document.cookie = `googtrans=${cookieValue}; path=/; domain=${host}; ${expires}`;
      document.cookie = `googtrans=${cookieValue}; path=/; domain=${getRootDomain(host)}; ${expires}`;
    }
  }

  window.dispatchEvent(new CustomEvent('balaji-lang-change', { detail: langCode || 'en' }));

  const combo = document.querySelector('#google_translate_element .goog-te-combo') || document.querySelector('.goog-te-combo');
  if (combo && combo.options && combo.options.length > 1) {
    const targetValue = langCode === 'en' ? '' : langCode;
    const hasOption = Array.from(combo.options).some((opt) => opt.value === targetValue);
    if (hasOption) {
      combo.value = targetValue;
      combo.dispatchEvent(new Event('change', { bubbles: true }));
      if (langCode === 'en') {
        // Reload cleanly when returning to original English so Google strips translated DOM wrappers
        setTimeout(() => window.location.reload(), 120);
      }
      return;
    }
  }

  // Fallback: cookie is already set, reload so Google Translate initializes in the selected language
  window.location.reload();
};

export const GoogleTranslate = ({ variant = 'topbar', className = '' }) => {
  const [currentLang, setCurrentLang] = useState('en');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sync current language from cookies & across multiple mounted pickers
  useEffect(() => {
    const match = document.cookie.match(/googtrans=\/[a-zA-Z_-]+\/([a-zA-Z_-]+)/);
    if (match && match[1]) {
      setCurrentLang(match[1]);
    }

    const handleLangSync = (e) => {
      if (e?.detail) setCurrentLang(e.detail);
    };

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener('balaji-lang-change', handleLangSync);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('balaji-lang-change', handleLangSync);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLanguageChange = (code) => {
    setCurrentLang(code);
    setDropdownOpen(false);
    setSiteLanguage(code);
  };

  const activeLang = 
    INDIAN_LANGUAGES.find((l) => l.code === currentLang) || 
    OTHER_LANGUAGES.find((l) => l.code === currentLang) || {
      code: currentLang,
      name: currentLang.toUpperCase(),
      native: currentLang.toUpperCase()
    };

  // Top Announcement Bar / Navbar Variant
  if (variant === 'topbar' || variant === 'navbar') {
    const isNavbar = variant === 'navbar';
    return (
      <div className={`relative inline-flex items-center gap-2 ${className}`} ref={dropdownRef}>
        {/* Quick Language Dropdown Pill */}
        <button
          type="button"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className={
            isNavbar
              ? 'taste-btn inline-flex items-center gap-1 sm:gap-1.5 bg-white hover:bg-[#EAF3EB] text-[#111111] text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-[#E3DBD0] hover:border-[#2E7D32]/50 transition-all cursor-pointer shadow-2xs'
              : 'taste-btn inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/25 transition-all cursor-pointer backdrop-blur-xs'
          }
          title="Translate Website / மொழியை மாற்றுக"
          aria-expanded={dropdownOpen}
        >
          <Globe className={`w-3.5 h-3.5 ${isNavbar ? 'text-[#2E7D32]' : 'text-emerald-200'}`} />
          <span className="font-semibold notranslate">{activeLang.native || activeLang.name}</span>
          <ChevronDown
            className={`w-3 h-3 ${isNavbar ? 'text-[#6B665F]' : 'text-emerald-200'} transition-transform ${
              dropdownOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {dropdownOpen && (
          <div
            translate="no"
            className="notranslate fixed left-1/2 -translate-x-1/2 top-16 w-[calc(100vw-24px)] max-w-xs sm:absolute sm:left-auto sm:translate-x-0 sm:right-0 sm:top-full sm:mt-2 sm:w-72 bg-white rounded-2xl shadow-2xl border border-[#E3DBD0] p-3.5 text-[#111111] z-50 text-left animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-[#F0EBE3]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <Languages className="w-4 h-4 text-[#2E7D32]" />
                <span>Language / மொழி</span>
              </div>
              <span className="text-[10px] font-bold text-[#2E7D32] bg-[#EAF3EB] px-2 py-0.5 rounded-full border border-[#C8E0CD]">
                Multi-Language
              </span>
            </div>

            <p className="text-[11px] text-[#6B665F] mb-2 leading-tight">
              Read all vehicle specs, prices, and certificates in your regional language.
            </p>

            {/* Quick Regional Indian Languages */}
            <div className="grid grid-cols-2 gap-1.5 mb-3 max-h-52 overflow-y-auto pr-1">
              {INDIAN_LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => handleLanguageChange(l.code)}
                  className={`flex items-center justify-between text-left px-2.5 py-1.5 rounded-xl text-xs transition-all cursor-pointer border ${
                    currentLang === l.code
                      ? 'bg-[#EAF3EB] text-[#2E7D32] font-bold border-[#C8E0CD]'
                      : 'bg-[#FAF8F5] hover:bg-[#F0EBE3] text-[#111111] border-[#E3DBD0]'
                  }`}
                >
                  <div className="truncate">
                    <span className="font-bold block leading-tight">{l.native}</span>
                    <span className="text-[10px] text-[#8C857B]">{l.name}</span>
                  </div>
                  {currentLang === l.code && <Check className="w-3.5 h-3.5 text-[#2E7D32] shrink-0 ml-1" />}
                </button>
              ))}
            </div>

            {/* More World Languages Dropdown */}
            <div className="pt-2 border-t border-[#F0EBE3]">
              <label className="block text-[10px] font-bold text-[#8C857B] uppercase tracking-wider mb-1 px-1">
                More Languages:
              </label>
              <select
                value={OTHER_LANGUAGES.some((l) => l.code === currentLang) ? currentLang : ''}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="w-full text-xs font-semibold bg-[#FAF8F5] border border-[#E3DBD0] rounded-xl px-2.5 py-1.5 text-[#111111] focus:outline-none focus:border-[#2E7D32] cursor-pointer"
              >
                <option value="" disabled>Select language...</option>
                {OTHER_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native} ({l.name})
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Mobile Drawer Variant
  return (
    <div translate="no" className={`notranslate p-4 bg-white rounded-2xl border border-[#E3DBD0] space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#EAF3EB] text-[#2E7D32] flex items-center justify-center">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-xs text-[#111111]">Translate Website</div>
            <div className="text-[10px] text-[#6B665F]">மொழியை மாற்றுக</div>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#EAF3EB] text-[#2E7D32] border border-[#C8E0CD]">
          {activeLang.native}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {INDIAN_LANGUAGES.slice(0, 6).map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => handleLanguageChange(l.code)}
            className={`text-left px-2.5 py-1.5 rounded-xl text-xs transition-all cursor-pointer border ${
              currentLang === l.code
                ? 'bg-[#2E7D32] text-white font-bold border-[#2E7D32]'
                : 'bg-[#FAF8F5] text-[#111111] border-[#E3DBD0] hover:border-[#2E7D32]'
            }`}
          >
            <span className="block font-semibold">{l.native}</span>
            <span className="block text-[10px] opacity-75">{l.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
