import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { resolveImageUrl } from '../utils/imageUrl';

export const Preloader = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 1650);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      key="balaji-car-preloader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#FAF8F5] via-[#F2EDE4] to-[#E9E2D6] px-4 overflow-hidden"
    >
      {/* Subtle Farmer Green Studio Spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(46, 125, 50, 0.14) 0%, rgba(46, 125, 50, 0.04) 42%, transparent 72%)'
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-lg">
        {/* Brand Emblem & Title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E3DBD0] shadow-xs mb-5"
        >
          <img
            src="/sri-balaji-logo.jpg"
            alt="Sri Balaji Auto Consulting"
            className="w-6 h-6 rounded-md object-contain"
          />
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#2E7D32]">
            Sri Balaji Auto Consulting
          </span>
        </motion.div>

        {/* Shared-Element Hero Car (glides straight into HeroEditorial3D on finish) */}
        <motion.div
          layoutId="hero-bmw-car"
          initial={{ opacity: 0, scale: 0.72, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[260px] sm:max-w-[340px]"
        >
          <div
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[82%] h-7 bg-[#111111]/30 blur-xl rounded-full pointer-events-none"
          />
          <img
            src={resolveImageUrl('/static-uploads/hero-studio-bmw-front.png')}
            alt="Balaji Certified Vehicle"
            width="702"
            height="537"
            decoding="async"
            draggable={false}
            className="relative z-10 w-full h-auto object-contain select-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)]"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/static-uploads/car-mahindra-bolero.jpg';
            }}
          />
        </motion.div>

        {/* Smooth Progress Bar */}
        <div className="w-52 h-1.5 bg-[#E3DBD0] rounded-full overflow-hidden mt-7">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="h-full bg-gradient-to-r from-[#2E7D32] via-emerald-500 to-[#2E7D32] rounded-full"
          />
        </div>

        <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B665F]">
          Preparing Certified Yard...
        </p>

        {/* Quick Skip Option */}
        <button
          type="button"
          onClick={() => onFinish && onFinish()}
          className="mt-3 text-[11px] font-semibold text-[#8C857B] hover:text-[#111111] transition-colors cursor-pointer"
        >
          Skip intro &rarr;
        </button>
      </div>
    </motion.div>
  );
};

export default Preloader;
