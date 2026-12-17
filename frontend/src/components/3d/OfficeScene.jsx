import { Component, Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ROSTER_NPCS } from '../../data/officeData';
import CameraController from './CameraController';
import EmployeeCharacter from './EmployeeCharacter';
import FloatingIsland from './FloatingIsland';
import InteractiveObjects from './InteractiveObjects';
import Lighting from './Lighting';
import OfficeFurniture from './OfficeFurniture';
import OfficeRooms from './OfficeRooms';
import PlayerController from './PlayerController';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || '3D WebGL context could not be initialized.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200 p-6 text-center">
          <p className="text-base font-bold text-amber-300 mb-2">
            3D Viewport Unavailable
          </p>
          <p className="text-xs text-slate-400 max-w-md">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function isWebGLSupported() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function OfficeScene({
  employee,
  navigationMode,
  isModalOpen,
  selectedRoomId,
  currentRoomName,
  cameraGoal,
  playerPosRef,
  walkTarget,
  nearestHotspot,
  tasksCount,
  showParticles,
  shadowsEnabled,
  onSelectRoom,
  onInspectRoom,
  onFloorWalkClick,
  onClearWalkTarget,
  onRoomChange,
  onNearestHotspotChange,
  onInteract,
}) {
  const [webglOk] = useState(() => isWebGLSupported());
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  if (!webglOk || contextLost) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200 p-6 text-center">
        <p className="text-base font-bold text-amber-300 mb-2">
          {contextLost ? 'WebGL Context Lost' : 'WebGL Not Supported'}
        </p>
        <p className="text-xs text-slate-400 max-w-md">
          {contextLost
            ? 'Your browser paused the 3D graphics context. Reload the page to restore the 3D floating office.'
            : 'Please enable hardware acceleration or use a WebGL-capable browser to view the 3D virtual office.'}
        </p>
      </div>
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="w-full h-full relative">
        <Canvas
          shadows={shadowsEnabled}
          dpr={[1, 1.75]}
          camera={{ position: [0, 23, 27], fov: 44, near: 0.2, far: 140 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
          onPointerMissed={() => {
            if (navigationMode === 'free') {
              onSelectRoom?.(null);
            }
          }}
        >
          {/* Atmospheric Sky Background & Distant Fog */}
          <color attach="background" args={['#0b1426']} />
          <fog attach="fog" args={['#0f1c33', 28, 72]} />

          <Suspense fallback={null}>
            <Lighting shadowsEnabled={shadowsEnabled} />

            <FloatingIsland showParticles={showParticles}>
              <OfficeRooms
                navigationMode={navigationMode}
                selectedRoomId={selectedRoomId}
                currentRoomName={currentRoomName}
                onSelectRoom={onSelectRoom}
                onInspectRoom={onInspectRoom}
                onFloorWalkClick={onFloorWalkClick}
              />

              <OfficeFurniture />

              <InteractiveObjects
                nearestHotspot={nearestHotspot}
                navigationMode={navigationMode}
                tasksCount={tasksCount}
                onInteract={onInteract}
              />

              {/* NPC Characters */}
              {ROSTER_NPCS.map((npc) => (
                <EmployeeCharacter
                  key={npc.id}
                  name={npc.name}
                  color={npc.color}
                  shirtColor={npc.shirtColor}
                  status={npc.status}
                  position={npc.position}
                  rotationY={npc.rotationY}
                  isSeated={!npc.isAI}
                  isHologram={Boolean(npc.isAI)}
                  onClick={
                    npc.id === 'pam-ai'
                      ? () => onInteract('pam')
                      : undefined
                  }
                />
              ))}

              {/* Logged-in User Character (always visible; controlled in Employee mode) */}
              <PlayerController
                employee={employee}
                active={navigationMode === 'employee'}
                isModalOpen={isModalOpen}
                playerPosRef={playerPosRef}
                walkTarget={walkTarget}
                onClearWalkTarget={onClearWalkTarget}
                onRoomChange={onRoomChange}
                onNearestHotspotChange={onNearestHotspotChange}
                onInteract={onInteract}
              />
            </FloatingIsland>

            {/* Free Camera OrbitControls (never mounted in Employee mode so cameras never fight) */}
            {navigationMode === 'free' && (
              <CameraController cameraGoal={cameraGoal} />
            )}
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
