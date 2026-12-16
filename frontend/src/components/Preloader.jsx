import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { resolveImageUrl } from '../utils/imageUrl';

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
      camera.position.set(0, 0.9, 6.8);
      camera.lookAt(0, 0.1, 0);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // 1. 3D Geodesic Architectural Showroom Vault (Wireframe Edges)
      const icoGeo = new THREE.IcosahedronGeometry(3.6, 1);
      const edgesGeo = new THREE.EdgesGeometry(icoGeo);
      const edgesMat = new THREE.LineBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.22
      });
      const vaultWireframe = new THREE.LineSegments(edgesGeo, edgesMat);
      vaultWireframe.position.set(0, 0.2, -1.6);
      scene.add(vaultWireframe);
      disposables.push(icoGeo, edgesGeo, edgesMat);

      // Inner Gold Octahedron Accent
      const octGeo = new THREE.OctahedronGeometry(2.1, 0);
      const octEdgesGeo = new THREE.EdgesGeometry(octGeo);
      const octEdgesMat = new THREE.LineBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.24
      });
      const innerCrystal = new THREE.LineSegments(octEdgesGeo, octEdgesMat);
      innerCrystal.position.set(0, 0.2, -1.6);
      scene.add(innerCrystal);
      disposables.push(octGeo, octEdgesGeo, octEdgesMat);

      // 2. 3D Semicircular Auto-Expo Light Pillars
      const pillars = [];
      const pillarGeo = new THREE.BoxGeometry(0.14, 2.8, 0.14);
      disposables.push(pillarGeo);

      for (let i = 0; i < 8; i += 1) {
        const angle = -Math.PI * 0.8 + (i / 7) * (Math.PI * 0.6);
        const radius = 3.4;
        const pMat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0x2e7d32 : 0xd97706,
          transparent: true,
          opacity: 0.18
        });
        const pillar = new THREE.Mesh(pillarGeo, pMat);
        pillar.position.set(Math.cos(angle) * radius, -0.35, Math.sin(angle) * radius - 0.5);
        scene.add(pillar);
        pillars.push({ mesh: pillar, phase: i * 0.65 });
        disposables.push(pMat);
      }

      // 3. Diagonal Showroom Light Sweep Beams
      const beamGeo = new THREE.PlaneGeometry(0.45, 9.5);
      const beamMat1 = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide
      });
      const beamMat2 = new THREE.MeshBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide
      });
      const beam1 = new THREE.Mesh(beamGeo, beamMat1);
      beam1.position.set(-2.2, 0.4, -2.4);
      beam1.rotation.z = -0.45;
      const beam2 = new THREE.Mesh(beamGeo, beamMat2);
      beam2.position.set(2.2, 0.4, -2.4);
      beam2.rotation.z = 0.45;
      scene.add(beam1, beam2);
      disposables.push(beamGeo, beamMat1, beamMat2);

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

        // Rotate geodesic vault & inner gold crystal in opposite directions
        vaultWireframe.rotation.y = t * 0.35;
        vaultWireframe.rotation.x = Math.sin(t * 0.5) * 0.12;
        innerCrystal.rotation.y = -t * 0.55;
        innerCrystal.rotation.z = t * 0.25;

        // Float expo pillars gently
        pillars.forEach(({ mesh, phase }) => {
          mesh.position.y = -0.35 + Math.sin(t * 2.2 + phase) * 0.22;
        });

        // Subtle light-beam sweep
        beam1.position.x = -2.2 + Math.sin(t * 1.3) * 0.6;
        beam2.position.x = 2.2 - Math.sin(t * 1.3) * 0.6;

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
      {/* Three.js 3D Geodesic Vault & Auto-Expo Pillars Canvas */}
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

        {/* Shared-Element Hero Car Gliding In From the Side */}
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
