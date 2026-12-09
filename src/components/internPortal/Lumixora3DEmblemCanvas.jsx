import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Lumixora3DEmblemCanvas
 * 
 * Physically based, interactive 3D WebGL experience featuring the Lumixora
 * geometric emblem sculpture crafted with champagne gold and brushed emerald teal materials.
 * Hovering or moving the cursor creates realistic, smooth camera parallax and rotational depth.
 */
export default function Lumixora3DEmblemCanvas({ isLightMode = false }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Dimensions
    let width = container.clientWidth || 480;
    let height = container.clientHeight || 380;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.15, 8.0);
    camera.lookAt(0, 0.05, 0);

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 3. Materials
    const champagneGold = new THREE.MeshStandardMaterial({
      color: 0xF5D6A8,
      metalness: 0.85,
      roughness: 0.22,
      envMapIntensity: 1.0
    });

    const emeraldTeal = new THREE.MeshStandardMaterial({
      color: 0x18B8AC,
      metalness: 0.75,
      roughness: 0.28,
      envMapIntensity: 1.0
    });

    const darkPodiumMat = new THREE.MeshStandardMaterial({
      color: isLightMode ? 0x2A4549 : 0x091D22,
      metalness: 0.6,
      roughness: 0.4
    });

    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: 0xE6C38A,
      metalness: 0.9,
      roughness: 0.2
    });

    // 4. Main 3D Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Center Emblem Group
    const emblemGroup = new THREE.Group();
    emblemGroup.position.y = 0.45;
    rootGroup.add(emblemGroup);

    // ── Build Lumixora Delta Geometric Sculpture ──
    // Create a precision triangular hollow frame prism (The iconic Delta emblem)
    const shape = new THREE.Shape();
    const outerR = 1.35;
    const innerR = 0.75;

    // Outer equilateral triangle with rounded feel
    shape.moveTo(0, outerR);
    shape.lineTo(outerR * Math.cos(Math.PI / 6), -outerR * Math.sin(Math.PI / 6));
    shape.lineTo(-outerR * Math.cos(Math.PI / 6), -outerR * Math.sin(Math.PI / 6));
    shape.closePath();

    // Inner triangle hole
    const holePath = new THREE.Path();
    holePath.moveTo(0, innerR);
    holePath.lineTo(-innerR * Math.cos(Math.PI / 6), -innerR * Math.sin(Math.PI / 6));
    holePath.lineTo(innerR * Math.cos(Math.PI / 6), -innerR * Math.sin(Math.PI / 6));
    holePath.closePath();
    shape.holes.push(holePath);

    const extrudeSettings = {
      depth: 0.35,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06
    };

    const emblemGeometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    emblemGeometry.center();

    // Multi-material or dual-layered mesh: Gold face, Teal interior core
    const emblemMesh = new THREE.Mesh(emblemGeometry, champagneGold);
    emblemGroup.add(emblemMesh);

    // Inner floating teal jewel pyramid
    const innerCoreGeo = new THREE.ConeGeometry(0.38, 0.6, 3);
    innerCoreGeo.rotateX(Math.PI);
    innerCoreGeo.center();
    const innerCoreMesh = new THREE.Mesh(innerCoreGeo, emeraldTeal);
    innerCoreMesh.position.set(0, -0.05, 0.02);
    emblemGroup.add(innerCoreMesh);

    // ── Circular Stepped Podium ──
    const podiumGroup = new THREE.Group();
    podiumGroup.position.y = -0.58;
    rootGroup.add(podiumGroup);

    // Soft grounded radial contact shadow
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const shadowCtx = shadowCanvas.getContext('2d');
    const shadowGrad = shadowCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
    shadowGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.35)');
    shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    shadowCtx.fillStyle = shadowGrad;
    shadowCtx.fillRect(0, 0, 256, 256);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.8,
      depthWrite: false
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.y = -0.11;
    podiumGroup.add(shadowMesh);

    // Lower tier
    const baseCylGeo = new THREE.CylinderGeometry(1.75, 1.95, 0.20, 64);
    const baseCylMesh = new THREE.Mesh(baseCylGeo, darkPodiumMat);
    podiumGroup.add(baseCylMesh);

    // Gold rim ring on base
    const rimGeo = new THREE.TorusGeometry(1.76, 0.022, 16, 64);
    rimGeo.rotateX(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, goldAccentMat);
    rimMesh.position.y = 0.10;
    podiumGroup.add(rimMesh);

    // Upper platform tier
    const topCylGeo = new THREE.CylinderGeometry(1.35, 1.45, 0.20, 64);
    const topCylMesh = new THREE.Mesh(topCylGeo, darkPodiumMat);
    topCylMesh.position.y = 0.20;
    podiumGroup.add(topCylMesh);

    // Front LUMIXORA brand badge
    const brandCanvas = document.createElement('canvas');
    brandCanvas.width = 512;
    brandCanvas.height = 128;
    const brandCtx = brandCanvas.getContext('2d');
    brandCtx.clearRect(0, 0, 512, 128);
    brandCtx.fillStyle = '#F5D6A8';
    brandCtx.font = 'bold 30px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    brandCtx.textAlign = 'center';
    brandCtx.textBaseline = 'middle';
    brandCtx.letterSpacing = '10px';
    brandCtx.fillText('L U M I X O R A', 256, 64);
    const brandTexture = new THREE.CanvasTexture(brandCanvas);
    const brandGeo = new THREE.PlaneGeometry(1.4, 0.32);
    const brandMat = new THREE.MeshBasicMaterial({
      map: brandTexture,
      transparent: true,
      opacity: 0.95
    });
    const brandMesh = new THREE.Mesh(brandGeo, brandMat);
    brandMesh.position.set(0, 0.20, 1.46);
    podiumGroup.add(brandMesh);

    const topRimGeo = new THREE.TorusGeometry(1.36, 0.02, 16, 64);
    topRimGeo.rotateX(Math.PI / 2);
    const topRimMesh = new THREE.Mesh(topRimGeo, goldAccentMat);
    topRimMesh.position.y = 0.30;
    podiumGroup.add(topRimMesh);

    // ── Glowing Orbital Rings (contained within podium footprint) ──
    const ring1Geo = new THREE.TorusGeometry(1.6, 0.012, 16, 100);
    ring1Geo.rotateX(Math.PI / 2.3);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x18B8AC, transparent: true, opacity: 0.55 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.position.y = -0.15;
    rootGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(1.7, 0.01, 16, 100);
    ring2Geo.rotateX(Math.PI / 2.2);
    ring2Geo.rotateY(0.4);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0xF5D6A8, transparent: true, opacity: 0.35 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.position.y = -0.12;
    rootGroup.add(ring2);

    // 5. Studio Lighting
    // Warm key light
    const keyLight = new THREE.DirectionalLight(0xF8E2C2, 2.8);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    // Emerald teal rim light
    const rimLight = new THREE.DirectionalLight(0x18B8AC, 3.2);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    // Soft frontal champagne fill
    const fillLight = new THREE.PointLight(0xF5D6A8, 1.8, 15);
    fillLight.position.set(0, 1.5, 3.5);
    scene.add(fillLight);

    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x0C282C, 1.2);
    scene.add(ambientLight);

    // 6. Interactive Cursor Tracking
    let targetRotY = 0;
    let targetRotX = 0;
    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseX = x;
      mouseY = y;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 7. Render Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Gentle floating oscillation
      emblemGroup.position.y = 0.45 + Math.sin(elapsedTime * 1.5) * 0.08;

      // Subtle orbital rotation of rings
      ring1.rotation.z = elapsedTime * 0.25;
      ring2.rotation.z = -elapsedTime * 0.18;

      // Cursor parallax tracking with soft damping
      targetRotY = mouseX * 0.45 + Math.sin(elapsedTime * 0.6) * 0.15;
      targetRotX = mouseY * 0.25;

      emblemGroup.rotation.y += (targetRotY - emblemGroup.rotation.y) * 0.05;
      emblemGroup.rotation.x += (targetRotX - emblemGroup.rotation.x) * 0.05;
      rootGroup.rotation.y = Math.sin(elapsedTime * 0.3) * 0.08;

      camera.lookAt(0, 0.05, 0);
      renderer.render(scene, camera);
    };

    animate();

    // 8. Responsive Resize Observer
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 480;
      height = container.clientHeight || 400;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      camera.lookAt(0, 0.05, 0);
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      emblemGeometry.dispose();
      innerCoreGeo.dispose();
      baseCylGeo.dispose();
      topCylGeo.dispose();
      rimGeo.dispose();
      topRimGeo.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      shadowGeo.dispose();
      shadowTexture.dispose();
      shadowMat.dispose();
      brandGeo.dispose();
      brandTexture.dispose();
      brandMat.dispose();
      champagneGold.dispose();
      emeraldTeal.dispose();
      darkPodiumMat.dispose();
      goldAccentMat.dispose();
      ring1Mat.dispose();
      ring2Mat.dispose();
      renderer.dispose();
    };
  }, [isLightMode]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[360px] sm:h-[400px] lg:h-[440px] relative flex items-center justify-center pointer-events-none select-none"
      style={{ touchAction: 'none' }}
    />
  );
}
