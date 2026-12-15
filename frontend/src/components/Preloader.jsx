import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { resolveImageUrl } from '../utils/imageUrl';

const TIRE_SMOKE_PUFFS = [
  { id: 1, delay: 0.0, size: 'w-8 h-8 sm:w-10 sm:h-10', driftX: -55, driftY: -16, maxScale: 2.0 },
  { id: 2, delay: 0.14, size: 'w-10 h-10 sm:w-12 sm:h-12', driftX: -95, driftY: -28, maxScale: 2.4 },
  { id: 3, delay: 0.28, size: 'w-9 h-9 sm:w-11 sm:h-11', driftX: -75, driftY: -12, maxScale: 2.1 },
  { id: 4, delay: 0.42, size: 'w-11 h-11 sm:w-14 sm:h-14', driftX: -115, driftY: -32, maxScale: 2.6 },
  { id: 5, delay: 0.56, size: 'w-9 h-9 sm:w-12 sm:h-12', driftX: -85, driftY: -22, maxScale: 2.2 },
  { id: 6, delay: 0.72, size: 'w-10 h-10 sm:w-13 sm:h-13', driftX: -105, driftY: -16, maxScale: 2.3 },
  { id: 7, delay: 0.88, size: 'w-8 h-8 sm:w-10 sm:h-10', driftX: -65, driftY: -26, maxScale: 1.9 },
  { id: 8, delay: 1.04, size: 'w-10 h-10 sm:w-12 sm:h-12', driftX: -95, driftY: -18, maxScale: 2.2 }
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
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#FAF8F5] via-[#F2EDE4] to-[#E9E2D6] px-4 overflow-hidden"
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

      {/* Short Centered Road Stage */}
      <div className="relative z-10 w-full max-w-xl sm:max-w-2xl flex flex-col items-center justify-end pt-8">
        {/* Side-View Car Driving Left -> Right along the Short Road */}
        <motion.div
          layoutId="hero-bmw-car"
          initial={{ x: '-36%', opacity: 0, rotate: -1.4 }}
          animate={{
            x: ['-36%', '0%', '36%'],
            opacity: [0, 1, 1, 0.95],
            rotate: [-1.4, -0.4, 0.6]
          }}
          transition={{
            duration: 1.9,
            times: [0, 0.5, 1],
            ease: [0.25, 0.8, 0.35, 1]
          }}
          className="relative z-20 w-[190px] sm:w-[270px] md:w-[310px] -mb-2 sm:-mb-2.5"
        >
          {/* Rear Tire & Exhaust Black Smoke Effect */}
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-[10%] z-0 pointer-events-none"
          >
            {TIRE_SMOKE_PUFFS.map((puff) => (
              <motion.div
                key={puff.id}
                initial={{ opacity: 0, scale: 0.35, x: 0, y: 0 }}
                animate={{
                  opacity: [0, 0.92, 0.55, 0],
                  scale: [0.35, 1.2, puff.maxScale],
                  x: [0, puff.driftX * 0.45, puff.driftX],
                  y: [0, puff.driftY * 0.45, puff.driftY]
                }}
                transition={{
                  duration: 0.95,
                  delay: puff.delay,
                  ease: 'easeOut'
                }}
                className={`absolute bottom-0 left-0 ${puff.size} rounded-full bg-gradient-to-tr from-black/85 via-neutral-800/80 to-neutral-600/45 blur-[6px]`}
              />
            ))}
          </div>

          {/* Tire Contact Shadow on Asphalt */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[88%] h-2.5 bg-black/60 blur-xs rounded-full pointer-events-none"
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

        {/* Short Asphalt Road Strip with Dashed Center Lane */}
        <div className="relative w-full h-11 sm:h-12 rounded-full bg-gradient-to-b from-[#2E3238] via-[#22252A] to-[#181A1E] border border-[#D4CCC0] shadow-md overflow-hidden flex items-center">
          {/* Top Curb Highlight */}
          <div className="absolute top-0 inset-x-0 h-[2px] bg-white/15" />

          {/* Animated Dashed Lane Markings */}
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: '-25%' }}
            transition={{ duration: 1.9, ease: 'linear' }}
            className="w-[200%] flex items-center gap-8 sm:gap-10 px-4"
          >
            {Array.from({ length: 18 }).map((_, idx) => (
              <span
                key={idx}
                className="h-1 w-9 sm:w-12 rounded-full bg-amber-300/80 flex-shrink-0"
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
