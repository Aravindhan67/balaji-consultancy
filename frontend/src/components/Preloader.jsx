import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { resolveImageUrl } from '../utils/imageUrl';

const TIRE_SMOKE_PUFFS = [
  { id: 1, delay: 0.04, size: 'w-9 h-9 sm:w-11 sm:h-11', driftX: -55, driftY: -18, maxScale: 2.1 },
  { id: 2, delay: 0.16, size: 'w-11 h-11 sm:w-14 sm:h-14', driftX: -95, driftY: -32, maxScale: 2.5 },
  { id: 3, delay: 0.28, size: 'w-10 h-10 sm:w-12 sm:h-12', driftX: -75, driftY: -12, maxScale: 2.2 },
  { id: 4, delay: 0.42, size: 'w-12 h-12 sm:w-16 sm:h-16', driftX: -120, driftY: -38, maxScale: 2.8 },
  { id: 5, delay: 0.56, size: 'w-10 h-10 sm:w-13 sm:h-13', driftX: -90, driftY: -24, maxScale: 2.3 },
  { id: 6, delay: 0.72, size: 'w-12 h-12 sm:w-15 sm:h-15', driftX: -110, driftY: -16, maxScale: 2.5 },
  { id: 7, delay: 0.88, size: 'w-9 h-9 sm:w-12 sm:h-12', driftX: -70, driftY: -28, maxScale: 2.1 },
  { id: 8, delay: 1.04, size: 'w-11 h-11 sm:w-14 sm:h-14', driftX: -105, driftY: -20, maxScale: 2.4 },
  { id: 9, delay: 1.2, size: 'w-10 h-10 sm:w-13 sm:h-13', driftX: -85, driftY: -30, maxScale: 2.2 }
];

export const Preloader = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 2150);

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
        className="relative z-10 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 border border-[#E3DBD0] shadow-xs mb-10"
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

      {/* Roadless Curved Drift Stage */}
      <div className="relative z-10 w-full max-w-xl sm:max-w-2xl h-36 sm:h-44 flex items-center justify-center">
        {/* Curved Black Tire Skid Marks */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 140"
          fill="none"
          className="absolute inset-x-0 bottom-0 w-full h-28 sm:h-32 pointer-events-none opacity-65"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M 40 108 Q 290 22 555 104"
            stroke="#18181B"
            strokeWidth="4.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.75, 0.55] }}
            transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d="M 52 120 Q 302 36 565 116"
            stroke="#27272A"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.65, 0.45] }}
            transition={{ duration: 1.9, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        {/* Side-View Car Drifting Along the Curve (Left -> Curve Apex -> Right) */}
        <motion.div
          layoutId="hero-bmw-car"
          initial={{ x: '-38%', y: 20, opacity: 0, rotate: -8, scale: 0.9 }}
          animate={{
            x: ['-38%', '-12%', '14%', '38%'],
            y: [20, -20, -18, 16],
            opacity: [0, 1, 1, 0.96],
            rotate: [-8, -15, 10, 3],
            skewX: [-3, -7, 4, 0],
            scale: [0.9, 1.02, 1.04, 0.97]
          }}
          transition={{
            duration: 1.95,
            times: [0, 0.36, 0.7, 1],
            ease: [0.25, 0.85, 0.35, 1]
          }}
          className="relative z-20 w-[195px] sm:w-[275px] md:w-[310px]"
        >
          {/* Speed Wind Streaks */}
          <div aria-hidden="true" className="absolute inset-y-4 -left-10 w-12 pointer-events-none">
            <motion.span
              animate={{ x: [0, -28], opacity: [0.7, 0] }}
              transition={{ duration: 0.45, repeat: Infinity, ease: 'easeOut' }}
              className="block h-[2px] w-10 bg-neutral-700/45 rounded-full mb-3"
            />
            <motion.span
              animate={{ x: [0, -34], opacity: [0.6, 0] }}
              transition={{ duration: 0.55, delay: 0.15, repeat: Infinity, ease: 'easeOut' }}
              className="block h-[2px] w-12 bg-neutral-700/40 rounded-full"
            />
          </div>

          {/* Heavy Black Drift Smoke from Rear Tire */}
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
                className={`absolute bottom-0 left-0 ${puff.size} rounded-full bg-gradient-to-tr from-black/90 via-neutral-900/80 to-neutral-700/45 blur-[6px]`}
              />
            ))}
          </div>

          {/* Ground Contact Shadow */}
          <div
            aria-hidden="true"
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[88%] h-4 bg-black/35 blur-md rounded-full pointer-events-none"
          />

          <div className="relative z-10 w-full">
            <img
              src={resolveImageUrl('/static-uploads/hero-studio-bmw-side.png')}
              alt="Sri Balaji Certified Vehicle"
              width="1152"
              height="376"
              decoding="async"
              draggable={false}
              className="w-full h-auto object-contain select-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.28)]"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/static-uploads/hero-studio-bmw-front.png';
              }}
            />

            {/* Spinning Rear Tire Motion Blur Overlay */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 1800 }}
              transition={{ duration: 1.95, ease: 'linear' }}
              className="absolute bottom-[9%] left-[12.5%] w-[15%] aspect-square rounded-full border-2 border-dashed border-neutral-300/45 pointer-events-none"
            />

            {/* Spinning Front Tire Motion Blur Overlay */}
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 1800 }}
              transition={{ duration: 1.95, ease: 'linear' }}
              className="absolute bottom-[9%] right-[13.5%] w-[15%] aspect-square rounded-full border-2 border-dashed border-neutral-300/45 pointer-events-none"
            />
          </div>
        </motion.div>
      </div>

      {/* Progress Bar & Skip */}
      <div className="relative z-10 flex flex-col items-center mt-8 px-4">
        <div className="w-52 h-1.5 bg-[#E3DBD0] rounded-full overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.95, ease: [0.22, 1, 0.36, 1] }}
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
