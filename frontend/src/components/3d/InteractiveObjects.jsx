import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { INTERACTIVE_HOTSPOTS } from '../../data/officeData';

function MichaelBotHologram({ isHighlighted, onInteract }) {
  const coreRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.9;
      coreRef.current.position.y = 1.62 + Math.sin(t * 2.2) * 0.08;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 1.4;
      ring1Ref.current.rotation.x = Math.PI / 2 + Math.sin(t) * 0.25;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 1.1;
      ring2Ref.current.rotation.y = Math.cos(t * 0.8) * 0.35;
    }
  });

  return (
    <group
      position={[1.45, 0, 3.35]}
      onClick={(e) => {
        e.stopPropagation();
        onInteract('michaelbot');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Emitter Pad on Reception Counter */}
      <mesh position={[0, 1.13, 0]}>
        <cylinderGeometry args={[0.38, 0.44, 0.06, 24]} />
        <meshStandardMaterial
          color="#0f172a"
          emissive="#0284c7"
          emissiveIntensity={isHighlighted ? 1.1 : 0.45}
          metalness={0.7}
          roughness={0.25}
        />
      </mesh>

      {/* Translucent Projection Cone */}
      <mesh position={[0, 1.45, 0]}>
        <cylinderGeometry args={[0.42, 0.16, 0.62, 20, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={isHighlighted ? 0.24 : 0.12}
          depthWrite={false}
        />
      </mesh>

      {/* Floating Holographic Core */}
      <mesh ref={coreRef} position={[0, 1.62, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#0ea5e9"
          emissiveIntensity={isHighlighted ? 1.6 : 0.95}
          transparent
          opacity={0.88}
          roughness={0.1}
          metalness={0.3}
        />
      </mesh>

      {/* Orbiting Holo Rings */}
      <mesh ref={ring1Ref} position={[0, 1.62, 0]}>
        <torusGeometry args={[0.38, 0.015, 8, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.8} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 1.62, 0]}>
        <torusGeometry args={[0.48, 0.012, 8, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.6} />
      </mesh>

      <Html
        position={[0, 2.28, 0]}
        center
        distanceFactor={14}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="px-2.5 py-0.5 rounded-full bg-slate-950/85 border border-sky-400/50 text-sky-200 text-[10px] font-bold tracking-wide whitespace-nowrap shadow-lg flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
          MichaelBot AI
        </div>
      </Html>
    </group>
  );
}

function MeetingBoardProjection({ isHighlighted, tasksCount, onInteract }) {
  const boardRef = useRef(null);

  useFrame(({ clock }) => {
    if (!boardRef.current) return;
    boardRef.current.position.y = 1.15 + Math.sin(clock.getElapsedTime() * 1.8) * 0.04;
  });

  return (
    <group
      position={[-8.0, 0, -4.0]}
      onClick={(e) => {
        e.stopPropagation();
        onInteract('meeting');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Tabletop Hologram Pad */}
      <mesh position={[0, 0.82, 0]}>
        <boxGeometry args={[1.6, 0.05, 0.9]} />
        <meshStandardMaterial
          color="#1e293b"
          emissive="#f59e0b"
          emissiveIntensity={isHighlighted ? 0.95 : 0.35}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Floating Mini Kanban Cards */}
      <group ref={boardRef} position={[0, 1.15, 0]}>
        <mesh position={[-0.45, 0, 0]}>
          <boxGeometry args={[0.32, 0.22, 0.04]} />
          <meshStandardMaterial
            color="#e2e8f0"
            emissive="#94a3b8"
            emissiveIntensity={0.35}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.32, 0.22, 0.04]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={0.5}
            transparent
            opacity={0.9}
          />
        </mesh>
        <mesh position={[0.45, 0, 0]}>
          <boxGeometry args={[0.32, 0.22, 0.04]} />
          <meshStandardMaterial
            color="#a7f3d0"
            emissive="#10b981"
            emissiveIntensity={0.45}
            transparent
            opacity={0.9}
          />
        </mesh>
      </group>

      <Html
        position={[0, 1.7, 0]}
        center
        distanceFactor={15}
        zIndexRange={[15, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="px-2.5 py-0.5 rounded-full bg-slate-950/85 border border-amber-400/50 text-amber-200 text-[10px] font-bold whitespace-nowrap shadow-md">
          Meeting Board ({tasksCount})
        </div>
      </Html>
    </group>
  );
}

function PretzelStand({ isHighlighted, onInteract }) {
  return (
    <group
      position={[9.45, 0, -5.75]}
      onClick={(e) => {
        e.stopPropagation();
        onInteract('pretzel');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Stand Base */}
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.96, 1.1]} />
        <meshStandardMaterial
          color="#d97706"
          emissive="#b45309"
          emissiveIntensity={isHighlighted ? 0.35 : 0.08}
          roughness={0.55}
        />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.16, 0.09, 1.24]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.4} />
      </mesh>

      {/* Stylized Pretzel Loops on Tray */}
      {[-0.45, 0, 0.45].map((px, idx) => (
        <mesh
          key={idx}
          position={[px, 1.09, 0.1]}
          rotation={[Math.PI / 2, 0, idx * 0.4]}
          castShadow
        >
          <torusKnotGeometry args={[0.1, 0.032, 32, 6, 2, 3]} />
          <meshStandardMaterial color="#92400e" roughness={0.65} />
        </mesh>
      ))}

      <Html
        position={[0, 1.65, 0]}
        center
        distanceFactor={15}
        zIndexRange={[15, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="px-2.5 py-0.5 rounded-full bg-amber-950/90 border border-amber-400/60 text-amber-200 text-[10px] font-bold whitespace-nowrap shadow-md">
          Pretzel Day!
        </div>
      </Html>
    </group>
  );
}

function WorldsBestBossMug({ isHighlighted, onInteract }) {
  const steamRef = useRef(null);

  useFrame(({ clock }) => {
    if (!steamRef.current) return;
    const t = clock.getElapsedTime();
    steamRef.current.position.y = 1.04 + (t % 1.8) * 0.14;
    steamRef.current.material.opacity = Math.max(0, 0.45 - ((t % 1.8) / 1.8) * 0.45);
  });

  return (
    <group
      position={[-7.15, 0, 3.9]}
      onClick={(e) => {
        e.stopPropagation();
        onInteract('michael');
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Mug Body */}
      <mesh position={[0, 0.91, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.1, 0.18, 16]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#f59e0b"
          emissiveIntensity={isHighlighted ? 0.55 : 0.12}
          roughness={0.25}
        />
      </mesh>
      {/* Handle */}
      <mesh position={[0.12, 0.91, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[0.055, 0.015, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.25} />
      </mesh>
      {/* Rising Steam */}
      <mesh ref={steamRef} position={[0, 1.08, 0]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color="#fef3c7" transparent opacity={0.35} />
      </mesh>

      <Html
        position={[0, 1.38, 0]}
        center
        distanceFactor={14}
        zIndexRange={[15, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="px-2 py-0.5 rounded-full bg-slate-950/85 border border-amber-300/50 text-amber-100 text-[9px] font-bold whitespace-nowrap shadow-md">
          World&apos;s Best Boss Mug
        </div>
      </Html>
    </group>
  );
}

export default function InteractiveObjects({
  nearestHotspot,
  navigationMode,
  tasksCount = 0,
  onInteract,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const isActive = (id) =>
    hoveredId === id ||
    (navigationMode === 'employee' && nearestHotspot?.id === id);

  return (
    <group>
      {/* Pam-AI Reception Emitter Pad (click talks to Pam-AI) */}
      <group
        position={[-1.1, 0, 3.35]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract('pam');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredId('pam-ai');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHoveredId((prev) => (prev === 'pam-ai' ? null : prev));
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.32, 0.36, 0.05, 20]} />
          <meshStandardMaterial
            color="#78350f"
            emissive="#f59e0b"
            emissiveIntensity={isActive('pam-ai') ? 1.1 : 0.4}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* MichaelBot Hologram on Reception Counter */}
      <group
        onPointerOver={() => setHoveredId('michaelbot-ai')}
        onPointerOut={() =>
          setHoveredId((prev) => (prev === 'michaelbot-ai' ? null : prev))
        }
      >
        <MichaelBotHologram
          isHighlighted={isActive('michaelbot-ai')}
          onInteract={onInteract}
        />
      </group>

      {/* Conference Room Meeting Board */}
      <group
        onPointerOver={() => setHoveredId('conference-board')}
        onPointerOut={() =>
          setHoveredId((prev) => (prev === 'conference-board' ? null : prev))
        }
      >
        <MeetingBoardProjection
          isHighlighted={isActive('conference-board')}
          tasksCount={tasksCount}
          onInteract={onInteract}
        />
      </group>

      {/* Break Room Pretzel Day Stand */}
      <group
        onPointerOver={() => setHoveredId('pretzel-stand')}
        onPointerOut={() =>
          setHoveredId((prev) => (prev === 'pretzel-stand' ? null : prev))
        }
      >
        <PretzelStand
          isHighlighted={isActive('pretzel-stand')}
          onInteract={onInteract}
        />
      </group>

      {/* Michael's Office Boss Mug */}
      <group
        onPointerOver={() => setHoveredId('michael-desk')}
        onPointerOut={() =>
          setHoveredId((prev) => (prev === 'michael-desk' ? null : prev))
        }
      >
        <WorldsBestBossMug
          isHighlighted={isActive('michael-desk')}
          onInteract={onInteract}
        />
      </group>

      {/* Floating [E] Interaction Prompt in Employee Mode */}
      {navigationMode === 'employee' && nearestHotspot && (
        <Html
          position={[nearestHotspot.x, nearestHotspot.y + 0.9, nearestHotspot.z]}
          center
          distanceFactor={14}
          zIndexRange={[30, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="px-3 py-1 rounded-full bg-slate-950/90 text-white text-[11px] font-semibold border border-amber-400/60 shadow-xl flex items-center gap-1.5 whitespace-nowrap">
            <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-extrabold">
              E
            </span>
            <span>{nearestHotspot.label}</span>
          </div>
        </Html>
      )}
    </group>
  );
}
