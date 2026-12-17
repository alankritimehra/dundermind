import { Environment, Lightformer } from '@react-three/drei';

export default function Lighting({ shadowsEnabled = true }) {
  return (
    <>
      {/* Soft warm sky/earth hemisphere illumination */}
      <hemisphereLight args={['#dce8ff', '#5c4b3b', 0.72]} />

      {/* Main natural sun directional light with soft shadows */}
      <directionalLight
        position={[14, 22, 16]}
        intensity={1.75}
        color="#fff4e0"
        castShadow={shadowsEnabled}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-near={2}
        shadow-camera-far={60}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />

      {/* Cool sky rim fill from opposite side */}
      <directionalLight
        position={[-16, 10, -14]}
        intensity={0.48}
        color="#93c5fd"
      />

      {/* Warm indoor accent lights for key zones */}
      <pointLight position={[0, 3.6, 4.2]} intensity={3.8} distance={11} color="#fde68a" />
      <pointLight position={[-8, 3.6, -4]} intensity={3.2} distance={10} color="#fef3c7" />
      <pointLight position={[8, 3.6, -3.5]} intensity={3.2} distance={10} color="#fed7aa" />
      <pointLight position={[-8, 3.6, 4]} intensity={3.0} distance={9} color="#fde68a" />

      {/* Procedural studio/sky IBL (zero external HDR fetch) */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#fff7ed"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[30, 20, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#bae6fd"
          position={[-14, 4, -8]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[16, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#fed7aa"
          position={[14, 3, 10]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[16, 8, 1]}
        />
      </Environment>
    </>
  );
}
