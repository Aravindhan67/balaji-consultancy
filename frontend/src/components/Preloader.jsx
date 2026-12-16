import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { resolveImageUrl } from '../utils/imageUrl';

function createSmokeTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(18, 18, 18, 0.88)');
  grad.addColorStop(0.45, 'rgba(38, 38, 38, 0.5)');
  grad.addColorStop(1, 'rgba(20, 20, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export const Preloader = ({ onFinish }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onFinish) onFinish();
    }, 2000);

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
        50,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        100
      );
      camera.position.set(0, 1.35, 6.2);
      camera.lookAt(0, 0.2, 0);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // 1. 3D Rotating Mechanical Gear Halo (Farmer Green)
      const gearGroup = new THREE.Group();
      gearGroup.position.set(0, 0.35, -2.6);

      const ringGeo = new THREE.TorusGeometry(2.1, 0.045, 16, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.28
      });
      const outerRing = new THREE.Mesh(ringGeo, ringMat);
      gearGroup.add(outerRing);

      const innerRingGeo = new THREE.TorusGeometry(1.62, 0.02, 12, 64);
      const innerRingMat = new THREE.MeshBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.25
      });
      gearGroup.add(new THREE.Mesh(innerRingGeo, innerRingMat));

      const toothGeo = new THREE.BoxGeometry(0.18, 0.26, 0.08);
      const toothMat = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.32
      });
      for (let i = 0; i < 16; i += 1) {
        const angle = (i / 16) * Math.PI * 2;
        const tooth = new THREE.Mesh(toothGeo, toothMat);
        tooth.position.set(Math.cos(angle) * 2.22, Math.sin(angle) * 2.22, 0);
        tooth.rotation.z = angle + Math.PI / 2;
        gearGroup.add(tooth);
      }
      scene.add(gearGroup);
      disposables.push(ringGeo, ringMat, innerRingGeo, innerRingMat, toothGeo, toothMat);

      // 2. 3D Moving Studio Floor Grid
      const gridHelper = new THREE.GridHelper(24, 24, 0x2e7d32, 0xd8cfc2);
      gridHelper.position.y = -1.25;
      if (Array.isArray(gridHelper.material)) {
        gridHelper.material.forEach((m) => {
          m.transparent = true;
          m.opacity = 0.35;
        });
      } else {
        gridHelper.material.transparent = true;
        gridHelper.material.opacity = 0.35;
      }
      scene.add(gridHelper);
      disposables.push(gridHelper.geometry, gridHelper.material);

      // 3. 3D Volumetric Black Smoke Particle System (billowing outward as car drives back-to-front)
      const particleCount = 120;
      const positions = new Float32Array(particleCount * 3);
      const velocities = [];
      for (let i = 0; i < particleCount; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        positions[i * 3] = side * (0.25 + Math.random() * 0.9);
        positions[i * 3 + 1] = -0.95 + Math.random() * 0.4;
        positions[i * 3 + 2] = -2.2 + Math.random() * 2.4;
        velocities.push({
          vx: side * (0.015 + Math.random() * 0.025),
          vy: 0.01 + Math.random() * 0.018,
          vz: 0.018 + Math.random() * 0.025
        });
      }
      const smokeGeo = new THREE.BufferGeometry();
      smokeGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const smokeTex = createSmokeTexture();
      const smokeMat = new THREE.PointsMaterial({
        size: 0.95,
        map: smokeTex,
        transparent: true,
        opacity: 0.78,
        depthWrite: false
      });
      const smokePoints = new THREE.Points(smokeGeo, smokeMat);
      scene.add(smokePoints);
      disposables.push(smokeGeo, smokeTex, smokeMat);

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener('resize', handleResize);

      const startTime = performance.now();
      const animate = (now) => {
        const elapsed = (now - startTime) / 1000;

        // Rotate 3D gear halo
        gearGroup.rotation.z = elapsed * 0.55;
        gearGroup.rotation.x = Math.sin(elapsed * 0.9) * 0.14;

        // Scroll 3D floor grid forward toward viewer
        gridHelper.position.z = (elapsed * 3.8) % 1;

        // Update 3D black smoke particles billowing around the approaching car
        const posAttr = smokeGeo.getAttribute('position');
        for (let i = 0; i < particleCount; i += 1) {
          const v = velocities[i];
          const side = i % 2 === 0 ? -1 : 1;
          let x = posAttr.getX(i) + v.vx;
          let y = posAttr.getY(i) + v.vy;
          let z = posAttr.getZ(i) + v.vz;
          if (Math.abs(x) > 3.6 || y > 1.3 || z > 3.2) {
            x = side * (0.2 + Math.random() * 0.75);
            y = -1.0 + Math.random() * 0.25;
            z = -1.8 + Math.min(elapsed * 1.1, 2.2) + (Math.random() - 0.5) * 0.6;
          }
          posAttr.setXYZ(i, x, y, z);
        }
        posAttr.needsUpdate = true;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(animate);
      };
      rafId = requestAnimationFrame(animate);

      return () => {
        window.removeEventListener('resize', handleResize);
        if (rafId) cancelAnimationFrame(rafId);
        disposables.forEach((item) => {
          if (Array.isArray(item)) {
            item.forEach((sub) => sub?.dispose?.());
          } else {
            item?.dispose?.();
          }
        });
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
      {/* Three.js 3D WebGL Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Subtle Farmer Green Studio Spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 52%, rgba(46, 125, 50, 0.12) 0%, rgba(46, 125, 50, 0.03) 45%, transparent 72%)'
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center w-full max-w-2xl">
        {/* Brand Emblem & Title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/95 border border-[#E3DBD0] shadow-xs mb-6"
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

        {/* Shared-Element Hero Car Driving Back-to-Front */}
        <div className="relative w-full flex items-center justify-center py-2">
          <motion.div
            layoutId="hero-bmw-car"
            initial={{ opacity: 0, scale: 0.18, y: -28 }}
            animate={{
              opacity: [0, 1, 1],
              scale: [0.18, 1.05, 1],
              y: [-28, 6, 0]
            }}
            transition={{
              duration: 1.65,
              times: [0, 0.75, 1],
              ease: [0.22, 1, 0.36, 1]
            }}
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
        </div>

        {/* Smooth Progress Bar */}
        <div className="w-52 h-1.5 bg-[#E3DBD0] rounded-full overflow-hidden mt-7">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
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
