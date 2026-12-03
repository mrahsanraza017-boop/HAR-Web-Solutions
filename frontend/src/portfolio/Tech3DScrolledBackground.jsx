import React, { useEffect, useRef, useState } from 'react';

// Golden-ratio 3D Icosahedron vertices & 30 wireframe edges
const PHI = (1 + Math.sqrt(5)) / 2;
const RAW_ICO_VERTS = [
  [-1,  PHI, 0], [ 1,  PHI, 0], [-1, -PHI, 0], [ 1, -PHI, 0],
  [ 0, -1,  PHI], [ 0,  1,  PHI], [ 0, -1, -PHI], [ 0,  1, -PHI],
  [ PHI, 0, -1], [ PHI, 0,  1], [-PHI, 0, -1], [-PHI, 0,  1],
].map(([x, y, z]) => {
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len];
});

const ICO_EDGES = [
  [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
  [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
  [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
  [4, 9], [9, 8], [8, 6], [6, 2], [2, 4],
  [1, 9], [5, 4], [11, 2], [10, 6], [7, 8],
  [9, 5], [4, 11], [2, 10], [6, 7], [8, 1],
];

/**
 * Tech3DScrolledBackground
 *
 * High-FPS, zero-dependency 3D-projected Canvas & deferred ambient video engine.
 * Eliminates heavy external WebGL bundle weight while delivering real-time 3D perspective
 * terrain waves, rotating icosahedron nucleus, dual tilted orbital rings, neural particle cloud,
 * and scroll/cursor parallax across both Desktop and Mobile viewports.
 */
export default function Tech3DScrolledBackground() {
  const mountRef = useRef(null);
  const videoWrapperRef = useRef(null);
  const videoRef = useRef(null);
  const [videoLoaded, setVideoLoaded] = useState(false);

  const scrollRef = useRef({ current: 0, target: 0 });
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const animFrameId = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    let prefersReduced = Boolean(motionQuery && motionQuery.matches);

    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let width = window.innerWidth || 1024;
    let height = window.innerHeight || 768;
    let isMobile = width < 768;

    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      return () => {
        if (container.contains(canvas)) container.removeChild(canvas);
      };
    }

    const updateSize = () => {
      width = window.innerWidth || 1024;
      height = window.innerHeight || 768;
      isMobile = width < 768;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.15);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      scrollRef.current.target = Math.min(Math.max(scrollY / maxScroll, 0), 1);
    };

    const handleMouseMove = (e) => {
      if (prefersReduced) return;
      mouseRef.current.targetX = (e.clientX / (width || 1)) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / (height || 1)) * 2 + 1;
    };

    const handleDeviceOrientation = (e) => {
      if (prefersReduced || e.gamma == null || e.beta == null) return;
      mouseRef.current.targetX = Math.max(-1, Math.min(1, e.gamma / 35));
      mouseRef.current.targetY = Math.max(-1, Math.min(1, (e.beta - 35) / 35));
    };

    window.addEventListener('resize', updateSize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });

    let isVisible = !document.hidden;
    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (videoRef.current) {
        if (!isVisible || prefersReduced) {
          videoRef.current.pause();
        } else if (videoRef.current.getAttribute('src')) {
          videoRef.current.play().catch(() => {});
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const onMotionChange = (ev) => {
      prefersReduced = ev.matches;
      if (videoRef.current) {
        if (prefersReduced) videoRef.current.pause();
      }
    };
    if (motionQuery && typeof motionQuery.addEventListener === 'function') {
      motionQuery.addEventListener('change', onMotionChange);
    }

    // Defer compressed background video attachment until after initial paint settles
    let videoTimer = null;
    if (videoRef.current && !prefersReduced) {
      videoTimer = window.setTimeout(() => {
        const vid = videoRef.current;
        if (!vid || !isVisible || prefersReduced) return;
        if (!vid.getAttribute('src')) {
          vid.src = '/tech-bg.mp4';
          vid.load();
        }
        vid.play().catch(() => {});
      }, 900);
    }

    // 3D Particle cloud data
    const particleCount = isMobile ? 110 : 210;
    const palette = ['#38bdf8', '#60a5fa', '#f97316', '#818cf8'];
    const particles = Array.from({ length: particleCount }, () => {
      const colorIdx = Math.floor(Math.random() * palette.length);
      return {
        x: (Math.random() - 0.5) * 34,
        y: (Math.random() - 0.5) * 22,
        z: Math.random() * 28 - 10,
        size: 0.9 + Math.random() * 1.9,
        colorIdx,
        color: palette[colorIdx],
        alpha: 0.45 + Math.random() * 0.45,
      };
    });

    // Reusable buffers for terrain projection (zero GC pressure per frame)
    const cols = isMobile ? 13 : 20;
    const rows = isMobile ? 11 : 16;
    const gridPx = new Float32Array((cols + 1) * (rows + 1));
    const gridPy = new Float32Array((cols + 1) * (rows + 1));
    const gridVis = new Uint8Array((cols + 1) * (rows + 1));

    const icoPx = new Float32Array(RAW_ICO_VERTS.length);
    const icoPy = new Float32Array(RAW_ICO_VERTS.length);

    const startTime = performance.now();
    let initializedSize = false;
    let lastRenderTime = 0;

    const projectPoint = (x, y, z, camX, camY, camZ, fov, cx, cy) => {
      const dz = camZ - z;
      if (dz <= 0.6) return null;
      const scale = fov / dz;
      return [cx + (x - camX) * scale, cy - (y - camY) * scale, scale, dz];
    };

    const drawRing3D = (radius, rotX, rotY, rotZ, segments, color, alpha, camX, camY, camZ, fov, cx, cy, centerY, centerZ) => {
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosZ = Math.cos(rotZ), sinZ = Math.sin(rotZ);

      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        let x = Math.cos(theta) * radius;
        let y = Math.sin(theta) * radius;
        let z = 0;

        // Rotate Z
        const x1 = x * cosZ - y * sinZ;
        const y1 = x * sinZ + y * cosZ;
        // Rotate X
        const y2 = y1 * cosX - z * sinX;
        const z2 = y1 * sinX + z * cosX;
        // Rotate Y
        const x3 = x1 * cosY + z2 * sinY;
        const z3 = -x1 * sinY + z2 * cosY;

        const pt = projectPoint(x3, y2 + centerY, z3 + centerZ, camX, camY, camZ, fov, cx, cy);
        if (!pt) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(pt[0], pt[1]);
          started = true;
        } else {
          ctx.lineTo(pt[0], pt[1]);
        }
      }
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    };

    const animate = (now) => {
      animFrameId.current = requestAnimationFrame(animate);
      if (!isVisible) return;
      if (initializedSize && now - lastRenderTime < 30) return;
      lastRenderTime = now;

      if (!initializedSize) {
        updateSize();
        handleScroll();
        scrollRef.current.current = scrollRef.current.target;
        initializedSize = true;
      }

      const elapsed = prefersReduced ? 0 : (now - startTime) * 0.001;

      const scroll = scrollRef.current;
      scroll.current += (scroll.target - scroll.current) * 0.09;
      const sp = scroll.current;

      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      // Subtle GPU parallax on ambient video wrapper
      if (videoWrapperRef.current) {
        const offsetY = -sp * 16;
        const scale = 1.04 + sp * 0.04;
        videoWrapperRef.current.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.46;
      const fov = Math.min(width, height) * (isMobile ? 0.95 : 0.88);
      const camZ = (isMobile ? 16.5 : 14.5) - sp * 4.2 + mouse.x * 0.25;
      const camY = 2.4 - sp * 1.4 + mouse.y * 0.42;
      const camX = Math.sin(sp * Math.PI) * 1.1 + mouse.x * 0.65;

      // 1. 3D Cybernetic Terrain Grid
      const gridW = isMobile ? 34 : 46;
      const gridD = isMobile ? 30 : 38;
      const wavePhase = elapsed * 0.8 + sp * 5.2;

      for (let r = 0; r <= rows; r++) {
        const vz = -gridD * 0.72 + (r / rows) * gridD;
        for (let c = 0; c <= cols; c++) {
          const vx = -gridW * 0.5 + (c / cols) * gridW;
          const vy =
            -3.8 +
            Math.sin(vx * 0.22 + wavePhase) * 0.62 +
            Math.cos(vz * 0.24 + wavePhase * 0.8) * 0.48;
          const idx = r * (cols + 1) + c;
          const pt = projectPoint(vx, vy, vz, camX, camY, camZ, fov, cx, cy);
          if (pt) {
            gridPx[idx] = pt[0];
            gridPy[idx] = pt[1];
            gridVis[idx] = 1;
          } else {
            gridVis[idx] = 0;
          }
        }
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = '#38bdf8';
      ctx.globalAlpha = isMobile ? 0.2 : 0.22;
      ctx.beginPath();
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const idx = r * (cols + 1) + c;
          if (!gridVis[idx]) continue;
          if (c < cols && gridVis[idx + 1]) {
            ctx.moveTo(gridPx[idx], gridPy[idx]);
            ctx.lineTo(gridPx[idx + 1], gridPy[idx + 1]);
          }
          if (r < rows && gridVis[idx + cols + 1]) {
            ctx.moveTo(gridPx[idx], gridPy[idx]);
            ctx.lineTo(gridPx[idx + cols + 1], gridPy[idx + cols + 1]);
          }
        }
      }
      ctx.stroke();

      // 2. Central 3D Rotating Icosahedron & Tilted Orbital Rings
      const coreY = 1.0 + Math.sin(sp * Math.PI * 1.5) * 0.45;
      const coreZ = -2.5;
      const coreRadius = (isMobile ? 1.3 : 1.55) * (1 + Math.sin(sp * Math.PI) * 0.14);
      const icoRotX = elapsed * 0.14 + sp * Math.PI * 0.8;
      const icoRotY = elapsed * 0.2 + sp * Math.PI * 1.2 + mouse.x * 0.3;
      const cX = Math.cos(icoRotX), sX = Math.sin(icoRotX);
      const cY = Math.cos(icoRotY), sY = Math.sin(icoRotY);

      for (let i = 0; i < RAW_ICO_VERTS.length; i++) {
        const [vx, vy, vz] = RAW_ICO_VERTS[i];
        const y1 = vy * cX - vz * sX;
        const z1 = vy * sX + vz * cX;
        const x2 = vx * cY + z1 * sY;
        const z2 = -vx * sY + z1 * cY;
        const pt = projectPoint(x2 * coreRadius, y1 * coreRadius + coreY, z2 * coreRadius + coreZ, camX, camY, camZ, fov, cx, cy);
        if (pt) {
          icoPx[i] = pt[0];
          icoPy[i] = pt[1];
        }
      }

      ctx.strokeStyle = '#60a5fa';
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i < ICO_EDGES.length; i++) {
        const [a, b] = ICO_EDGES[i];
        ctx.moveTo(icoPx[a], icoPy[a]);
        ctx.lineTo(icoPx[b], icoPy[b]);
      }
      ctx.stroke();

      drawRing3D(
        coreRadius * 1.9,
        Math.PI / 3,
        mouse.x * 0.2,
        elapsed * 0.16 + sp * Math.PI * 1.5,
        isMobile ? 42 : 60,
        '#38bdf8',
        0.48,
        camX, camY, camZ, fov, cx, cy, coreY, coreZ
      );
      drawRing3D(
        coreRadius * 2.25,
        -Math.PI / 3.5,
        Math.PI / 5 + mouse.y * 0.2,
        -elapsed * 0.13 - sp * Math.PI * 1.3,
        isMobile ? 42 : 60,
        '#f97316',
        0.48,
        camX, camY, camZ, fov, cx, cy, coreY, coreZ
      );

      // 3. 3D Quantum Neural Particles (batched by palette color: 4 draw calls instead of 210)
      const cloudAngle = elapsed * 0.03 + sp * Math.PI * 0.45;
      const cosC = Math.cos(cloudAngle);
      const sinC = Math.sin(cloudAngle);

      for (let cIdx = 0; cIdx < palette.length; cIdx++) {
        ctx.fillStyle = palette[cIdx];
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.colorIdx !== cIdx) continue;
          const rx = p.x * cosC + p.z * sinC;
          const rz = -p.x * sinC + p.z * cosC + sp * 4.5;
          const pt = projectPoint(rx, p.y, rz, camX, camY, camZ, fov, cx, cy);
          if (!pt) continue;
          const radius = Math.max(0.8, Math.min(3.2, p.size * (pt[2] / 75)));
          ctx.moveTo(pt[0] + radius, pt[1]);
          ctx.arc(pt[0], pt[1], radius, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    animFrameId.current = requestAnimationFrame(animate);

    return () => {
      if (videoTimer) window.clearTimeout(videoTimer);
      cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (motionQuery && typeof motionQuery.removeEventListener === 'function') {
        motionQuery.removeEventListener('change', onMotionChange);
      }
      if (container.contains(canvas)) container.removeChild(canvas);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none -z-20 overflow-hidden bg-[#020617]">

      {/* 1. Ambient Tech Video Layer (Deferred compressed playback + GPU scroll parallax) */}
      <div
        ref={videoWrapperRef}
        className="absolute inset-0 w-full h-full overflow-hidden will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.04)' }}
      >
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          onLoadedData={() => setVideoLoaded(true)}
          onCanPlay={() => setVideoLoaded(true)}
          onError={() => setVideoLoaded(false)}
          className={`w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
            videoLoaded ? 'opacity-45' : 'opacity-0'
          }`}
          style={{
            filter: 'contrast(1.08) brightness(0.82) saturate(1.15)',
          }}
        />
      </div>

      {/* 2. Zero-Dependency 3D Perspective Canvas Engine */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full opacity-95"
      />

      {/* 3. Dark Vignette & Cyber Gradient Overlays */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(2, 6, 23, 0.18) 0%, rgba(2, 6, 23, 0.7) 68%, rgba(2, 6, 23, 0.94) 100%)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/75 via-transparent to-[#020617]/85 pointer-events-none" />

      {/* Responsive Subtle Neon Glow Accents (GPU-friendly radial gradients) */}
      <div
        className="absolute top-1/4 left-1/4 w-[320px] h-[260px] sm:w-[760px] sm:h-[520px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, rgba(37, 99, 235, 0.18) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] sm:w-[680px] sm:h-[680px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(249, 115, 22, 0.12) 0%, transparent 70%)' }}
      />

    </div>
  );
}
