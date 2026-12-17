import { useEffect, useMemo, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { FLOOR_DEPTH, FLOOR_WIDTH, ROOM_ZONES } from '../../data/officeData';

function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#cfa97e';
  ctx.fillRect(0, 0, 512, 512);

  const plankHeight = 64;
  const tones = ['#c89f72', '#d2ab80', '#c29769', '#d8b48a', '#be9364'];

  for (let row = 0; row < 512 / plankHeight; row++) {
    const y = row * plankHeight;
    const offset = (row % 2) * 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      ctx.fillStyle = tones[(row + col + 4) % tones.length];
      ctx.fillRect(x + 1, y + 1, 254, plankHeight - 2);

      // Subtle wood grain lines
      ctx.strokeStyle = 'rgba(110, 74, 42, 0.12)';
      ctx.lineWidth = 1;
      for (let g = 8; g < plankHeight; g += 11) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y + g);
        ctx.bezierCurveTo(
          x + 80,
          y + g + (row % 2 === 0 ? 2 : -2),
          x + 170,
          y + g + (row % 2 === 0 ? -2 : 2),
          x + 250,
          y + g
        );
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(95, 62, 34, 0.25)';
    ctx.fillRect(0, y, 512, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 3.5);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createCheckeredTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const size = 64;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#efe4d2' : '#dfd0b8';
      ctx.fillRect(c * size, r * size, size, size);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4.5);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Glass + warm slate partition segment
function GlassPartition({ position, size, height = 2.25 }) {
  const [w, d] = size;
  return (
    <group position={position}>
      {/* Base solid skirting */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 0.36, d]} />
        <meshStandardMaterial color="#475569" roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Frosted glass panel */}
      <mesh position={[0, 0.36 + (height - 0.44) / 2, 0]} castShadow>
        <boxGeometry args={[w, height - 0.44, d]} />
        <meshPhysicalMaterial
          color="#e2e8f0"
          transparent
          opacity={0.34}
          roughness={0.18}
          metalness={0.05}
          transmission={0.25}
        />
      </mesh>
      {/* Top brushed metal rail */}
      <mesh position={[0, height - 0.04, 0]} castShadow>
        <boxGeometry args={[w + 0.02, 0.08, d + 0.02]} />
        <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
      </mesh>
    </group>
  );
}

// Exterior low safety glass railing around floating edge
function PerimeterRailing({ position, size }) {
  const [w, d] = size;
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[w, 0.16, d]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[w, 0.8, d]} />
        <meshPhysicalMaterial
          color="#cbd5e1"
          transparent
          opacity={0.22}
          roughness={0.15}
        />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[w + 0.02, 0.06, d + 0.02]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.3} metalness={0.7} />
      </mesh>
    </group>
  );
}

