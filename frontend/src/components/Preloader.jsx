import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { resolveImageUrl } from '../utils/imageUrl';

const SMOKE_PUFFS = [
  { id: 1, delay: 0.05, size: 'w-10 h-10', driftX: -70, driftY: -18, maxScale: 2.1 },
  { id: 2, delay: 0.16, size: 'w-14 h-14', driftX: -115, driftY: -32, maxScale: 2.5 },
  { id: 3, delay: 0.28, size: 'w-12 h-12', driftX: -95, driftY: -10, maxScale: 2.2 },
  { id: 4, delay: 0.4, size: 'w-16 h-16', driftX: -140, driftY: -38, maxScale: 2.7 },
  { id: 5, delay: 0.54, size: 'w-11 h-11', driftX: -85, driftY: -24, maxScale: 2.0 },
  { id: 6, delay: 0.68, size: 'w-14 h-14', driftX: -125, driftY: -14, maxScale: 2.4 },
  { id: 7, delay: 0.84, size: 'w-10 h-10', driftX: -75, driftY: -28, maxScale: 1.9 }
];

export const Preloader = ({ onFinish }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 1900);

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

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
        {/* Brand Emblem & Title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#E3DBD0] shadow-xs mb-6"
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

        {/* Drive Track + Car Moving Left-to-Right with Smoke Trail */}
        <div className="relative w-full flex items-center justify-center py-2">
          {/* Subtle Road Horizon Line */}
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[85%] max-w-md h-[2px] bg-gradient-to-r from-transparent via-[#2E7D32]/35 to-transparent"
          />

          {/* Shared-Element Hero Car: Drives Left -> Right -> Settles Center for Hero Handoff */}
          <motion.div
            layoutId="hero-bmw-car"
            initial={{ opacity: 0, x: '-42vw', scale: 0.88, rotate: -1.5 }}
            animate={{
              opacity: [0, 1, 1, 1],
              x: ['-42vw', '14vw', '0vw'],
              scale: [0.88, 0.98, 1],
              rotate: [-1.5, 1.2, 0]
            }}
            transition={{
              duration: 1.55,
              times: [0, 0.68, 1],
              ease: [0.22, 1, 0.36, 1]
            }}
            className="relative w-full max-w-[260px] sm:max-w-[340px]"
          >
            {/* Billowing Tire & Exhaust Smoke Trail (Trailing on the Left) */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-2 sm:left-4 z-0 pointer-events-none"
            >
              {SMOKE_PUFFS.map((puff) => (
                <motion.div
                  key={puff.id}
                  initial={{ opacity: 0, scale: 0.35, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 0.78, 0.45, 0],
                    scale: [0.35, 1.15, puff.maxScale],
                    x: [0, puff.driftX * 0.5, puff.driftX],
                    y: [0, puff.driftY * 0.5, puff.driftY]
                  }}
                  transition={{
                    duration: 1.1,
                    delay: puff.delay,
                    ease: 'easeOut'
                  }}
                  className={`absolute bottom-0 left-0 ${puff.size} rounded-full bg-gradient-to-tr from-[#CFC7BA]/85 via-white/90 to-white/60 blur-md`}
                />
              ))}
            </div>

            {/* Floor Contact Shadow */}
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
        </div>

        {/* Smooth Progress Bar */}
        <div className="w-52 h-1.5 bg-[#E3DBD0] rounded-full overflow-hidden mt-7">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.75, ease: [0.22, 1, 0.36, 1] }}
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
