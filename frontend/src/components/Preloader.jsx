import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { resolveImageUrl } from '../utils/imageUrl';

const TIRE_SMOKE_PUFFS = [
  { id: 1, delay: 0.0, size: 'w-8 h-8 sm:w-10 sm:h-10', driftX: -75, driftY: -16, maxScale: 2.1 },
  { id: 2, delay: 0.14, size: 'w-10 h-10 sm:w-14 sm:h-14', driftX: -120, driftY: -28, maxScale: 2.5 },
  { id: 3, delay: 0.28, size: 'w-9 h-9 sm:w-12 sm:h-12', driftX: -95, driftY: -12, maxScale: 2.2 },
  { id: 4, delay: 0.42, size: 'w-12 h-12 sm:w-16 sm:h-16', driftX: -145, driftY: -34, maxScale: 2.7 },
  { id: 5, delay: 0.56, size: 'w-10 h-10 sm:w-12 sm:h-12', driftX: -105, driftY: -22, maxScale: 2.3 },
  { id: 6, delay: 0.72, size: 'w-12 h-12 sm:w-14 sm:h-14', driftX: -135, driftY: -14, maxScale: 2.4 },
  { id: 7, delay: 0.88, size: 'w-9 h-9 sm:w-11 sm:h-11', driftX: -85, driftY: -26, maxScale: 2.0 },
  { id: 8, delay: 1.05, size: 'w-11 h-11 sm:w-14 sm:h-14', driftX: -125, driftY: -20, maxScale: 2.3 }
];

export const Preloader = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 2050);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      key="balaji-car-preloader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#FAF8F5] via-[#F2EDE4] to-[#E9E2D6] overflow-hidden"
    >
      {/* Subtle Farmer Green Studio Spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(46, 125, 50, 0.12) 0%, rgba(46, 125, 50, 0.03) 45%, transparent 74%)'
        }}
      />

      {/* Brand Emblem & Title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative z-10 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 border border-[#E3DBD0] shadow-xs mb-8"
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

      {/* Full-Width Road Stage */}
      <div className="relative z-10 w-full flex flex-col items-center justify-end pt-8">
        {/* Side-View Car Driving Left -> Right */}
        <motion.div
          layoutId="hero-bmw-car"
          initial={{ x: '-46vw', opacity: 0, rotate: -1.4 }}
          animate={{
            x: ['-46vw', '0vw', '46vw'],
            opacity: [0, 1, 1, 0.95],
            rotate: [-1.4, -0.4, 0.6]
          }}
          transition={{
            duration: 1.9,
            times: [0, 0.5, 1],
            ease: [0.25, 0.8, 0.35, 1]
          }}
          className="relative z-20 w-[230px] sm:w-[320px] md:w-[360px] -mb-2.5 sm:-mb-3"
        >
          {/* Rear Tire Burnout Smoke Effect */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[12%] z-0 pointer-events-none"
          >
            {TIRE_SMOKE_PUFFS.map((puff) => (
              <motion.div
                key={puff.id}
                initial={{ opacity: 0, scale: 0.35, x: 0, y: 0 }}
                animate={{
                  opacity: [0, 0.85, 0.45, 0],
                  scale: [0.35, 1.2, puff.maxScale],
                  x: [0, puff.driftX * 0.45, puff.driftX],
                  y: [0, puff.driftY * 0.45, puff.driftY]
                }}
                transition={{
                  duration: 0.95,
                  delay: puff.delay,
                  ease: 'easeOut'
                }}
                className={`absolute bottom-0 left-0 ${puff.size} rounded-full bg-gradient-to-tr from-[#CFC8BC]/90 via-white/95 to-white/70 blur-md`}
              />
            ))}
          </div>

          {/* Tire Contact Shadow on Asphalt */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[88%] h-3 bg-black/55 blur-sm rounded-full pointer-events-none"
          />

          <img
            src={resolveImageUrl('/static-uploads/hero-studio-bmw-side.png')}
            alt="Sri Balaji Certified Vehicle"
            width="1152"
            height="376"
            decoding="async"
            draggable={false}
            className="relative z-10 w-full h-auto object-contain select-none drop-shadow-[0_12px_18px_rgba(0,0,0,0.3)]"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/static-uploads/hero-studio-bmw-front.png';
            }}
          />
        </motion.div>

        {/* Asphalt Road Strip with Dashed Center Lane */}
        <div className="relative w-full h-14 sm:h-16 bg-gradient-to-b from-[#2E3238] via-[#22252A] to-[#181A1E] border-t-2 border-[#D4CCC0] border-b-2 border-b-[#111316] shadow-inner overflow-hidden flex items-center">
          {/* Top Curb Edge */}
          <div className="absolute top-0 inset-x-0 h-[3px] bg-white/15" />

          {/* Animated Dashed Lane Markings */}
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: '-25%' }}
            transition={{ duration: 1.9, ease: 'linear' }}
            className="w-[200%] flex items-center gap-10 sm:gap-14 px-4"
          >
            {Array.from({ length: 24 }).map((_, idx) => (
              <span
                key={idx}
                className="h-1 w-12 sm:w-16 rounded-full bg-amber-300/75 flex-shrink-0"
              />
            ))}
          </motion.div>
        </div>
      </div>

      {/* Progress Bar & Skip */}
      <div className="relative z-10 flex flex-col items-center mt-8 px-4">
        <div className="w-52 h-1.5 bg-[#E3DBD0] rounded-full overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="h-full bg-gradient-to-r from-[#2E7D32] via-emerald-500 to-[#2E7D32] rounded-full"
          />
        </div>

        <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6B665F]">
          Preparing Certified Yard...
        </p>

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
