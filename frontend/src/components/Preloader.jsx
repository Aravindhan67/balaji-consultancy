import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import * as THREE from 'three';
import { resolveImageUrl } from '../utils/imageUrl';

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
      scene.fog = new THREE.Fog(0xf2ede4, 6, 22);

      const camera = new THREE.PerspectiveCamera(
        54,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        100
      );
      camera.position.set(0, 1.35, 6.2);
      camera.lookAt(0, -0.1, -4);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);

      // 1. Moving 3D Highway Lane Dashes (Center Gold + Side Farmer Green Rails)
      const dashGeo = new THREE.BoxGeometry(0.14, 0.02, 1.1);
      const centerMat = new THREE.MeshBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.65
      });
      const sideMat = new THREE.MeshBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.45
      });
      disposables.push(dashGeo, centerMat, sideMat);

      const roadDashes = [];
      for (let i = 0; i < 12; i += 1) {
        const z = -18 + i * 2.2;
        const centerDash = new THREE.Mesh(dashGeo, centerMat);
        centerDash.position.set(0, -1.25, z);
        const leftDash = new THREE.Mesh(dashGeo, sideMat);
        leftDash.position.set(-2.4, -1.25, z);
        const rightDash = new THREE.Mesh(dashGeo, sideMat);
        rightDash.position.set(2.4, -1.25, z);
        scene.add(centerDash, leftDash, rightDash);
        roadDashes.push(centerDash, leftDash, rightDash);
      }

      // 2. Moving 3D Floating Wireframe Blocks Flying Past Both Sides
      const boxGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
      const boxEdges = new THREE.EdgesGeometry(boxGeo);
      const greenEdgeMat = new THREE.LineBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.45
      });
      const goldEdgeMat = new THREE.LineBasicMaterial({
        color: 0xd97706,
        transparent: true,
        opacity: 0.48
      });
      disposables.push(boxGeo, boxEdges, greenEdgeMat, goldEdgeMat);

      const flyingBlocks = [];
      for (let i = 0; i < 24; i += 1) {
        const side = i % 2 === 0 ? -1 : 1;
        const block = new THREE.LineSegments(boxEdges, i % 3 === 0 ? goldEdgeMat : greenEdgeMat);
        block.position.set(
          side * (2.6 + Math.random() * 4.5),
          -0.6 + Math.random() * 3.2,
          -20 + Math.random() * 24
        );
        const s = 0.6 + Math.random() * 1.1;
        block.scale.set(s, s, s);
        scene.add(block);
        flyingBlocks.push({
          mesh: block,
          speed: 0.08 + Math.random() * 0.09,
          rotSpeed: (Math.random() - 0.5) * 0.03
        });
      }

      // 3. Moving 3D Speed Streaks in Upper Sky
      const streakCount = 48;
      const streakPos = new Float32Array(streakCount * 6);
      const streakSpeeds = [];
      for (let i = 0; i < streakCount; i += 1) {
        const x = (Math.random() - 0.5) * 14;
        const y = 0.2 + Math.random() * 4.5;
        const z = -20 + Math.random() * 24;
        const len = 0.9 + Math.random() * 1.1;
        streakPos.set([x, y, z, x, y, z + len], i * 6);
        streakSpeeds.push(0.14 + Math.random() * 0.14);
      }
      const streakGeo = new THREE.BufferGeometry();
      streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPos, 3));
      const streakMat = new THREE.LineBasicMaterial({
        color: 0x2e7d32,
        transparent: true,
        opacity: 0.32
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

      const animate = () => {
        // Rush highway lane dashes toward the viewer
        roadDashes.forEach((dash) => {
          dash.position.z += 0.14;
          if (dash.position.z > 6.5) {
            dash.position.z -= 26.4;
          }
        });

        // Fly & spin 3D wireframe blocks past the car
        flyingBlocks.forEach((item) => {
          item.mesh.position.z += item.speed;
          item.mesh.rotation.x += item.rotSpeed;
          item.mesh.rotation.y += item.rotSpeed * 1.2;
          if (item.mesh.position.z > 6.5) {
            item.mesh.position.z = -20;
          }
        });

        // Advance sky speed streaks
        const sAttr = streakGeo.attributes.position;
        for (let i = 0; i < streakCount; i += 1) {
          const spd = streakSpeeds[i];
          const x = sAttr.getX(i * 2);
          const y = sAttr.getY(i * 2);
          let z1 = sAttr.getZ(i * 2) + spd;
          let z2 = sAttr.getZ(i * 2 + 1) + spd;
          if (z1 > 6.5) {
            const len = z2 - z1;
            z1 = -20;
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
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-[#FAF8F5] via-[#F2EDE4] to-[#E9E2D6] px-4 overflow-hidden"
    >
      {/* Moving Radial Studio Aura */}
      <motion.div
        aria-hidden="true"
        animate={{ x: ['-10%', '10%', '-10%'], scale: [1, 1.1, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(46, 125, 50, 0.12) 0%, rgba(217, 119, 6, 0.06) 44%, transparent 74%)'
        }}
      />

      {/* Three.js Moving Roadway & 3D Blocks Canvas */}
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

        {/* Shared-Element Hero Car: Smooth Wide Side Sweep */}
        <div className="relative w-full flex items-center justify-center py-2">
          <motion.div
            layoutId="hero-innova-car"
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
            className="relative w-full max-w-[260px] sm:max-w-[330px]"
          >
            {/* Soft Floor Contact Shadow */}
            <div
              aria-hidden="true"
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[82%] h-7 bg-[#111111]/30 blur-xl rounded-full pointer-events-none"
            />

            <img
              src={resolveImageUrl('/static-uploads/hero-studio-innova-front.png')}
              alt="Sri Balaji Certified Toyota Innova Crysta"
              width="739"
              height="655"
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
