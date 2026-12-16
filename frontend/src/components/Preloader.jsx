import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { resolveImageUrl } from '../utils/imageUrl';

function createSoftMistTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(30, 30, 30, 0.42)');
  grad.addColorStop(0.5, 'rgba(45, 45, 45, 0.18)');
  grad.addColorStop(1, 'rgba(30, 30, 30, 0)');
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
        52,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        100
      );
      camera.position.set(0, 0.85, 6.4);
      camera.lookAt(0, 0.05, 0);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // 1. 3D Showroom Speed-Tunnel Rings (Farmer Green & Warm Gold)
      const tunnelRings = [];
      const ringGeo = new THREE.TorusGeometry(2.7, 0.025, 12, 72);
      disposables.push(ringGeo);

      for (let i = 0; i < 6; i += 1) {
        const isGold = i % 2 === 1;
        const ringMat = new THREE.MeshBasicMaterial({
          color: isGold ? 0xd97706 : 0x2e7d32,
          transparent: true,
          opacity: 0.24
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.z = -10 + i * 2.4;
        scene.add(ring);
        tunnelRings.push(ring);
        disposables.push(ringMat);
      }

      // 2. 3D Rotating Showroom Turntable Floor Rings
      const turntableGroup = new THREE.Group();
      turntableGroup.position.set(0, -1.18, 0.6);

      const floorOuterGeo = new THREE.RingGeometry(1.75, 1.84, 64);
      const floorOuterMat = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35
      });
      const floorOuter = new THREE.Mesh(floorOuterGeo, floorOuterMat);
      floorOuter.rotation.x = Math.PI / 2;
      turntableGroup.add(floorOuter);

      const floorInnerGeo = new THREE.RingGeometry(1.25, 1.3, 48, 1, 0, Math.PI * 1.45);
      const floorInnerMat = new THREE.MeshBasicMaterial({
        color: 0xd97706,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4
      });
      const floorInner = new THREE.Mesh(floorInnerGeo, floorInnerMat);
      floorInner.rotation.x = Math.PI / 2;
      turntableGroup.add(floorInner);

      scene.add(turntableGroup);
      disposables.push(floorOuterGeo, floorOuterMat, floorInnerGeo, floorInnerMat);

      // 3. 3D Forward Speed-Lines along tunnel sides
      const streakCount = 32;
      const streakPositions = new Float32Array(streakCount * 6);
      const streakSpeeds = [];
      for (let i = 0; i < streakCount; i += 1) {
        const angle = (i / streakCount) * Math.PI * 2;
        const radius = 2.2 + Math.random() * 1.6;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius * 0.65;
        const zStart = -12 + Math.random() * 14;
        const len = 0.8 + Math.random() * 1.2;
        streakPositions.set([x, y, zStart, x, y, zStart + len], i * 6);
        streakSpeeds.push(0.14 + Math.random() * 0.14);
      }
      const streakGeo = new THREE.BufferGeometry();
      streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
      const streakMat = new THREE.LineBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.25
      });
      const streaks = new THREE.LineSegments(streakGeo, streakMat);
      scene.add(streaks);
      disposables.push(streakGeo, streakMat);

      // 4. Subtle, Reduced Dark Tire Mist (light accent behind tires)
      const mistCount = 36;
      const mistPositions = new Float32Array(mistCount * 3);
      const mistVelocities = [];
      for (let i = 0; i < mistCount; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        mistPositions[i * 3] = side * (0.35 + Math.random() * 0.55);
        mistPositions[i * 3 + 1] = -1.02 + Math.random() * 0.22;
        mistPositions[i * 3 + 2] = -1.4 + Math.random() * 1.6;
        mistVelocities.push({
          vx: side * (0.008 + Math.random() * 0.012),
          vy: 0.005 + Math.random() * 0.009,
          vz: 0.012 + Math.random() * 0.014
        });
      }
      const mistGeo = new THREE.BufferGeometry();
      mistGeo.setAttribute('position', new THREE.BufferAttribute(mistPositions, 3));
      const mistTex = createSoftMistTexture();
      const mistMat = new THREE.PointsMaterial({
        size: 0.48,
        map: mistTex,
        transparent: true,
        opacity: 0.36,
        depthWrite: false
      });
      const mistPoints = new THREE.Points(mistGeo, mistMat);
      scene.add(mistPoints);
      disposables.push(mistGeo, mistTex, mistMat);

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

        // Fly tunnel rings toward viewer
        tunnelRings.forEach((ring, idx) => {
          ring.position.z += 0.11;
          ring.rotation.z = elapsed * (idx % 2 === 0 ? 0.3 : -0.3);
          if (ring.position.z > 5.5) {
            ring.position.z = -9.0;
          }
        });

        // Spin showroom turntable floor arc
        turntableGroup.rotation.y = elapsed * 1.1;

        // Advance 3D speed lines
        const sAttr = streakGeo.getAttribute('position');
        for (let i = 0; i < streakCount; i += 1) {
          const spd = streakSpeeds[i];
          const x = sAttr.getX(i * 2);
          const y = sAttr.getY(i * 2);
          let z1 = sAttr.getZ(i * 2) + spd;
          let z2 = sAttr.getZ(i * 2 + 1) + spd;
          if (z1 > 6) {
            const len = z2 - z1;
            z1 = -12;
            z2 = z1 + len;
          }
          sAttr.setXYZ(i * 2, x, y, z1);
          sAttr.setXYZ(i * 2 + 1, x, y, z2);
        }
        sAttr.needsUpdate = true;

        // Update light tire mist
        const mAttr = mistGeo.getAttribute('position');
        for (let i = 0; i < mistCount; i += 1) {
          const v = mistVelocities[i];
          const side = i % 2 === 0 ? -1 : 1;
          let x = mAttr.getX(i) + v.vx;
          let y = mAttr.getY(i) + v.vy;
          let z = mAttr.getZ(i) + v.vz;
          if (Math.abs(x) > 2.2 || y > 0.4 || z > 2.2) {
            x = side * (0.3 + Math.random() * 0.45);
            y = -1.04 + Math.random() * 0.16;
            z = -1.2 + Math.min(elapsed * 0.9, 1.6);
          }
          mAttr.setXYZ(i, x, y, z);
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
      {/* Three.js 3D Showroom Speed-Tunnel Canvas */}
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

        {/* Shared-Element Hero Car Emerging Back-to-Front */}
        <div className="relative w-full flex items-center justify-center py-2">
          <motion.div
            layoutId="hero-bmw-car"
            initial={{ opacity: 0, scale: 0.2, y: -26 }}
            animate={{
              opacity: [0, 1, 1],
              scale: [0.2, 1.04, 1],
              y: [-26, 5, 0]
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
