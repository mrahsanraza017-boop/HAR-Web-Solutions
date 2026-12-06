import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, Compass, Cpu, Layers } from 'lucide-react';

export default function HARInteractive3DModel({ onBookMeeting }) {
  const mountRef = useRef(null);
  const [activeNode, setActiveNode] = useState(null);
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const width = currentMount.clientWidth;
    const height = currentMount.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    // 2. Main 3D Group
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // --- A. Central Globe Sphere (Wireframe & Solid with glowing shader-like aesthetics) ---
    // Outer wireframe sphere
    const sphereGeo = new THREE.SphereGeometry(1.8, 28, 28);
    const wireframeMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6, // Royal Blue
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const globeWire = new THREE.Mesh(sphereGeo, wireframeMat);
    mainGroup.add(globeWire);

    // Inner glowing sphere core (The AI Nucleus)
    const innerGeo = new THREE.IcosahedronGeometry(1.2, 2);
    const innerMat = new THREE.MeshPhongMaterial({
      color: 0x1d4ed8,
      emissive: 0x2563eb,
      emissiveIntensity: 0.6,
      shininess: 90,
      wireframe: true,
      transparent: true,
      opacity: 0.8,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    mainGroup.add(innerCore);

    // Core point light inside the nucleus
    const coreLight = new THREE.PointLight(0xf97316, 2, 8); // Sunset Orange glow
    innerCore.add(coreLight);

    // --- B. The Logo's Signature Orange Orbital Swoosh Rings ---
    // Ring 1: Main tilted orange swoosh
    const ring1Geo = new THREE.TorusGeometry(2.5, 0.04, 16, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xf97316, // Sunset Orange
      transparent: true,
      opacity: 0.85,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 2.7;
    ring1.rotation.y = Math.PI / 5;
    mainGroup.add(ring1);

    // Ring 2: Secondary golden amber counter-orbit
    const ring2Geo = new THREE.TorusGeometry(2.8, 0.025, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b, // Amber
      transparent: true,
      opacity: 0.5,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 3;
    ring2.rotation.y = -Math.PI / 4;
    mainGroup.add(ring2);

    // Ring 3: Deep blue equatorial orbit
    const ring3Geo = new THREE.TorusGeometry(2.2, 0.02, 16, 80);
    const ring3Mat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.4,
    });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.x = Math.PI / 1.8;
    mainGroup.add(ring3);

    // --- C. Orbital Particle Constellation ---
    const particlesCount = 350;
    const positions = new Float32Array(particlesCount * 3);
    const colors = new Float32Array(particlesCount * 3);

    const colorBlue = new THREE.Color(0x3b82f6);
    const colorOrange = new THREE.Color(0xf97316);

    for (let i = 0; i < particlesCount; i++) {
      const radius = 2.0 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      const mixedColor = Math.random() > 0.4 ? colorBlue : colorOrange;
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
    });
    const particleField = new THREE.Points(particlesGeo, particlesMat);
    mainGroup.add(particleField);

    // --- D. 4 Orbiting Tech Satellites (The 4 HAR Core Services) ---
    const satelliteData = [
      { name: "Web Platforms", color: 0xf97316, radius: 2.5, speed: 0.7, tilt: 0.5 },
      { name: "AI Swarms", color: 0x3b82f6, radius: 2.8, speed: -0.5, tilt: -0.6 },
      { name: "Groq LLM", color: 0x6366f1, radius: 2.3, speed: 0.9, tilt: 1.1 },
      { name: "AI Chatbots", color: 0x6366f1, radius: 2.3, speed: 0.9, tilt: 1.1 },
      { name: "Voice AI", color: 0xf59e0b, radius: 2.6, speed: -0.8, tilt: -0.2 },
    ];

    const satellites = satelliteData.map((data) => {
      const satGeo = new THREE.SphereGeometry(0.12, 16, 16);
      const satMat = new THREE.MeshStandardMaterial({
        color: data.color,
        emissive: data.color,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      });
      const satMesh = new THREE.Mesh(satGeo, satMat);

      // Light emitting from satellite
      const satLight = new THREE.PointLight(data.color, 1.2, 3);
      satMesh.add(satLight);

      mainGroup.add(satMesh);
      return { mesh: satMesh, ...data };
    });

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x3b82f6, 2);
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf97316, 2);
    dirLight2.position.set(-5, -5, -3);
    scene.add(dirLight2);

    // 4. Mouse Drag & Orbit Interaction
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let targetRotationX = 0;
    let targetRotationY = 0;

    const onMouseDown = (e) => {
      isDragging = true;
      setIsInteracting(true);
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e) => {
      if (isDragging) {
        const deltaX = e.clientX - previousMousePosition.x;
        const deltaY = e.clientY - previousMousePosition.y;

        targetRotationY += deltaX * 0.006;
        targetRotationX += deltaY * 0.006;

        previousMousePosition = { x: e.clientX, y: e.clientY };
      }
    };

    const onMouseUp = () => {
      isDragging = false;
      setTimeout(() => setIsInteracting(false), 800);
    };

    const onTouchStart = (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        setIsInteracting(true);
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const onTouchMove = (e) => {
      if (isDragging && e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - previousMousePosition.x;
        const deltaY = e.touches[0].clientY - previousMousePosition.y;

        targetRotationY += deltaX * 0.008;
        targetRotationX += deltaY * 0.008;

        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const onTouchEnd = () => {
      isDragging = false;
      setTimeout(() => setIsInteracting(false), 800);
    };

    currentMount.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    currentMount.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // Resize Handler
    const handleResize = () => {
      if (!currentMount) return;
      const newWidth = currentMount.clientWidth;
      const newHeight = currentMount.clientHeight || 480;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // 5. Animation Loop
    let clock = new THREE.Clock();
    let animationFrameId;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth auto rotation + inertia
      if (!isDragging) {
        targetRotationY += 0.004;
      }

      mainGroup.rotation.y += (targetRotationY - mainGroup.rotation.y) * 0.05;
      mainGroup.rotation.x += (targetRotationX - mainGroup.rotation.x) * 0.05;

      // Pulse the inner core
      const scale = 1 + Math.sin(elapsedTime * 2.5) * 0.06;
      innerCore.scale.set(scale, scale, scale);
      innerCore.rotation.y -= 0.008;
      innerCore.rotation.z += 0.005;

      // Rotate Wireframe Globe
      globeWire.rotation.y += 0.002;

      // Rotate Rings in opposite directions
      ring1.rotation.z += 0.008;
      ring2.rotation.z -= 0.006;
      ring3.rotation.z += 0.004;

      // Orbit satellites around the globe
      satellites.forEach((sat) => {
        const angle = elapsedTime * sat.speed;
        sat.mesh.position.x = Math.cos(angle) * sat.radius;
        sat.mesh.position.z = Math.sin(angle) * sat.radius;
        sat.mesh.position.y = Math.sin(angle * 1.5 + sat.tilt) * 0.9;
      });

      // Swirl particles
      particleField.rotation.y += 0.001;
      particleField.rotation.x += 0.0005;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      currentMount.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      currentMount.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);

      if (currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement);
      }
      renderer.dispose();
      sphereGeo.dispose();
      innerGeo.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      ring3Geo.dispose();
      particlesGeo.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] sm:h-[520px] rounded-3xl bg-slate-900/60 border border-slate-800/80 shadow-2xl backdrop-blur-xl overflow-hidden flex flex-col justify-between p-4 sm:p-6 group select-none">

      {/* 3D Ambient Background Lights */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-6 right-6 w-56 h-56 bg-orange-500/15 rounded-full blur-[80px] pointer-events-none" />

      {/* Top 3D HUD Header */}
      <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-inner">
            <Cpu className="w-4 h-4 text-orange-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white tracking-wide">HAR 3D Neural Architecture</h3>
            <p className="text-[10px] text-slate-400 font-mono">Live Interactive WebGL Model</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-ping" />
            60 FPS Engine
          </span>
        </div>
      </div>

      {/* Three.js Canvas Container */}
      <div
        ref={mountRef}
        className="relative z-10 w-full flex-1 cursor-grab active:cursor-grabbing touch-none"
        title="Click and drag to rotate the 3D model"
      />

      {/* Interactive 3D Status Overlay & Services Orbit Grid */}
      <div className="relative z-10 pt-3 border-t border-slate-800/80 space-y-3">

        {/* Interaction Hint & Core Status */}
        <div className="flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-1.5 text-slate-400 font-mono">
            <Compass className="w-3.5 h-3.5 text-orange-400 animate-spin" />
            <span>{isInteracting ? "Rotating 3D Model..." : "Drag to orbit & explore in 3D"}</span>
          </div>
          <span className="text-[10px] font-mono text-blue-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            Sub-300ms Inference
          </span>
        </div>

        {/* 4 Interactive Service Nodes Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[10px]">
          <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-orange-500/40 transition-colors">
            <span className="text-orange-400 font-bold block">Web Solutions</span>
            <span className="text-[9px] text-slate-400">Hostinger & Cloud</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-blue-500/40 transition-colors">
            <span className="text-blue-400 font-bold block">Autonomous AI</span>
            <span className="text-[9px] text-slate-400">Multi-Agent Swarms</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-indigo-500/40 transition-colors">
            <span className="text-indigo-400 font-bold block">Groq AI Chatbots</span>
            <span className="text-[9px] text-slate-400">300+ tok/s Closers</span>
            <span className="text-indigo-400 font-bold block">AI Chatbots</span>
            <span className="text-[9px] text-slate-400">Sales Closers</span>
          </div>
          <div className="p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 transition-colors">
            <span className="text-amber-400 font-bold block">Voice AI Telephony</span>
            <span className="text-[9px] text-slate-400">Live Call Reception</span>
          </div>
        </div>

      </div>

    </div>
  );
}

