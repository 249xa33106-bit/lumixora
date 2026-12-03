import * as THREE from 'three';

/**
 * Builds real, animated 3D educational models for Lumina's classroom desk:
 * - 'solar_system': Sun + orbiting Earth & Mars
 * - 'dna': Double helix backbone + base-pair rungs
 * - 'atom': Nucleus + 3 orbital electron rings
 * - 'geometry': Wireframe + translucent icosahedron
 */
export function detectPropTopic(queryOrTitle = '') {
  const s = (queryOrTitle || '').toLowerCase();
  if (/solar|planet|earth|sun|orbit|gravity|astronomy/.test(s)) return 'solar_system';
  if (/dna|helix|gene|biology|rna|chromosome/.test(s)) return 'dna';
  if (/atom|electron|proton|quantum|bohr|molecule|chemistry/.test(s)) return 'atom';
  if (/geometry|polyhedron|sphere|cube|triangle|quadratic|parabola/.test(s)) return 'geometry';
  return 'atom';
}

export function buildEducationalProp3D(type = 'atom') {
  const group = new THREE.Group();
  group.name = 'LuminaEducationalProp';
  group.position.set(-1.52, 1.04, 0.35);

  // Subtle brass pedestal base
  const baseGeo = new THREE.CylinderGeometry(0.18, 0.21, 0.03, 24);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x3b2f2f, roughness: 0.35, metalness: 0.7 });
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -0.22;
  group.add(baseMesh);

  if (type === 'solar_system') {
    const sun = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.3 })
    );
    group.add(sun);

    const earthOrbit = new THREE.Group();
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 })
    );
    earth.position.x = 0.20;
    earthOrbit.add(earth);
    earthOrbit.userData = { speed: 1.2 };
    group.add(earthOrbit);

    const marsOrbit = new THREE.Group();
    const mars = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 18, 18),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 })
    );
    mars.position.x = 0.28;
    marsOrbit.add(mars);
    marsOrbit.userData = { speed: 0.75 };
    group.add(marsOrbit);
  } else if (type === 'dna') {
    const helix = new THREE.Group();
    const matA = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    const matB = new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.3 });
    const rungMat = new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.4 });
    for (let i = 0; i < 12; i++) {
      const t = (i / 11) * Math.PI * 2.2;
      const y = (i - 5.5) * 0.034;
      const r = 0.085;
      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), matA);
      s1.position.set(Math.cos(t) * r, y, Math.sin(t) * r);
      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), matB);
      s2.position.set(Math.cos(t + Math.PI) * r, y, Math.sin(t + Math.PI) * r);
      const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, r * 2, 8), rungMat);
      rung.position.y = y;
      rung.rotation.z = Math.PI / 2;
      rung.rotation.y = -t;
      helix.add(s1, s2, rung);
    }
    helix.userData = { speed: 0.8 };
    group.add(helix);
  } else if (type === 'geometry') {
    const solid = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.25, metalness: 0.3, transparent: true, opacity: 0.85 })
    );
    const wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.144, 0),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
    );
    const geoGroup = new THREE.Group();
    geoGroup.add(solid, wire);
    geoGroup.userData = { speed: 0.65 };
    group.add(geoGroup);
  } else {
    // Bohr Atom
    const nucleus = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 20, 20),
      new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xbe185d, emissiveIntensity: 0.5, roughness: 0.3 })
    );
    group.add(nucleus);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 });
    const eMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x22d3ee, emissiveIntensity: 0.8 });
    [
      [0.4, 0.2, 1.3],
      [-0.5, 0.8, 1.7],
      [1.1, -0.4, 1.0],
    ].forEach(([rx, rz, spd]) => {
      const orbit = new THREE.Group();
      orbit.rotation.set(rx, 0, rz);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.004, 8, 48), ringMat);
      const electron = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), eMat);
      electron.position.x = 0.17;
      orbit.add(ring, electron);
      orbit.userData = { speed: spd };
      group.add(orbit);
    });
  }

  return group;
}
