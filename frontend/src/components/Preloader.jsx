import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { resolveImageUrl } from '../utils/imageUrl';

function createSoftGlowTexture(rgbaInner, rgbaOuter) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  grad.addColorStop(0, rgbaInner);
  grad.addColorStop(0.5, rgbaOuter);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export const Preloader = ({ onFinish }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 2050);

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
      camera.position.set(0, 1.45, 7.2);
      camera.lookAt(0, 0.1, 0);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // 1. Luxury 3D Undulating Particle Horizon Wave (Emerald & Warm Gold)
      const cols = 40;
      const rows = 22;
      const waveCount = cols * rows;
      const wavePositions = new Float32Array(waveCount * 3);
      const waveColors = new Float32Array(waveCount * 3);
      const greenColor = new THREE.Color(0x2e7d32);
      const goldColor = new THREE.Color(0xd97706);

      let ptr = 0;
      for (let ix = 0; ix < cols; ix += 1) {
        for (let iz = 0; iz < rows; iz += 1) {
          const x = (ix - cols / 2) * 0.36;
          const z = (iz - rows / 2) * 0.36 - 0.6;
          wavePositions[ptr * 3] = x;
          wavePositions[ptr * 3 + 1] = -1.25;
          wavePositions[ptr * 3 + 2] = z;

          const mix = ix / cols;
          const c = greenColor.clone().lerp(goldColor, mix * 0.65);
          waveColors[ptr * 3] = c.r;
          waveColors[ptr * 3 + 1] = c.g;
          waveColors[ptr * 3 + 2] = c.b;
          ptr += 1;
        }
      }

      const waveGeo = new THREE.BufferGeometry();
      waveGeo.setAttribute('position', new THREE.BufferAttribute(wavePositions, 3));
      waveGeo.setAttribute('color', new THREE.BufferAttribute(waveColors, 3));
      const dotTex = createSoftGlowTexture('rgba(255,255,255,0.95)', 'rgba(255,255,255,0.25)');
      const waveMat = new THREE.PointsMaterial({
        size: 0.11,
        map: dotTex,
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        depthWrite: false
      });
      const wavePoints = new THREE.Points(waveGeo, waveMat);
      scene.add(wavePoints);
      disposables.push(waveGeo, dotTex, waveMat);

      // 2. Intersecting Luxury Orbital Halo Arcs
      const orbitGroup = new THREE.Group();
      orbitGroup.position.set(0, 0.25, -1.8);

      const arc1Geo = new THREE.TorusGeometry(2.35, 0.018, 12, 96);
      const arc1Mat = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.26
      });
      const arc1 = new THREE.Mesh(arc1Geo, arc1Mat);
      arc1.rotation.set(1.12, 0.35, 0);
      orbitGroup.add(arc1);

      const arc2Geo = new THREE.TorusGeometry(2.05, 0.015, 12, 96);
      const arc2Mat = new THREE.MeshBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.28
      });
      const arc2 = new THREE.Mesh(arc2Geo, arc2Mat);
      arc2.rotation.set(-0.95, -0.45, 0.4);
      orbitGroup.add(arc2);

      scene.add(orbitGroup);
      disposables.push(arc1Geo, arc1Mat, arc2Geo, arc2Mat);

      // 3. Subtle Floating Showroom Bokeh Motes
      const moteCount = 36;
      const motePos = new Float32Array(moteCount * 3);
      for (let i = 0; i < moteCount; i += 1) {
        motePos[i * 3] = (Math.random() - 0.5) * 9;
        motePos[i * 3 + 1] = -0.8 + Math.random() * 3.2;
        motePos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.5;
      }
      const moteGeo = new THREE.BufferGeometry();
      moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
      const moteTex = createSoftGlowTexture('rgba(217,119,6,0.65)', 'rgba(46,125,50,0.18)');
      const moteMat = new THREE.PointsMaterial({
        size: 0.24,
        map: moteTex,
        transparent: true,
        opacity: 0.5,
        depthWrite: false
      });
      scene.add(new THREE.Points(moteGeo, moteMat));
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

        // Animate 3D wave ribbon
        const pos = waveGeo.getAttribute('position');
        let idx = 0;
        for (let ix = 0; ix < cols; ix += 1) {
          for (let iz = 0; iz < rows; iz += 1) {
            const y =
              -1.25 +
              Math.sin((ix + t * 4.5) * 0.28) * 0.18 +
              Math.cos((iz + t * 3.2) * 0.35) * 0.14;
            pos.setY(idx, y);
            idx += 1;
          }
        }
        pos.needsUpdate = true;

        // Smooth orbital rotation
        arc1.rotation.z = t * 0.45;
        arc2.rotation.z = -t * 0.38;
        orbitGroup.rotation.y = Math.sin(t * 0.7) * 0.15;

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
      {/* Three.js 3D Wave & Orbital Showroom Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Soft Studio Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(46, 125, 50, 0.1) 0%, rgba(217, 119, 6, 0.04) 45%, transparent 74%)'
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
        {/* Luxury Glassmorphic Brand Pill */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#E3DBD0] shadow-sm mb-6"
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

        {/* Shared-Element Hero Car Gliding In From the Side (Left -> Center) */}
        <div className="relative w-full flex items-center justify-center py-2">
          <motion.div
            layoutId="hero-bmw-car"
            initial={{ opacity: 0, x: '-44vw', scale: 0.9, rotate: -2 }}
            animate={{
              opacity: [0, 1, 1, 1],
              x: ['-44vw', '8vw', '0vw'],
              scale: [0.9, 1.02, 1],
              rotate: [-2, 1.2, 0]
            }}
            transition={{
              duration: 1.7,
              times: [0, 0.7, 1],
              ease: [0.22, 1, 0.36, 1]
            }}
            className="relative w-full max-w-[260px] sm:max-w-[340px]"
          >
            {/* Subtle Light Trailing Mist Behind Tires */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.6, x: -10 }}
              animate={{ opacity: [0, 0.45, 0], scale: [0.6, 1.5, 1.9], x: [-10, -55, -85] }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="absolute bottom-2 left-3 w-16 h-10 rounded-full bg-[#111111]/20 blur-lg pointer-events-none"
            />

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

        {/* Minimalist Hairline Progress Indicator */}
        <div className="w-56 h-[3px] bg-[#E3DBD0] rounded-full overflow-hidden mt-7">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1] }}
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