export default function OfficeRooms({
  navigationMode,
  selectedRoomId,
  currentRoomName,
  onSelectRoom,
  onInspectRoom,
  onFloorWalkClick,
}) {
  const [hoveredRoomId, setHoveredRoomId] = useState(null);
  const pointerDownPos = useRef({ x: 0, y: 0 });

  const woodTexture = useMemo(() => createWoodTexture(), []);
  const tileTexture = useMemo(() => createCheckeredTileTexture(), []);

  useEffect(() => {
    return () => {
      woodTexture.dispose();
      tileTexture.dispose();
    };
  }, [woodTexture, tileTexture]);

  const handleFloorPointerDown = (e) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleRoomFloorClick = (e, zone) => {
    e.stopPropagation();
    const distMoved = Math.hypot(
      e.clientX - pointerDownPos.current.x,
      e.clientY - pointerDownPos.current.y
    );
    if (distMoved > 6) return; // Ignore orbit drags

    if (navigationMode === 'employee') {
      onFloorWalkClick?.(e.point.x, e.point.z);
    } else {
      onSelectRoom?.(zone.id);
    }
  };

  const handleRoomDoubleClick = (e, zone) => {
    e.stopPropagation();
    if (navigationMode === 'free') {
      onInspectRoom?.(zone.id);
    }
  };

  return (
    <group>
      {/* Main Warm Wood Flooring */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[FLOOR_WIDTH, 0.04, FLOOR_DEPTH]} />
        <meshStandardMaterial
          map={woodTexture}
          roughness={0.62}
          metalness={0.04}
        />
      </mesh>

      {/* Room Floor Inlays */}
      {/* 1. Conference Room acoustic rug */}
      <mesh position={[-8, 0.008, -4]} receiveShadow>
        <boxGeometry args={[6.6, 0.016, 6.6]} />
        <meshStandardMaterial color="#d8cab3" roughness={0.92} />
      </mesh>

      {/* 2. Break Room checkered floor inlay */}
      <mesh position={[8, 0.008, -3.5]} receiveShadow>
        <boxGeometry args={[7.8, 0.016, 8.8]} />
        <meshStandardMaterial map={tileTexture} roughness={0.48} />
      </mesh>

      {/* 3. Michael's Office executive woven rug */}
      <mesh position={[-8, 0.01, 4.0]} receiveShadow>
        <boxGeometry args={[5.4, 0.02, 4.8]} />
        <meshStandardMaterial color="#b79c7d" roughness={0.95} />
      </mesh>
      <mesh position={[-8, 0.013, 4.0]} receiveShadow>
        <boxGeometry args={[4.9, 0.02, 4.3]} />
        <meshStandardMaterial color="#cbb396" roughness={0.95} />
      </mesh>

      {/* 4. Reception Welcome Mat (Employee spawn area) */}
      <mesh position={[0, 0.012, 6.2]} receiveShadow>
        <boxGeometry args={[3.0, 0.024, 1.15]} />
        <meshStandardMaterial color="#8c5a35" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.016, 6.2]} receiveShadow>
        <boxGeometry args={[2.7, 0.024, 0.85]} />
        <meshStandardMaterial color="#a16b42" roughness={0.95} />
      </mesh>

      {/* Clickable Room Zones (hover highlight + Free Camera focus / Employee click-to-walk) */}
      {ROOM_ZONES.map((zone) => {
        const w = zone.bounds.x2 - zone.bounds.x1;
        const d = zone.bounds.z2 - zone.bounds.z1;
        const cx = (zone.bounds.x1 + zone.bounds.x2) / 2;
        const cz = (zone.bounds.z1 + zone.bounds.z2) / 2;
        const isHovered = navigationMode === 'free' && hoveredRoomId === zone.id;
        const isActive =
          navigationMode === 'free'
            ? selectedRoomId === zone.id
            : currentRoomName === zone.name;

        return (
          <group key={zone.id}>
            <mesh
              position={[cx, 0.032, cz]}
              rotation={[-Math.PI / 2, 0, 0]}
              onPointerDown={handleFloorPointerDown}
              onClick={(e) => handleRoomFloorClick(e, zone)}
              onDoubleClick={(e) => handleRoomDoubleClick(e, zone)}
              onPointerOver={(e) => {
                e.stopPropagation();
                if (navigationMode === 'free') {
                  setHoveredRoomId(zone.id);
                  document.body.style.cursor = 'pointer';
                }
              }}
              onPointerOut={() => {
                setHoveredRoomId((prev) => (prev === zone.id ? null : prev));
                document.body.style.cursor = 'auto';
              }}
            >
              <planeGeometry args={[w - 0.3, d - 0.3]} />
              <meshBasicMaterial
                color={isHovered || isActive ? '#f59e0b' : '#ffffff'}
                transparent
                opacity={isHovered ? 0.14 : isActive ? 0.06 : 0}
                depthWrite={false}
              />
            </mesh>

            {/* Subtle floating Room Badge in 3D space */}
            <Html
              position={[cx, 2.65, cz]}
              center
              distanceFactor={20}
              zIndexRange={[10, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <div
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border backdrop-blur-md transition-all whitespace-nowrap shadow-md ${
                  isActive
                    ? 'bg-amber-500/85 text-slate-950 border-amber-300'
                    : isHovered
                      ? 'bg-slate-900/85 text-amber-200 border-amber-400/50'
                      : 'bg-slate-950/65 text-slate-200/90 border-white/15'
                }`}
              >
                {zone.name}
              </div>
            </Html>
          </group>
        );
      })}

      {/* Interior Glass Partitions (aligned with COLLISION_BOXES) */}
      {/* Conference <-> Michael's Office (Z = 0, X: -12..-6.6) */}
      <GlassPartition position={[-9.3, 0, 0]} size={[5.4, 0.12]} />

      {/* Conference <-> Bullpen (X = -4, doorway Z: -5.2..-2.6) */}
      <GlassPartition position={[-4, 0, -6.6]} size={[0.12, 2.8]} />
      <GlassPartition position={[-4, 0, -1.3]} size={[0.12, 2.6]} />

      {/* Michael's Office <-> Reception (X = -4, doorway Z: 2.5..5.3) */}
      <GlassPartition position={[-4, 0, 1.25]} size={[0.12, 2.5]} />
      <GlassPartition position={[-4, 0, 6.65]} size={[0.12, 2.7]} />

      {/* Bullpen <-> Break Room (X = 4, doorway Z: -4.8..-2.0) */}
      <GlassPartition position={[4, 0, -6.4]} size={[0.12, 3.2]} />
      <GlassPartition position={[4, 0, -0.5]} size={[0.12, 3.0]} />

      {/* Break Room <-> Reception lounge low divider (Z = 1.0, X: 6.8..12) */}
      <GlassPartition position={[9.4, 0, 1.0]} size={[5.2, 0.12]} height={1.25} />

      {/* Exterior Low Glass Railings */}
      <PerimeterRailing position={[0, 0, -8]} size={[FLOOR_WIDTH, 0.1]} />
      <PerimeterRailing position={[-12, 0, 0]} size={[0.1, FLOOR_DEPTH]} />
      <PerimeterRailing position={[12, 0, 0]} size={[0.1, FLOOR_DEPTH]} />
      {/* Front railing leaves open entrance gap around Welcome Mat (X: -2..2) */}
      <PerimeterRailing position={[-7, 0, 8]} size={[10, 0.1]} />
      <PerimeterRailing position={[7, 0, 8]} size={[10, 0.1]} />
    </group>
  );
}
