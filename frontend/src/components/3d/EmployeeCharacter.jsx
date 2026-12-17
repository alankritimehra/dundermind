import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

export default function EmployeeCharacter({
  name,
  subtitle,
  color = '#2563EB',
  shirtColor,
  status = 'Online',
  position = [0, 0, 0],
  rotationY = 0,
  isMoving = false,
  isSeated = false,
  isHologram = false,
  isYou = false,
  onClick,
}) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const leftArmRef = useRef(null);
  const rightArmRef = useRef(null);
  const leftLegRef = useRef(null);
  const rightLegRef = useRef(null);
  const holoRingRef = useRef(null);

  const torsoColor = shirtColor || color;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (isHologram && bodyRef.current) {
      bodyRef.current.position.y = Math.sin(t * 2.4) * 0.055 + 0.06;
    }

    if (holoRingRef.current) {
      holoRingRef.current.rotation.z = t * 1.1;
    }

    if (isMoving) {
      const swing = Math.sin(t * 10) * 0.55;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.7;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.7;
      if (bodyRef.current && !isHologram) {
        bodyRef.current.position.y = Math.abs(Math.sin(t * 10)) * 0.04;
      }
    } else if (isSeated) {
      // Subtle typing / breathing motion at desk
      const pulse = Math.sin(t * 3.2 + position[0]) * 0.04;
      if (leftLegRef.current) leftLegRef.current.rotation.x = -1.25;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -1.25;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.65 + pulse;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.65 - pulse;
      if (bodyRef.current) bodyRef.current.position.y = -0.18;
    } else {
      // Idle standing breathing
      const sway = Math.sin(t * 2 + position[0]) * 0.03;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = sway;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -sway;
      if (bodyRef.current && !isHologram) {
        bodyRef.current.position.y = Math.sin(t * 2.2) * 0.015;
      }
    }
  });

  const materialProps = isHologram
    ? {
        transparent: true,
        opacity: 0.78,
        emissive: color,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      }
    : { roughness: 0.65 };

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={
        onClick
          ? (e) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
      onPointerOver={
        onClick
          ? (e) => {
              e.stopPropagation();
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        onClick
          ? () => {
              document.body.style.cursor = 'auto';
            }
          : undefined
      }
    >
      {/* Holographic emitter ring at base for AI characters */}
      {isHologram && (
        <mesh
          ref={holoRingRef}
          position={[0, 0.04, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.36, 0.48, 24]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.75} />
        </mesh>
      )}

      {/* Ground shadow ring for player */}
      {isYou && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.36, 0.46, 28]} />
          <meshBasicMaterial color={color} transparent opacity={0.65} />
        </mesh>
      )}

      <group ref={bodyRef}>
        {/* Left & Right Legs */}
        <group ref={leftLegRef} position={[-0.1, 0.44, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow={!isHologram}>
            <capsuleGeometry args={[0.075, 0.28, 4, 8]} />
            <meshStandardMaterial
              color={isHologram ? color : '#1e293b'}
              {...materialProps}
            />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.1, 0.44, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow={!isHologram}>
            <capsuleGeometry args={[0.075, 0.28, 4, 8]} />
            <meshStandardMaterial
              color={isHologram ? color : '#1e293b'}
              {...materialProps}
            />
          </mesh>
        </group>

        {/* Torso */}
        <mesh position={[0, 0.72, 0]} castShadow={!isHologram}>
          <capsuleGeometry args={[0.19, 0.34, 6, 10]} />
          <meshStandardMaterial color={torsoColor} {...materialProps} />
        </mesh>

        {/* Tie / Collar Accent */}
        <mesh position={[0, 0.76, 0.175]}>
          <boxGeometry args={[0.06, 0.22, 0.03]} />
          <meshStandardMaterial
            color={isHologram ? '#fef3c7' : '#f8fafc'}
            {...materialProps}
          />
        </mesh>

        {/* Left & Right Arms */}
        <group ref={leftArmRef} position={[-0.25, 0.84, 0]}>
          <mesh position={[0, -0.16, 0]} castShadow={!isHologram}>
            <capsuleGeometry args={[0.058, 0.24, 4, 8]} />
            <meshStandardMaterial color={torsoColor} {...materialProps} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.25, 0.84, 0]}>
          <mesh position={[0, -0.16, 0]} castShadow={!isHologram}>
            <capsuleGeometry args={[0.058, 0.24, 4, 8]} />
            <meshStandardMaterial color={torsoColor} {...materialProps} />
          </mesh>
        </group>

        {/* Head */}
        <mesh position={[0, 1.15, 0]} castShadow={!isHologram}>
          <sphereGeometry args={[0.18, 16, 14]} />
          <meshStandardMaterial
            color={isHologram ? '#fde68a' : '#f1c29b'}
            {...materialProps}
          />
        </mesh>

        {/* Stylized Hair Cap */}
        <mesh position={[0, 1.24, -0.02]}>
          <sphereGeometry args={[0.185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial
            color={isHologram ? '#f59e0b' : '#3b2f2f'}
            {...materialProps}
          />
        </mesh>

        {/* Eyes (facing +Z local forward) */}
        <mesh position={[-0.06, 1.16, 0.16]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.06, 1.16, 0.16]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
      </group>

      {/* Floating Nameplate & Online Status Indicator */}
      <Html
        position={[0, isSeated ? 1.55 : 1.7, 0]}
        center
        distanceFactor={14}
        zIndexRange={[20, 0]}
        style={{ pointerEvents: 'none' }}
      >
        <div
          className={`px-2 py-0.5 rounded-full backdrop-blur-md border shadow-md flex items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold ${
            isYou
              ? 'bg-amber-500/90 text-slate-950 border-amber-300'
              : isHologram
                ? 'bg-slate-900/85 text-amber-200 border-amber-400/50'
                : 'bg-slate-900/80 text-slate-100 border-white/15'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isHologram ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
            }`}
          />
          <span>{name}</span>
          {subtitle && (
            <span className="text-[9px] opacity-75">• {subtitle}</span>
          )}
          {!subtitle && status && (
            <span className="text-[9px] opacity-70">({status})</span>
          )}
        </div>
      </Html>
    </group>
  );
}
