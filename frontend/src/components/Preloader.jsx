import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { resolveImageUrl } from '../utils/imageUrl';

function createSoftMoteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(46, 125, 50, 0.55)');
  grad.addColorStop(0.55, 'rgba(217, 119, 6, 0.22)');
  grad.addColorStop(1, 'rgba(46, 125, 50, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export const Preloader = ({ onFinish }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 3800);

    return () => clearTimeout(timer);
  }, [onFinish]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    let renderer;
    let rafId;
    const disposables = [];

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        48,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        100
      );
      camera.position.set(0, 0.4, 7.0);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // 1. 3D Flowing Showroom Ribbons (Theme-Matched Farmer Green & Warm Gold)
      const ribbonGroup = new THREE.Group();
      ribbonGroup.position.set(0, 0.1, -1.6);

      const curve1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-6.5, -1.4, -1.0),
        new THREE.Vector3(-2.8, 1.3, 0.4),
        new THREE.Vector3(0.4, -0.5, 0.9),
        new THREE.Vector3(3.4, 1.4, -0.2),
        new THREE.Vector3(6.8, -0.9, -1.2)
      ]);
      const tube1Geo = new THREE.TubeGeometry(curve1, 72, 0.045, 12, false);
      const tube1Mat = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.24
      });
      const ribbon1 = new THREE.Mesh(tube1Geo, tube1Mat);
      ribbonGroup.add(ribbon1);

      const curve2 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-6.5, 1.1, -0.8),
        new THREE.Vector3(-2.4, -1.2, 0.5),
        new THREE.Vector3(0.8, 0.9, 0.6),
        new THREE.Vector3(3.8, -1.1, -0.3),
        new THREE.Vector3(6.8, 0.8, -1.1)
      ]);
      const tube2Geo = new THREE.TubeGeometry(curve2, 72, 0.032, 12, false);
      const tube2Mat = new THREE.MeshBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.26
      });
      const ribbon2 = new THREE.Mesh(tube2Geo, tube2Mat);
      ribbonGroup.add(ribbon2);

      scene.add(ribbonGroup);
      disposables.push(tube1Geo, tube1Mat, tube2Geo, tube2Mat);

      // 2. Gentle Slow-Drifting Ambient Dust Motes
      const moteCount = 48;
      const motePos = new Float32Array(moteCount * 3);
      const moteDrift = [];
      for (let i = 0; i < moteCount; i += 1) {
        motePos[i * 3] = (Math.random() - 0.5) * 11;
        motePos[i * 3 + 1] = (Math.random() - 0.5) * 5;
        motePos[i * 3 + 2] = (Math.random() - 0.5) * 3 - 0.5;
        moteDrift.push({
          vx: 0.004 + Math.random() * 0.006,
          vy: (Math.random() - 0.5) * 0.004
        });
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      const moteTex = createSoftMoteTexture();
      const moteMat = new THREE.PointsMaterial({
        size: 0.26,
        map: moteTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      });
      const motes = new THREE.Points(moteGeo, moteMat);
      scene.add(motes);
      disposables.push(moteGeo, moteTex, moteMat);

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', handleResize);

      const startTime = performance.now();
      const animate = (now) => {
        const t = (now - startTime) / 1000;

        // Calm, fluid 3D breathing motion on the ribbons
        ribbonGroup.rotation.x = Math.sin(t * 0.65) * 0.14;
        ribbonGroup.rotation.y = Math.cos(t * 0.45) * 0.12;
        ribbon1.position.y = Math.sin(t * 0.8) * 0.18;
        ribbon2.position.y = Math.cos(t * 0.75) * 0.18;

        // Slow, peaceful mote drift
        const mAttr = moteGeo.attributes.position;
        for (let i = 0; i < moteCount; i += 1) {
          let x = mAttr.getX(i) + moteDrift[i].vx;
          let y = mAttr.getY(i) + moteDrift[i].vy;
          if (x > 5.8) x = -5.8;
          if (y > 2.8) y = -2.8;
          if (y < -2.8) y = 2.8;
          mAttr.setXY(i, x, y);
        }
        mAttr.needsUpdate = true;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (rafId) cancelAnimationFrame(rafId);
        disposables.forEach((item) => item?.dispose?.());
        renderer?.dispose?.();
      };
    } catch (_) {
      return undefined;
    }
  }, []);

  return (
    <motion.div
      key="balaji-car-preloader"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#FAF8F5] via-[#F2EDE4] to-[#E9E2D6] px-4 overflow-hidden"
    >
      {/* Theme-Matched Warm Linen & Farmer Green Ambient Glow */}
      <motion.div
        aria-hidden="true"
        animate={{ x: ['-8%', '8%', '-8%'], scale: [1, 1.08, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(46, 125, 50, 0.11) 0%, rgba(217, 119, 6, 0.05) 42%, transparent 74%)'
        }}
      />

      {/* Three.js 3D Flowing Ribbons Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
        {/* Theme-Matched Brand Pill */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#E3DBD0] shadow-xs mb-6"
        >
          <img
            src="/sri-balaji-logo.jpg"
            alt="Sri Balaji Auto Consulting"
            className="w-6 h-6 rounded-md object-contain"
          />
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2E7D32]">
            Sri Balaji Auto Consulting
          </span>
        </motion.div>

        {/* Shared-Element Hero Car: Smooth, Slower Wide Side Sweep */}
        <div className="relative w-full flex items-center justify-center py-2">
          <motion.div
            layoutId="hero-bmw-car"
            initial={{ opacity: 0, x: '-72vw', scale: 0.86, rotate: -2 }}
            animate={{
              opacity: [0, 1, 1, 1],
              x: ['-72vw', '22vw', '0vw'],
              scale: [0.86, 1.03, 1],
              rotate: [-2, 1.4, 0]
            }}
            transition={{
              duration: 3.35,
              times: [0, 0.65, 1],
              ease: [0.22, 1, 0.36, 1]
            }}
            className="relative w-full max-w-[260px] sm:max-w-[340px]"
          >
            {/* Soft Floor Contact Shadow */}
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

        {/* Hairline Progress Bar */}
        <div className="w-56 h-[3px] bg-[#E3DBD0] rounded-full overflow-hidden mt-7">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 3.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="h-full bg-gradient-to-r from-[#2E7D32] via-[#D97706] to-[#2E7D32] rounded-full"
          />
        </div>

        <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#6B665F]">
          120-Point Certified Studio • Tamil Nadu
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
