import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Tech3DScrolledBackground
 *
 * Responsive Scroll-Driven 3D WebGL & Ambient Video Background Engine.
 * Works smoothly on both Desktop and Mobile viewports, with a Canvas 2D fallback
 * if WebGL is unavailable and graceful handling for prefers-reduced-motion.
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

    const getViewport = () => {
      const width = container.clientWidth || window.innerWidth || 1024;
      const height = container.clientHeight || window.innerHeight || 768;
      return { width, height, isMobile: width < 768 };
    };

    const handleScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      scrollRef.current.target = total > 0 ? Math.min(Math.max(scrollY / total, 0), 1) : 0;
    };

    const handleMouseMove = (e) => {
      if (prefersReduced) return;
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleDeviceOrientation = (e) => {
      if (prefersReduced || e.gamma == null || e.beta == null) return;
      mouseRef.current.targetX = Math.max(-1, Math.min(1, e.gamma / 35));
      mouseRef.current.targetY = Math.max(-1, Math.min(1, (e.beta - 35) / 35));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('deviceorientation', handleDeviceOrientation, { passive: true });
    handleScroll();
    scrollRef.current.current = scrollRef.current.target;

    // Ensure looping ambient video plays smoothly (never frame-seek inside RAF)
    const videoEl = videoRef.current;
    if (videoEl) {
      if (prefersReduced) {
        videoEl.pause();
      } else {
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Autoplay blocked on strict mobile battery mode; 3D WebGL continues seamlessly
          });
        }
      }
    }

    let isVisible = !document.hidden;
    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (videoRef.current) {
        if (!isVisible || prefersReduced) {
          videoRef.current.pause();
        } else {
          videoRef.current.play().catch(() => {});
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // -------------------------------------------------------------
    // Try WebGL Three.js Engine first; fall back to Canvas 2D if unavailable
    // -------------------------------------------------------------
    let cleanupRenderer = () => {};

    const initCanvas2DFallback = () => {
      const canvas = document.createElement('canvas');
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      container.appendChild(canvas);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        cleanupRenderer = () => {
          if (container.contains(canvas)) container.removeChild(canvas);
        };
        return;
      }

      let { width, height, isMobile } = getViewport();
      const updateSize = () => {
        const vp = getViewport();
        width = vp.width;
        height = vp.height;
        isMobile = vp.isMobile;
        const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      updateSize();

      const particleCount = isMobile ? 55 : 110;
      const particles = Array.from({ length: particleCount }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.8 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.00025,
        vy: (Math.random() - 0.5) * 0.00025,
        color: ['#38bdf8', '#60a5fa', '#f97316', '#818cf8'][Math.floor(Math.random() * 4)],
      }));

      const startTime = performance.now();
      const render2D = (now) => {
        animFrameId.current = requestAnimationFrame(render2D);
        if (!isVisible) return;

        const elapsed = prefersReduced ? 0 : (now - startTime) * 0.001;
        const scroll = scrollRef.current;
        scroll.current += (scroll.target - scroll.current) * 0.1;
        const sp = scroll.current;

        ctx.clearRect(0, 0, width, height);

        // Perspective cyber horizon grid
        const horizonY = height * (0.48 - sp * 0.08);
        const gridBottom = height * 1.05;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 1;

        const cols = isMobile ? 10 : 18;
        for (let i = -cols; i <= cols; i++) {
          const topX = width * 0.5 + i * (width * 0.035);
          const bottomX = width * 0.5 + i * (width * 0.18);
          ctx.beginPath();
          ctx.moveTo(topX, horizonY);
          ctx.lineTo(bottomX, gridBottom);
          ctx.stroke();
        }

        const rows = 10;
        const offset = (elapsed * 0.35 + sp * 2.5) % 1;
        for (let r = 0; r < rows; r++) {
          const t = Math.pow((r + offset) / rows, 1.85);
          const y = horizonY + t * (gridBottom - horizonY);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Orbital rings
        const cx = width * 0.5;
        const cy = height * (0.42 - sp * 0.08);
        const baseR = Math.min(width, height) * (isMobile ? 0.24 : 0.2);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(elapsed * 0.18 + sp * Math.PI);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR, baseR * 0.38, 0.35, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-elapsed * 0.32 - sp * Math.PI * 0.5);
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 0, baseR * 1.18, baseR * 0.42, -0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Ambient neural particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!prefersReduced) {
            p.x = (p.x + p.vx + 1) % 1;
            p.y = (p.y + p.vy + 1) % 1;
          }
          const px = p.x * width;
          const py = ((p.y - sp * 0.25 + 1) % 1) * height;
          ctx.fillStyle = p.color;
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      };

      window.addEventListener('resize', updateSize);
      animFrameId.current = requestAnimationFrame(render2D);

      cleanupRenderer = () => {
        cancelAnimationFrame(animFrameId.current);
        window.removeEventListener('resize', updateSize);
        if (container.contains(canvas)) container.removeChild(canvas);
      };
    };

    try {
      let { width, height, isMobile } = getViewport();

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x020617, isMobile ? 0.035 : 0.04);

      const camera = new THREE.PerspectiveCamera(isMobile ? 64 : 52, width / height, 0.1, 1000);
      camera.position.set(0, 2.6, isMobile ? 17 : 15);

      const renderer = new THREE.WebGLRenderer({
        powerPreference: isMobile ? 'default' : 'high-performance',
        antialias: !isMobile,
        alpha: true,
      });
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      container.appendChild(renderer.domElement);

      const worldGroup = new THREE.Group();
      scene.add(worldGroup);

      // A. 3D Cybernetic Terrain Grid (XZ plane with vertical Y waves)
      const gridCols = isMobile ? 22 : 38;
      const gridRows = isMobile ? 22 : 38;
      const gridGeo = new THREE.PlaneGeometry(68, 68, gridCols, gridRows);
      gridGeo.rotateX(-Math.PI / 2.25);
      gridGeo.translate(0, -4.6, -6);

      const posAttr = gridGeo.attributes.position;
      const originalY = new Float32Array(posAttr.count);
      for (let i = 0; i < posAttr.count; i++) {
        originalY[i] = posAttr.getY(i);
      }

      const gridMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: isMobile ? 0.22 : 0.24,
      });
      const cyberGrid = new THREE.Mesh(gridGeo, gridMat);
      worldGroup.add(cyberGrid);

      // B. Quantum Neural Particles
      const particleCount = isMobile ? 240 : 560;
      const particleGeo = new THREE.BufferGeometry();
      const particleCoords = new Float32Array(particleCount * 3);
      const particleColors = new Float32Array(particleCount * 3);

      const palette = [
        new THREE.Color(0x38bdf8),
        new THREE.Color(0x60a5fa),
        new THREE.Color(0xf97316),
        new THREE.Color(0x818cf8),
      ];

      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        particleCoords[i3] = (Math.random() - 0.5) * 44;
        particleCoords[i3 + 1] = (Math.random() - 0.5) * 32;
        particleCoords[i3 + 2] = (Math.random() - 0.5) * 38 - 4;

        const col = palette[Math.floor(Math.random() * palette.length)];
        particleColors[i3] = col.r;
        particleColors[i3 + 1] = col.g;
        particleColors[i3 + 2] = col.b;
      }

      particleGeo.setAttribute('position', new THREE.BufferAttribute(particleCoords, 3));
      particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

      const particleMat = new THREE.PointsMaterial({
        size: isMobile ? 0.2 : 0.16,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
      });
      const neuralCloud = new THREE.Points(particleGeo, particleMat);
      worldGroup.add(neuralCloud);

      // C. Holographic Orbital Rings & Central Nucleus
      const coreGroup = new THREE.Group();
      coreGroup.position.set(0, 1.1, -3);
      worldGroup.add(coreGroup);

      const coreGeo = new THREE.IcosahedronGeometry(1.55, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        wireframe: true,
        transparent: true,
        opacity: 0.36,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreGroup.add(coreMesh);

      const ring1Geo = new THREE.TorusGeometry(2.95, 0.032, 12, isMobile ? 72 : 100);
      const ring1Mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
      });
      const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.rotation.x = Math.PI / 3;
      coreGroup.add(ring1);

      const ring2Geo = new THREE.TorusGeometry(3.45, 0.026, 12, isMobile ? 72 : 100);
      const ring2Mat = new THREE.MeshBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.58,
      });
      const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.x = -Math.PI / 3.5;
      ring2.rotation.y = Math.PI / 5;
      coreGroup.add(ring2);

      const handleResize = () => {
        if (!container) return;
        const vp = getViewport();
        width = vp.width;
        height = vp.height;
        isMobile = vp.isMobile;

        camera.fov = isMobile ? 64 : 52;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
      };
      window.addEventListener('resize', handleResize);

      const onMotionChange = (ev) => {
        prefersReduced = ev.matches;
      };
      if (motionQuery && typeof motionQuery.addEventListener === 'function') {
        motionQuery.addEventListener('change', onMotionChange);
      }

      const clock = new THREE.Clock();
      let contextLost = false;

      const handleContextLost = (e) => {
        e.preventDefault();
        contextLost = true;
        cleanupRenderer();
        initCanvas2DFallback();
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

      const animate = () => {
        if (contextLost) return;
        animFrameId.current = requestAnimationFrame(animate);
        if (!isVisible) return;

        const elapsed = prefersReduced ? 0 : clock.getElapsedTime();

        const scroll = scrollRef.current;
        scroll.current += (scroll.target - scroll.current) * 0.085;
        const sp = scroll.current;

        const mouse = mouseRef.current;
        mouse.x += (mouse.targetX - mouse.x) * 0.05;
        mouse.y += (mouse.targetY - mouse.y) * 0.05;

        // Subtle GPU parallax on the ambient video wrapper
        if (videoWrapperRef.current) {
          const offsetY = -sp * 18;
          const scale = 1.05 + sp * 0.04;
          videoWrapperRef.current.style.transform = `translate3d(0, ${offsetY.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
        }

        // 1. Cyber Terrain vertical waves (smoothly undulating in Y across X and Z)
        const positions = gridGeo.attributes.position;
        const waveSpeed = elapsed * 0.75 + sp * 6.0;
        for (let i = 0; i < positions.count; i++) {
          const vx = positions.getX(i);
          const vz = positions.getZ(i);
          const wave =
            Math.sin(vx * 0.2 + waveSpeed) * 0.65 +
            Math.cos(vz * 0.2 + waveSpeed * 0.8) * 0.5;
          positions.setY(i, originalY[i] + wave);
        }
        positions.needsUpdate = true;

        // 2. Orbital rings & core rotation
        ring1.rotation.z = elapsed * 0.16 + sp * Math.PI * 1.6;
        ring2.rotation.z = -elapsed * 0.13 - sp * Math.PI * 1.4;
        coreMesh.rotation.x = elapsed * 0.1 + sp * Math.PI * 0.8;
        coreMesh.rotation.y = elapsed * 0.15 + sp * Math.PI * 1.2;

        // 3. Neural cloud drift
        neuralCloud.rotation.y = elapsed * 0.02 + sp * Math.PI * 0.5;
        neuralCloud.position.z = sp * 5.0;

        // 4. Smooth scroll-driven 3D camera flight (always safely above the grid)
        const baseZ = isMobile ? 17 : 15;
        camera.position.z = baseZ - sp * 5.5 + mouse.x * 0.25;
        camera.position.y = 2.6 - sp * 2.1 + mouse.y * 0.45;
        camera.position.x = Math.sin(sp * Math.PI) * 1.4 + mouse.x * 0.75;
        camera.lookAt(mouse.x * 0.3, 0.2 - sp * 0.4 + mouse.y * 0.25, -3);

        worldGroup.rotation.y = sp * Math.PI * 0.35;
        coreGroup.position.y = 1.1 + Math.sin(sp * Math.PI * 1.5) * 0.5;
        const baseCoreScale = isMobile ? 0.82 : 1.0;
        coreGroup.scale.setScalar(baseCoreScale * (1 + Math.sin(sp * Math.PI) * 0.15));

        renderer.render(scene, camera);
      };

      animate();

      cleanupRenderer = () => {
        cancelAnimationFrame(animFrameId.current);
        window.removeEventListener('resize', handleResize);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        if (motionQuery && typeof motionQuery.removeEventListener === 'function') {
          motionQuery.removeEventListener('change', onMotionChange);
        }
        if (container && renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
        gridGeo.dispose();
        gridMat.dispose();
        particleGeo.dispose();
        particleMat.dispose();
        coreGeo.dispose();
        coreMat.dispose();
        ring1Geo.dispose();
        ring1Mat.dispose();
        ring2Geo.dispose();
        ring2Mat.dispose();
        renderer.dispose();
      };
    } catch (err) {
      initCanvas2DFallback();
    }

    return () => {
      cleanupRenderer();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none -z-20 overflow-hidden bg-[#020617]">

      {/* 1. Ambient Tech Video Layer (Native smooth playback + GPU scroll parallax) */}
      <div
        ref={videoWrapperRef}
        className="absolute inset-0 w-full h-full overflow-hidden will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0) scale(1.05)' }}
      >
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedData={() => setVideoLoaded(true)}
          onCanPlay={() => setVideoLoaded(true)}
          onError={() => setVideoLoaded(false)}
          className={`w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
            videoLoaded ? 'opacity-45' : 'opacity-0'
          }`}
          style={{
            filter: 'contrast(1.08) brightness(0.82) saturate(1.15)',
          }}
        >
          <source src="/tech-bg.mp4" type="video/mp4" />
        </video>
      </div>

      {/* 2. WebGL 3D Interactive Three.js Canvas Layer (or Canvas 2D fallback) */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full mix-blend-screen opacity-95"
      />

      {/* 3. Dark Vignette & Cyber Gradient Overlays (Guarantees Text Readability) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(2, 6, 23, 0.2) 0%, rgba(2, 6, 23, 0.72) 68%, rgba(2, 6, 23, 0.94) 100%)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/75 via-transparent to-[#020617]/85 pointer-events-none" />

      {/* Responsive Subtle Neon Glow Accents */}
      <div className="absolute top-1/4 left-1/4 w-[260px] h-[200px] sm:w-[600px] sm:h-[400px] bg-blue-600/15 rounded-full blur-[90px] sm:blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[240px] h-[240px] sm:w-[500px] sm:h-[500px] bg-orange-500/10 rounded-full blur-[90px] sm:blur-[160px] pointer-events-none" />

    </div>
  );
}
