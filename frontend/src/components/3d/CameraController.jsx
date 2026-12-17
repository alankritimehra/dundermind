import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { FLOOR_DEPTH, FLOOR_WIDTH } from '../../data/officeData';

export default function CameraController({ cameraGoal }) {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(0, 18.5, 20.5));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.5, 0));
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (!cameraGoal) return;
    desiredPos.current.set(...cameraGoal.position);
    desiredTarget.current.set(...cameraGoal.target);
    isTransitioning.current = true;
  }, [cameraGoal]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioning.current) {
      const alpha = 1 - Math.exp(-delta * 5.2);
      camera.position.lerp(desiredPos.current, alpha);
      controls.target.lerp(desiredTarget.current, alpha);

      if (
        camera.position.distanceTo(desiredPos.current) < 0.06 &&
        controls.target.distanceTo(desiredTarget.current) < 0.06
      ) {
        camera.position.copy(desiredPos.current);
        controls.target.copy(desiredTarget.current);
        isTransitioning.current = false;
      }
    }

    // Clamp pan target inside reasonable bounds around the floating island
    controls.target.x = THREE.MathUtils.clamp(
      controls.target.x,
      -FLOOR_WIDTH / 2 - 2,
      FLOOR_WIDTH / 2 + 2
    );
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, -0.5, 4.5);
    controls.target.z = THREE.MathUtils.clamp(
      controls.target.z,
      -FLOOR_DEPTH / 2 - 2,
      FLOOR_DEPTH / 2 + 2
    );

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.75}
      zoomSpeed={0.9}
      panSpeed={0.85}
      minDistance={4.2}
      maxDistance={34}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI / 2 - 0.08}
      onStart={() => {
        // Yield immediately when user grabs camera
        isTransitioning.current = false;
      }}
    />
  );
}
