import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { resolveImageUrl } from '../utils/imageUrl';

export const Preloader = ({ onFinish }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 3200);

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
      scene.fog = new THREE.FogExp2(0x09130e, 0.065);

      const camera = new THREE.PerspectiveCamera(
        56,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        100
      );
      camera.position.set(0, 1.4, 6.2);
      camera.lookAt(0, 0.15, -2);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // 1. Moving 3D Wireframe Highway Terrain Scrolling Continuously
      const terrainGeo = new THREE.PlaneGeometry(34, 24, 34, 24);
      terrainGeo.rotateX(-Math.PI / 2);
      const terrainBaseZ = new Float32Array(terrainGeo.attributes.position.count);
      for (let i = 0; i < terrainGeo.attributes.position.count; i += 1) {
        terrainBaseZ[i] = terrainGeo.attributes.position.getZ(i);
      }
      const terrainMat = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        wireframe: true,
        transparent: true,
        opacity: 0.34
      });
      const terrain = new THREE.Mesh(terrainGeo, terrainMat);
      terrain.position.set(0, -1.35, -3.5);
      scene.add(terrain);
      disposables.push(terrainGeo, terrainMat);

      // 2. Fast Moving 3D Warp Light Streaks (Emerald, Gold & White)
      const streakCount = 110;
      const streakPos = new Float32Array(streakCount * 6);
      const streakCols = new Float32Array(streakCount * 6);
      const streakSpeeds = [];
      const palette = [
        new THREE.Color(0x4ade80), // Emerald glow
        new THREE.Color(0xfbbf24), // Warm gold
        new THREE.Color(0xffffff)  // Crisp white
      ];

      for (let i = 0; i < streakCount; i += 1) {
        const x = (Math.random() - 0.5) * 18;
        const y = -0.8 + Math.random() * 6.5;
        const z = -22 + Math.random() * 26;
        const len = 0.7 + Math.random() * 1.4;
        streakPos.set([x, y, z, x, y, z + len], i * 6);

        const col = palette[i % palette.length];
        streakCols.set([col.r, col.g, col.b, col.r, col.g, col.b], i * 6);
        streakSpeeds.push(0.22 + Math.random() * 0.28);
      }

      const streakGeo = new THREE.BufferGeometry();
      streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
      streakGeo.setAttribute('color', new THREE.BufferAttribute(streakCols, 3));
      const streakMat = new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.75
      });
      const streaks = new THREE.LineSegments(streakGeo, streakMat);
      scene.add(streaks);
      disposables.push(streakGeo, streakMat);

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

        // Scroll 3D terrain waves toward the camera
        const tPos = terrainGeo.attributes.position;
        for (let i = 0; i < tPos.count; i += 1) {
          const x = tPos.getX(i);
          const z = terrainBaseZ[i];
          const roadFlatness = Math.min(1, Math.abs(x) / 3.2);
          const y =
            roadFlatness *
            (Math.sin(x * 0.45 + t * 2.2) * 0.45 + Math.cos(z * 0.45 - t * 4.5) * 0.42);
          tPos.setY(i, y);
        }
        tPos.needsUpdate = true;

        // Fly warp light streaks toward the viewer
        const sAttr = streakGeo.attributes.position;
        for (let i = 0; i < streakCount; i += 1) {
          const spd = streakSpeeds[i];
          const x = sAttr.getX(i * 2);
          const y = sAttr.getY(i * 2);
          let z1 = sAttr.getZ(i * 2) + spd;
          let z2 = sAttr.getZ(i * 2 + 1) + spd;
          if (z1 > 6.5) {
            const len = z2 - z1;
            z1 = -22;
            z2 = z1 + len;
          }
          sAttr.setXYZ(i * 2, x, y, z1);
          sAttr.setXYZ(i * 2 + 1, x, y, z2);
        }
        sAttr.needsUpdate = true;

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
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#07100B] via-[#0D1E15] to-[#060C08] px-4 overflow-hidden"
    >
      {/* Animated Moving Emerald & Gold Aurora Glows */}
      <motion.div
        aria-hidden="true"
        animate={{ x: ['-12%', '12%', '-12%'], scale: [1, 1.15, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#2E7D32]/25 blur-[110px] pointer-events-none z-0"
      />
      <motion.div
        aria-hidden="true"
        animate={{ x: ['12%', '-12%', '12%'], scale: [1.1, 0.95, 1.1] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#D97706]/20 blur-[110px] pointer-events-none z-0"
      />

      {/* Three.js Moving Terrain & Warp Streaks Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
        {/* Glassmorphic Brand Pill */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg mb-6"
        >
          <img
            src="/sri-balaji-logo.jpg"
            alt="Sri Balaji Auto Consulting"
            className="w-6 h-6 rounded-md object-contain bg-white"
          />
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
            Sri Balaji Auto Consulting
          </span>
        </motion.div>

        {/* Shared-Element Hero Car Gliding In From the Side */}
        <div className="relative w-full flex items-center justify-center py-2">
          <motion.div
            layoutId="hero-bmw-car"
            initial={{ opacity: 0, x: '-72vw', scale: 0.85, rotate: -2.5 }}
            animate={{
              opacity: [0, 1, 1, 1],
              x: ['-72vw', '26vw', '0vw'],
              scale: [0.85, 1.04, 1],
              rotate: [-2.5, 1.8, 0]
            }}
            transition={{
              duration: 2.75,
              times: [0, 0.65, 1],
              ease: [0.22, 1, 0.36, 1]
            }}
            className="relative w-full max-w-[260px] sm:max-w-[340px]"
          >
            {/* Subtle Emerald Spotlight Under Car */}
            <div
              aria-hidden="true"
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-[88%] h-8 bg-emerald-400/25 blur-xl rounded-full pointer-events-none"
            />

            <img
              src={resolveImageUrl('/static-uploads/hero-studio-bmw-front.png')}
              alt="Balaji Certified Vehicle"
              width="702"
              height="537"
              decoding="async"
              draggable={false}
              className="relative z-10 w-full h-auto object-contain select-none drop-shadow-[0_22px_34px_rgba(0,0,0,0.65)]"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/static-uploads/car-mahindra-bolero.jpg';
              }}
            />
          </motion.div>
        </div>

        {/* Glowing Progress Bar */}
        <div className="w-56 h-[3px] bg-white/15 rounded-full overflow-hidden mt-7">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 3.05, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-emerald-400 rounded-full"
          />
        </div>

        <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-100/80">
          120-Point Certified Studio • Tamil Nadu
        </p>

        <button
          type="button"
          onClick={() => onFinish && onFinish()}
          className="mt-3 text-[11px] font-semibold text-white/60 hover:text-white transition-colors cursor-pointer"
        >
          Skip intro &rarr;
        </button>
      </div>
    </motion.div>
  );
};

export default Preloader;
