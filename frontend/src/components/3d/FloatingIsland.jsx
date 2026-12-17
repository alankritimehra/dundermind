import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const CLOUD_CLUSTERS = [
  { pos: [-15, -3.6, -9], scale: 1.35, speed: 0.22, offset: 0.2 },
  { pos: [14, -4.2, -10], scale: 1.5, speed: 0.18, offset: 1.4 },
  { pos: [-16, -4.8, 8], scale: 1.25, speed: 0.2, offset: 2.8 },
  { pos: [15, -3.8, 9], scale: 1.4, speed: 0.24, offset: 3.9 },
  { pos: [0, -5.6, -15], scale: 1.75, speed: 0.15, offset: 4.5 },
  { pos: [-4, -6.2, 14], scale: 1.65, speed: 0.19, offset: 5.2 },
  { pos: [8, -6.5, 2], scale: 1.4, speed: 0.16, offset: 2.1 },
  { pos: [-9, -5.4, 1], scale: 1.3, speed: 0.21, offset: 0.9 },
];

const PUFF_OFFSETS = [
  [0, 0, 0, 1.3],
  [-1.2, -0.15, 0.25, 0.95],
  [1.25, -0.1, -0.2, 1.0],
  [0.4, 0.35, 0.35, 0.85],
  [-0.5, 0.25, -0.35, 0.82],
];

function CloudCluster({ basePos, scale, speed, offset }) {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.position.x = basePos[0] + Math.sin(t * speed + offset) * 0.95;
    groupRef.current.position.y = basePos[1] + Math.cos(t * speed * 1.2 + offset) * 0.22;
  });

  return (
    <group ref={groupRef} position={basePos} scale={scale}>
      {PUFF_OFFSETS.map(([px, py, pz, radius], idx) => (
        <mesh key={idx} position={[px, py, pz]}>
          <sphereGeometry args={[radius, 14, 12]} />
          <meshStandardMaterial
            color="#e2e8f0"
            roughness={0.95}
            metalness={0}
            transparent
            opacity={0.78}
          />
        </mesh>
      ))}
    </group>
  );
}

function AmbientParticles({ count = 110 }) {
  const pointsRef = useRef(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = Math.random() * 8 - 1.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 26;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: '#fde68a',
      size: 0.085,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    pointsRef.current.rotation.y = t * 0.018;
    pointsRef.current.position.y = Math.sin(t * 0.4) * 0.16;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

export default function FloatingIsland({ children, showParticles = true }) {
  const islandRef = useRef(null);

  // Subtle floating motion for the island platform
  useFrame(({ clock }) => {
    if (!islandRef.current) return;
    const t = clock.getElapsedTime();
    islandRef.current.position.y = Math.sin(t * 0.55) * 0.06;
  });

  return (
    <group>
      {/* Floating Office Island (gentle bobbing) */}
      <group ref={islandRef}>
        {/* Architectural Trim Deck Rim */}
        <mesh position={[0, -0.22, 0]} receiveShadow castShadow>
          <boxGeometry args={[25.2, 0.44, 17.2]} />
          <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.25} />
        </mesh>

        {/* Warm Brass Accent Rim Strip */}
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[25.32, 0.08, 17.32]} />
          <meshStandardMaterial
            color="#d97706"
            emissive="#b45309"
            emissiveIntensity={0.25}
            roughness={0.35}
            metalness={0.6}
          />
        </mesh>

        {/* Sculpted Floating Rock Underbelly */}
        <mesh position={[0, -1.15, 0]} receiveShadow>
          <boxGeometry args={[22.4, 1.4, 14.6]} />
          <meshStandardMaterial color="#293548" roughness={0.85} metalness={0.1} />
        </mesh>

        <mesh position={[-3.5, -2.2, -1.2]}>
          <cylinderGeometry args={[4.2, 1.6, 1.8, 7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[4.5, -2.35, 1.4]}>
          <cylinderGeometry args={[4.6, 1.4, 2.0, 7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, -2.7, -0.2]}>
          <cylinderGeometry args={[6.4, 2.2, 2.4, 8]} />
          <meshStandardMaterial color="#172033" roughness={0.92} flatShading />
        </mesh>

        {/* Subtle Glowing Sky-Dock Underside Ring */}
        <mesh position={[0, -1.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[7.8, 8.2, 48]} />
          <meshBasicMaterial
            color="#38bdf8"
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Office contents sit flush on y = 0 */}
        {children}
      </group>

      {/* Animated Drifting Clouds below island */}
      <group>
        {CLOUD_CLUSTERS.map((c, idx) => (
          <CloudCluster
            key={idx}
            basePos={c.pos}
            scale={c.scale}
            speed={c.speed}
            offset={c.offset}
          />
        ))}
      </group>

      {showParticles && <AmbientParticles />}
    </group>
  );
}
