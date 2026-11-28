import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Tech3DScrolledBackground
 * 
 * True Scroll-Driven 3D Animation & Video Engine.
 * 
 * Features:
 * - Direct scroll-scrubbed video playback: Scrolling down advances the video frame-by-frame;
 *   scrolling up plays it in reverse; stopping holds the frame.
 * - Deep 3D Three.js camera flight through cyber terrain, orbital rings, and neural particles.
 * - 3D cursor tilt and depth parallax.
 * - High-contrast dark vignette ensuring 100% typography legibility.
 * - Clean, distraction-free aesthetic with no HUD pills or telemetry badges.
 */
export default function Tech3DScrolledBackground() {
  const mountRef = useRef(null);
  const videoRef = useRef(null);

  const [videoLoaded, setVideoLoaded] = useState(false);

  const scrollRef = useRef({ current: 0, target: 0 });
  const videoTimeRef = useRef({ current: 0, target: 0, duration: 0 });
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const animFrameId = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Skip heavy WebGL loop on mobile or reduced-motion preference to keep TBT near 0ms
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (window.innerWidth < 768 || prefersReduced) {
      return;
    }

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.04);

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 1000);
    camera.position.set(0, 2.5, 15);

    const renderer = new THREE.WebGLRenderer({
      powerPreference: 'high-performance',
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Root Group for 3D Tech Objects
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // -------------------------------------------------------------
    // A. 3D CYBERNETIC TERRAIN GRID (Digital Matrix Highway)
    // -------------------------------------------------------------
    const gridCols = 38;
    const gridRows = 38;
    const gridGeo = new THREE.PlaneGeometry(60, 60, gridCols, gridRows);
    gridGeo.rotateX(-Math.PI / 2.2);
    gridGeo.translate(0, -3.5, -4);

    const posAttr = gridGeo.attributes.position;
    const originalZ = new Float32Array(posAttr.count);
    for (let i = 0; i < posAttr.count; i++) {
      originalZ[i] = posAttr.getZ(i);
    }

    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8, // Vibrant Cyan
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const cyberGrid = new THREE.Mesh(gridGeo, gridMat);
    worldGroup.add(cyberGrid);

    // -------------------------------------------------------------
    // B. QUANTUM NEURAL PARTICLES (Ambient 3D Constellation)
    // -------------------------------------------------------------
    const particleCount = 650;
    const particleGeo = new THREE.BufferGeometry();
    const particleCoords = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const palette = [
      new THREE.Color(0x38bdf8), // Cyan
      new THREE.Color(0x60a5fa), // Royal Blue
      new THREE.Color(0xf97316), // Sunset Solar Amber
      new THREE.Color(0x818cf8), // Indigo
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      particleCoords[i3] = (Math.random() - 0.5) * 45;
      particleCoords[i3 + 1] = (Math.random() - 0.5) * 35;
      particleCoords[i3 + 2] = (Math.random() - 0.5) * 40 - 4;

      const col = palette[Math.floor(Math.random() * palette.length)];
      particleColors[i3] = col.r;
      particleColors[i3 + 1] = col.g;
      particleColors[i3 + 2] = col.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particleCoords, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const neuralCloud = new THREE.Points(particleGeo, particleMat);
    worldGroup.add(neuralCloud);

    // -------------------------------------------------------------
    // C. HOLOGRAPHIC TECH ORBITAL RINGS & CENTRAL NUCLEUS
    // -------------------------------------------------------------
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 1.2, -3);
    worldGroup.add(coreGroup);

    // Core Icosahedron Wireframe
    const coreGeo = new THREE.IcosahedronGeometry(1.6, 1);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Ring 1: Neon Cyan Orbital
    const ring1Geo = new THREE.TorusGeometry(3.0, 0.03, 12, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    coreGroup.add(ring1);

    // Ring 2: Solar Amber Orbital
    const ring2Geo = new THREE.TorusGeometry(3.5, 0.025, 12, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.6,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 3.5;
    ring2.rotation.y = Math.PI / 5;
    coreGroup.add(ring2);

    // -------------------------------------------------------------
    // D. SCROLL-BASED VIDEO SCRUBBING & 3D CAMERA DYNAMICS
    // -------------------------------------------------------------
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const progress = total > 0 ? Math.min(Math.max(scrollY / total, 0), 1) : 0;
      
      scrollRef.current.target = progress;

      // Calculate video scrub target time based on scroll progress
      if (videoTimeRef.current.duration > 0) {
        videoTimeRef.current.target = progress * videoTimeRef.current.duration;
      }
    };

    const handleMouseMove = (e) => {
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    // Configure Video for Scroll Scrubbing
    const video = videoRef.current;
    if (video) {
      video.pause();
      const onMetadata = () => {
        videoTimeRef.current.duration = video.duration || 5;
        setVideoLoaded(true);
        handleScroll();
      };

      if (video.readyState >= 1) {
        onMetadata();
      } else {
        video.addEventListener('loadedmetadata', onMetadata);
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('resize', handleResize);
    handleScroll();

    // -------------------------------------------------------------
    // E. 60FPS ANIMATION LOOP (DAMPENED SCROLL & PARALLAX)
    // -------------------------------------------------------------
    let clock = new THREE.Clock();
    let isVisible = true;

    const handleVisibility = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // Smooth dampened scroll interpolation
      const scroll = scrollRef.current;
      scroll.current += (scroll.target - scroll.current) * 0.085;

      // Smooth video time scrub interpolation
      if (videoRef.current && videoTimeRef.current.duration > 0) {
        const vt = videoTimeRef.current;
        vt.current += (vt.target - vt.current) * 0.12;

        // Apply frame scrub if difference is noticeable
        if (Math.abs(videoRef.current.currentTime - vt.current) > 0.02) {
          videoRef.current.currentTime = vt.current;
        }
      }

      // Smooth mouse interpolation
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      const sp = scroll.current;

      // 1. Animate Cyber Terrain Waves (Responsive to Scroll Velocity)
      const positions = gridGeo.attributes.position;
      const waveSpeed = elapsed * 0.8 + sp * 8.0;
      for (let i = 0; i < positions.count; i++) {
        const vx = positions.getX(i);
        const vy = positions.getY(i);
        const z = Math.sin(vx * 0.22 + waveSpeed) * 0.7 + Math.cos(vy * 0.22 + waveSpeed * 0.8) * 0.55;
        positions.setZ(i, originalZ[i] + z);
      }
      positions.needsUpdate = true;

      // 2. Orbital Ring & Core Rotation driven by Scroll + Time
      ring1.rotation.z = elapsed * 0.15 + sp * Math.PI * 2;
      ring2.rotation.z = -elapsed * 0.12 - sp * Math.PI * 1.8;
      coreMesh.rotation.x = elapsed * 0.1 + sp * Math.PI;
      coreMesh.rotation.y = elapsed * 0.15 + sp * Math.PI * 1.5;

      // 3. Neural Cloud Drift & Depth
      neuralCloud.rotation.y = elapsed * 0.02 + sp * Math.PI * 0.8;
      neuralCloud.position.z = sp * 8.0;

      // 4. SCROLL-DRIVEN 3D CAMERA FLIGHT
      // The camera descends, dollies through 3D space, and tilts based directly on scroll progress:
      camera.position.z = 15 - sp * 8.0 + mouse.x * 0.4;
      camera.position.y = 2.5 - sp * 6.0 + mouse.y * 0.5;
      camera.position.x = Math.sin(sp * Math.PI * 1.5) * 2.2 + mouse.x * 0.9;

      camera.rotation.x = -0.12 + sp * 0.38 + mouse.y * 0.06;
      camera.rotation.y = -mouse.x * 0.08 + Math.sin(sp * Math.PI) * 0.15;

      worldGroup.rotation.y = sp * Math.PI * 0.75;
      coreGroup.position.y = 1.2 + Math.sin(sp * Math.PI * 2) * 1.1;
      coreGroup.scale.setScalar(1 + Math.sin(sp * Math.PI) * 0.25);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
      gridGeo.dispose();
      gridMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-slate-950">
      
      {/* 1. True Scroll-Scrubbed Tech Video Layer */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          className={`w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${
            videoLoaded ? 'opacity-60' : 'opacity-0'
          }`}
          style={{
            filter: 'contrast(1.08) brightness(0.85) saturate(1.15)',
            transform: 'scale(1.04)',
          }}
        >
          <source src="/tech-bg.mp4" type="video/mp4" />
        </video>
      </div>

      {/* 2. WebGL 3D Interactive Three.js Canvas Layer */}
      <div 
        ref={mountRef} 
        className="absolute inset-0 w-full h-full mix-blend-screen opacity-90" 
      />

      {/* 3. Dark Vignette & Cyber Gradient Overlays (Guarantees Text Readability) */}
      <div 
        className="absolute inset-0 pointer-events-none" 
        style={{
          background: 'radial-gradient(circle at 50% 45%, rgba(2, 6, 23, 0.25) 0%, rgba(2, 6, 23, 0.78) 65%, rgba(2, 6, 23, 0.97) 100%)'
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-transparent to-slate-950/90 pointer-events-none" />

      {/* Subtle Neon Glow Accents */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[400px] bg-blue-600/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-orange-500/10 rounded-full blur-[160px] pointer-events-none" />

    </div>
  );
}
