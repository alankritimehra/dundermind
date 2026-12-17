import { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  INTERACTIVE_HOTSPOTS,
  detectRoomName,
  resolvePlayerCollision,
} from '../../data/officeData';
import EmployeeCharacter from './EmployeeCharacter';

const MOVE_SPEED = 4.9; // meters per second

function lerpAngle(current, target, t) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

export default function PlayerController({
  employee,
  active,
  isModalOpen,
  playerPosRef,
  walkTarget,
  onClearWalkTarget,
  onRoomChange,
  onNearestHotspotChange,
  onInteract,
}) {
  const { camera } = useThree();
  const groupRef = useRef(null);
  const keysRef = useRef(new Set());
  const rotYRef = useRef(Math.PI); // Facing north (-Z) into office on spawn
  const currentRoomRef = useRef(
    detectRoomName(playerPosRef.current.x, playerPosRef.current.z)
  );
  const nearestHotspotIdRef = useRef(null);
  const nearestHotspotObjRef = useRef(null);
  const lookTargetRef = useRef(
    new THREE.Vector3(playerPosRef.current.x, 0.9, playerPosRef.current.z - 0.8)
  );
  const desiredCamPosRef = useRef(new THREE.Vector3());
  const desiredLookAtRef = useRef(new THREE.Vector3());

  const [isMoving, setIsMoving] = useState(false);
  const isMovingRef = useRef(false);

  const onRoomChangeRef = useRef(onRoomChange);
  const onNearestHotspotChangeRef = useRef(onNearestHotspotChange);
  const onInteractRef = useRef(onInteract);
  const onClearWalkTargetRef = useRef(onClearWalkTarget);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(
        playerPosRef.current.x,
        0,
        playerPosRef.current.z
      );
      groupRef.current.rotation.y = rotYRef.current;
    }
  }, [playerPosRef]);

  useEffect(() => {
    onRoomChangeRef.current = onRoomChange;
    onNearestHotspotChangeRef.current = onNearestHotspotChange;
    onInteractRef.current = onInteract;
    onClearWalkTargetRef.current = onClearWalkTarget;
  });

  // Clear pressed keys when inactive or modal opens
  useEffect(() => {
    if (!active || isModalOpen) {
      keysRef.current.clear();
      if (isMovingRef.current) {
        isMovingRef.current = false;
        setIsMoving(false);
      }
    }
  }, [active, isModalOpen]);

  // Keyboard listeners for WASD/Arrows + [E] interact
  useEffect(() => {
    if (!active) return undefined;

    const moveKeys = new Set([
      'w',
      'a',
      's',
      'd',
      'arrowup',
      'arrowdown',
      'arrowleft',
      'arrowright',
    ]);

    const handleKeyDown = (e) => {
      if (isModalOpen) return;
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const key = e.key.toLowerCase();
      if (moveKeys.has(key)) {
        e.preventDefault();
        keysRef.current.add(key);
        onClearWalkTargetRef.current?.();
      } else if (key === 'e' && !e.repeat) {
        const hotspot = nearestHotspotObjRef.current;
        if (hotspot) {
          e.preventDefault();
          onInteractRef.current?.(hotspot.actionType);
        }
      }
    };

    const handleKeyUp = (e) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const handleBlur = () => {
      keysRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [active, isModalOpen]);

  // Compute nearest hotspot helper
  const updateProximity = (px, pz) => {
    let best = null;
    let bestDist = Infinity;
    for (const h of INTERACTIVE_HOTSPOTS) {
      const d = Math.hypot(px - h.x, pz - h.z);
      if (d <= h.radius && d < bestDist) {
        best = h;
        bestDist = d;
      }
    }
    const nextId = best?.id || null;
    if (nextId !== nearestHotspotIdRef.current) {
      nearestHotspotIdRef.current = nextId;
      nearestHotspotObjRef.current = best;
      onNearestHotspotChangeRef.current?.(best);
    }
  };

  // Run proximity check once when entering Employee mode
  useEffect(() => {
    if (active) {
      updateProximity(playerPosRef.current.x, playerPosRef.current.z);
    } else {
      nearestHotspotIdRef.current = null;
      nearestHotspotObjRef.current = null;
      onNearestHotspotChangeRef.current?.(null);
    }
  }, [active, playerPosRef]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const dt = Math.min(delta, 0.05);
    let px = playerPosRef.current.x;
    let pz = playerPosRef.current.z;
    let movingNow = false;

    if (active && !isModalOpen) {
      const keys = keysRef.current;
      let dx = 0;
      let dz = 0;

      if (keys.has('w') || keys.has('arrowup')) dz -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dz += 1;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;

      if (dx !== 0 || dz !== 0) {
        const len = Math.hypot(dx, dz);
        const stepX = (dx / len) * MOVE_SPEED * dt;
        const stepZ = (dz / len) * MOVE_SPEED * dt;
        const resolved = resolvePlayerCollision(px + stepX, pz + stepZ);
        px = resolved.x;
        pz = resolved.z;
        rotYRef.current = lerpAngle(
          rotYRef.current,
          Math.atan2(dx, dz),
          1 - Math.exp(-dt * 14)
        );
        movingNow = true;
      } else if (walkTarget) {
        const tx = walkTarget.x;
        const tz = walkTarget.z;
        const distX = tx - px;
        const distZ = tz - pz;
        const dist = Math.hypot(distX, distZ);

        if (dist <= 0.14) {
          onClearWalkTargetRef.current?.();
        } else {
          const step = Math.min(dist, MOVE_SPEED * dt);
          const resolved = resolvePlayerCollision(
            px + (distX / dist) * step,
            pz + (distZ / dist) * step
          );
          const actualMoved = Math.hypot(resolved.x - px, resolved.z - pz);
          px = resolved.x;
          pz = resolved.z;
          rotYRef.current = lerpAngle(
            rotYRef.current,
            Math.atan2(distX, distZ),
            1 - Math.exp(-dt * 14)
          );
          movingNow = actualMoved > 0.004;
          if (!movingNow) {
            onClearWalkTargetRef.current?.();
          }
        }
      }

      if (px !== playerPosRef.current.x || pz !== playerPosRef.current.z) {
        playerPosRef.current = { x: px, z: pz };
        const room = detectRoomName(px, pz);
        if (room !== currentRoomRef.current) {
          currentRoomRef.current = room;
          onRoomChangeRef.current?.(room);
        }
        updateProximity(px, pz);
      }

      // Smooth third-person follow camera (only active in Employee mode)
      desiredCamPosRef.current.set(px, 6.2, pz + 7.2);
      desiredLookAtRef.current.set(px, 0.9, pz - 0.6);

      const camAlpha = 1 - Math.exp(-dt * 6.0);
      camera.position.lerp(desiredCamPosRef.current, camAlpha);
      lookTargetRef.current.lerp(desiredLookAtRef.current, camAlpha);
      camera.lookAt(lookTargetRef.current);
    }

    if (movingNow !== isMovingRef.current) {
      isMovingRef.current = movingNow;
      setIsMoving(movingNow);
    }

    groupRef.current.position.set(px, 0, pz);
    groupRef.current.rotation.y = rotYRef.current;
  });

  return (
    <>
      <group ref={groupRef}>
        <EmployeeCharacter
          name={employee.name}
          subtitle="You"
          color={employee.avatarColor}
          shirtColor={employee.avatarColor}
          status="Active"
          isMoving={isMoving}
          isYou
        />
      </group>

      {/* Floor Walk Target Marker */}
      {active && walkTarget && (
        <mesh
          position={[walkTarget.x, 0.035, walkTarget.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.24, 0.36, 24]} />
          <meshBasicMaterial color="#f59e0b" transparent opacity={0.85} />
        </mesh>
      )}
    </>
  );
}
