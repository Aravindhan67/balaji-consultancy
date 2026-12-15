import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { resolveImageUrl } from '../utils/imageUrl';

// Bezier drift curve helper (matches the car's left -> curve -> right trajectory)
const getDriftPoint = (t) => {
  // Cubic Bezier control points in normalized stage space (-0.42..0.42 X, -0.18..0.18 Y)
  const p0 = { x: -0.42, y: 0.14 };
  const p1 = { x: -0.14, y: -0.26 };
  const p2 = { x: 0.16, y: -0.18 };
  const p3 = { x: 0.42, y: 0.10 };
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;

  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
  };
};

export const Preloader = ({ onFinish }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 2250);

    return () => clearTimeout(timer);
  }, [onFinish]);

  // 60fps Canvas for curved black drift smoke & tire sparks
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId;
    const particles = [];
    const start = performance.now();
    const duration = 2050;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = (now) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);

      ctx.clearRect(0, 0, w, h);

      // Emit dense black smoke + subtle sparks from rear tire along the drift curve
      if (progress < 0.94) {
        const pt = getDriftPoint(progress);
        const rearTireX = w * 0.5 + pt.x * w - Math.min(85, w * 0.08);
        const rearTireY = h * 0.52 + pt.y * h + 18;

        for (let i = 0; i < 3; i++) {
          particles.push({
            x: rearTireX + (Math.random() - 0.5) * 14,
            y: rearTireY + (Math.random() - 0.5) * 10,
            vx: -1.4 - Math.random() * 2.2,
            vy: -0.5 - Math.random() * 1.4,
            radius: 10 + Math.random() * 14,
            alpha: 0.52 + Math.random() * 0.28,
            life: 0,
            maxLife: 42 + Math.random() * 26,
            isSpark: false
          });
        }

        if (Math.random() > 0.45) {
          particles.push({
            x: rearTireX,
            y: rearTireY + 4,
            vx: -2.8 - Math.random() * 2.5,
            vy: -1.2 - Math.random() * 1.8,
            radius: 1.5 + Math.random() * 1.5,
            alpha: 0.95,
            life: 0,
            maxLife: 18 + Math.random() * 10,
            isSpark: true
          });
        }
      }

      // Draw & age particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const ratio = p.life / p.maxLife;
        p.x += p.vx;
        p.y += p.vy;

        if (p.isSpark) {
          p.vy += 0.12;
          ctx.fillStyle = `rgba(251, 146, 60, ${p.alpha * (1 - ratio)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          p.radius += 0.55;
          const fade = p.alpha * (1 - ratio * ratio);
          const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.radius);
          grad.addColorStop(0, `rgba(18, 18, 22, ${fade})`);
          grad.addColorStop(0.55, `rgba(38, 38, 44, ${fade * 0.68})`);
          grad.addColorStop(1, 'rgba(38, 38, 44, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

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
        className="relative z-20 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 border border-[#E3DBD0] shadow-xs mb-4"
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

      {/* Open Studio Drift Stage (No Road) */}
      <div className="relative z-10 w-full max-w-4xl h-[240px] sm:h-[290px] flex items-center justify-center">
        {/* Curved Black Tire Skid Marks */}
        <svg
          viewBox="0 0 800 260"
          className="absolute inset-0 w-full h-full pointer-events-none z-0"
          fill="none"
        >
          <motion.path
            d="M 60 182 C 260 65, 520 85, 740 166"
            stroke="rgba(17, 17, 17, 0.28)"
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.9, 0.75] }}
            transition={{ duration: 1.95, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.path
            d="M 68 196 C 268 79, 528 99, 748 180"
            stroke="rgba(17, 17, 17, 0.22)"
            strokeWidth="7"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: [0, 0.85, 0.65] }}
            transition={{ duration: 1.95, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>

        {/* 60fps Black Drift Smoke & Spark Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />

        {/* Side-View Red BMW Drifting Left -> Curve -> Right */}
        <motion.div
          layoutId="hero-bmw-car"
          initial={{ x: '-38vw', y: 24, rotate: -10, scale: 0.86, opacity: 0 }}
          animate={{
            x: ['-38vw', '-12vw', '14vw', '38vw'],
            y: [24, -34, -18, 20],
            rotate: [-10, -18, 9, 2],
            scale: [0.86, 1.04, 0.98, 0.95],
            opacity: [0, 1, 1, 0.98]
          }}
          transition={{
            duration: 2.05,
            times: [0, 0.36, 0.72, 1],
            ease: [0.22, 1, 0.36, 1]
          }}
          className="relative z-20 w-[200px] sm:w-[275px] md:w-[310px]"
        >
          {/* High-Speed Motion Streaks */}
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.3, 0.8, 0.3], x: [-8, -22, -10] }}
            transition={{ duration: 0.45, repeat: Infinity }}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-10 flex flex-col gap-2 pointer-events-none"
          >
            <span className="w-12 h-[2px] rounded-full bg-black/35" />
            <span className="w-16 h-[2px] rounded-full bg-black/25 ml-2" />
            <span className="w-9 h-[2px] rounded-full bg-black/30" />
          </motion.div>

          {/* Dynamic Drift Floor Shadow */}
          <div
            aria-hidden="true"
            className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-[84%] h-4 bg-black/45 blur-md rounded-full pointer-events-none"
          />

          {/* Car Body */}
          <img
            src={resolveImageUrl('/static-uploads/hero-studio-bmw-side.png')}
            alt="Sri Balaji Certified Vehicle"
            width="1152"
            height="376"
            decoding="async"
            draggable={false}
            className="relative z-10 w-full h-auto object-contain select-none drop-shadow-[0_14px_22px_rgba(0,0,0,0.3)]"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/static-uploads/hero-studio-bmw-front.png';
            }}
          />

          {/* Spinning Tire Motion Overlays (Rear & Front Wheels) */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 1800 }}
            transition={{ duration: 2.05, ease: 'linear' }}
            className="pointer-events-none absolute z-20 left-[14.2%] bottom-[6.5%] w-[16.2%] aspect-square rounded-full border-2 border-dashed border-white/40 shadow-[inset_0_0_8px_rgba(255,255,255,0.25)]"
          />
          <motion.div
            aria-hidden="true"
            animate={{ rotate: 1800 }}
            transition={{ duration: 2.05, ease: 'linear' }}
            className="pointer-events-none absolute z-20 left-[69.2%] bottom-[6.5%] w-[16.2%] aspect-square rounded-full border-2 border-dashed border-white/40 shadow-[inset_0_0_8px_rgba(255,255,255,0.25)]"
          />
        </motion.div>
      </div>

      {/* Progress Bar & Skip */}
      <div className="relative z-20 flex flex-col items-center mt-4 px-4">
        <div className="w-52 h-1.5 bg-[#E3DBD0] rounded-full overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 2.1, ease: [0.22, 1, 0.36, 1] }}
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
