function Chair({ position, rotationY = 0, seatColor = '#475569' }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Base stem & star feet */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.06, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Seat */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.48, 0.08, 0.46]} />
        <meshStandardMaterial color={seatColor} roughness={0.75} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.72, -0.2]} castShadow>
        <boxGeometry args={[0.46, 0.52, 0.08]} />
        <meshStandardMaterial color={seatColor} roughness={0.75} />
      </mesh>
    </group>
  );
}

function WorkstationDesk({ position, open = false }) {
  return (
    <group position={position}>
      {/* Desk tabletop */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.95, 0.07, 1.1]} />
        <meshStandardMaterial color="#d8b994" roughness={0.55} />
      </mesh>
      {/* Legs */}
      {[
        [-0.86, 0.36, -0.45],
        [0.86, 0.36, -0.45],
        [-0.86, 0.36, 0.45],
        [0.86, 0.36, 0.45],
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <boxGeometry args={[0.07, 0.72, 0.07]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {/* Monitor */}
      <mesh position={[0, 0.96, -0.26]} castShadow>
        <boxGeometry args={[0.08, 0.38, 0.08]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.12, -0.22]} castShadow>
        <boxGeometry args={[0.82, 0.46, 0.04]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.12, -0.195]}>
        <planeGeometry args={[0.74, 0.38]} />
        <meshStandardMaterial
          color={open ? '#0284c7' : '#38bdf8'}
          emissive={open ? '#0369a1' : '#0ea5e9'}
          emissiveIntensity={0.45}
          roughness={0.2}
        />
      </mesh>
      {/* Keyboard & Mouse */}
      <mesh position={[-0.08, 0.79, 0.14]} castShadow>
        <boxGeometry args={[0.48, 0.025, 0.16]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.4} />
      </mesh>
      <mesh position={[0.28, 0.79, 0.14]} castShadow>
        <boxGeometry args={[0.09, 0.025, 0.13]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.4} />
      </mesh>
      {/* Office Chair */}
      <Chair position={[0, 0, 0.75]} rotationY={Math.PI} seatColor="#57534e" />
    </group>
  );
}

function PottedPlant({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.18, 0.5, 12]} />
        <meshStandardMaterial color="#b45309" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 12]} />
        <meshStandardMaterial color="#451a03" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow>
        <dodecahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color="#15803d" roughness={0.75} />
      </mesh>
      <mesh position={[0.15, 1.15, -0.08]} castShadow>
        <dodecahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial color="#16a34a" roughness={0.75} />
      </mesh>
      <mesh position={[-0.14, 1.08, 0.12]} castShadow>
        <dodecahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial color="#22c55e" roughness={0.75} />
      </mesh>
    </group>
  );
}

export default function OfficeFurniture() {
  return (
    <group>
      {/* ================= 1. CONFERENCE ROOM (North-West) ================= */}
      <group>
        {/* Conference Table Base & Top */}
        <mesh position={[-8, 0.36, -4]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.72, 0.9]} />
          <meshStandardMaterial color="#5c4028" roughness={0.65} />
        </mesh>
        <mesh position={[-8, 0.76, -4]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 0.09, 1.9]} />
          <meshStandardMaterial color="#b47e4c" roughness={0.45} metalness={0.05} />
        </mesh>

        {/* Surrounding Conference Chairs */}
        {[
          [-9.0, -5.25, 0],
          [-8.0, -5.25, 0],
          [-7.0, -5.25, 0],
          [-9.0, -2.75, Math.PI],
          [-8.0, -2.75, Math.PI],
          [-7.0, -2.75, Math.PI],
          [-10.05, -4.0, Math.PI / 2],
          [-5.95, -4.0, -Math.PI / 2],
        ].map(([cx, cz, ry], idx) => (
          <Chair
            key={idx}
            position={[cx, 0, cz]}
            rotationY={ry}
            seatColor="#6b5b4b"
          />
        ))}

        {/* Wall-Mounted Digital Screen / Whiteboard */}
        <mesh position={[-8, 1.55, -7.82]} castShadow>
          <boxGeometry args={[3.6, 1.7, 0.08]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.4} />
        </mesh>
        <mesh position={[-8, 1.55, -7.76]}>
          <planeGeometry args={[3.36, 1.48]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#fef3c7"
            emissiveIntensity={0.22}
            roughness={0.3}
          />
        </mesh>
        {/* Kanban column strips on digital screen */}
        <mesh position={[-8.95, 1.55, -7.74]}>
          <planeGeometry args={[0.9, 1.15]} />
          <meshBasicMaterial color="#cbd5e1" />
        </mesh>
        <mesh position={[-8.0, 1.55, -7.74]}>
          <planeGeometry args={[0.9, 1.15]} />
          <meshBasicMaterial color="#fde68a" />
        </mesh>
        <mesh position={[-7.05, 1.55, -7.74]}>
          <planeGeometry args={[0.9, 1.15]} />
          <meshBasicMaterial color="#a7f3d0" />
        </mesh>
      </group>

      {/* ================= 2. THE BULLPEN (North-Center) ================= */}
      <WorkstationDesk position={[-2.1, 0, -5.7]} />
      <WorkstationDesk position={[2.1, 0, -5.7]} />
      <WorkstationDesk position={[-2.1, 0, -1.5]} />
      <WorkstationDesk position={[2.1, 0, -1.5]} open />

      {/* ================= 3. BREAK ROOM (North-East) ================= */}
      <group>
        {/* Coffee Counter along North Wall */}
        <mesh position={[6.3, 0.45, -7.35]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.9, 1.05]} />
          <meshStandardMaterial color="#d6c2a5" roughness={0.55} />
        </mesh>
        <mesh position={[6.3, 0.93, -7.35]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 0.07, 1.15]} />
          <meshStandardMaterial color="#78716c" roughness={0.4} metalness={0.15} />
        </mesh>
        {/* Espresso / Coffee Machine */}
        <mesh position={[5.4, 1.24, -7.35]} castShadow>
          <boxGeometry args={[0.62, 0.56, 0.52]} />
          <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.6} />
        </mesh>
        <mesh position={[5.4, 1.32, -7.08]}>
          <planeGeometry args={[0.32, 0.16]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#f59e0b"
            emissiveIntensity={0.6}
          />
        </mesh>
        {/* Coffee Mugs Stack */}
        <mesh position={[6.5, 1.04, -7.25]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.16, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>
        <mesh position={[6.75, 1.04, -7.32]} castShadow>
          <cylinderGeometry args={[0.09, 0.08, 0.16, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </mesh>

        {/* Vending Machine */}
        <mesh position={[11.4, 1.05, -5.1]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 2.1, 1.2]} />
          <meshStandardMaterial color="#2b3a4a" roughness={0.45} metalness={0.3} />
        </mesh>
        <mesh position={[10.91, 1.2, -5.1]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.92, 1.15]} />
          <meshStandardMaterial
            color="#bae6fd"
            emissive="#38bdf8"
            emissiveIntensity={0.35}
            roughness={0.2}
          />
        </mesh>

        {/* Two Round Bistro Tables + Chairs */}
        {[
          [6.2, -1.8],
          [9.8, -1.8],
        ].map(([tx, tz], idx) => (
          <group key={idx} position={[tx, 0, tz]}>
            <mesh position={[0, 0.36, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.25, 0.72, 12]} />
              <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.62, 0.62, 0.06, 24]} />
              <meshStandardMaterial color="#d7bd98" roughness={0.5} />
            </mesh>
            <Chair position={[-0.85, 0, 0]} rotationY={Math.PI / 2} seatColor="#78716c" />
            <Chair position={[0.85, 0, 0]} rotationY={-Math.PI / 2} seatColor="#78716c" />
          </group>
        ))}
      </group>

      {/* ================= 4. MICHAEL'S OFFICE (South-West) ================= */}
      <group>
        {/* Executive Mahogany Desk */}
        <mesh position={[-8, 0.38, 3.8]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.74, 1.15]} />
          <meshStandardMaterial color="#78472a" roughness={0.45} />
        </mesh>
        <mesh position={[-8, 0.78, 3.8]} castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.08, 1.35]} />
          <meshStandardMaterial color="#965a34" roughness={0.38} />
        </mesh>
        {/* Executive Monitor */}
        <mesh position={[-8.6, 1.08, 3.55]} castShadow>
          <boxGeometry args={[0.85, 0.48, 0.05]} />
          <meshStandardMaterial color="#0f172a" roughness={0.35} />
        </mesh>
        <mesh position={[-8.6, 1.08, 3.52]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.76, 0.38]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={0.35}
          />
        </mesh>
        {/* Executive Chair + Guest Chairs */}
        <Chair position={[-8, 0, 2.75]} rotationY={0} seatColor="#292524" />
        <Chair position={[-8.85, 0, 5.1]} rotationY={Math.PI} seatColor="#78716c" />
        <Chair position={[-7.15, 0, 5.1]} rotationY={Math.PI} seatColor="#78716c" />
        {/* Potted Ficus */}
        <PottedPlant position={[-11.1, 0, 1.0]} scale={1.15} />
      </group>

      {/* ================= 5. RECEPTION (South-Center & Lounge) ================= */}
      <group>
        {/* Main Reception Desk */}
        <mesh position={[0, 0.52, 3.45]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 1.04, 1.05]} />
          <meshStandardMaterial color="#c99f6d" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.07, 3.45]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 0.08, 1.2]} />
          <meshStandardMaterial color="#f5ebe0" roughness={0.35} />
        </mesh>
        {/* Front branding plate */}
        <mesh position={[0, 0.58, 3.99]}>
          <boxGeometry args={[2.1, 0.34, 0.04]} />
          <meshStandardMaterial color="#2b3a4a" roughness={0.4} metalness={0.3} />
        </mesh>

        {/* Reception Lounge Sofa */}
        <group position={[8.2, 0, 3.65]}>
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.7, 0.42, 1.05]} />
            <meshStandardMaterial color="#a89078" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.58, -0.38]} castShadow>
            <boxGeometry args={[2.7, 0.55, 0.28]} />
            <meshStandardMaterial color="#957c63" roughness={0.85} />
          </mesh>
          <mesh position={[-1.24, 0.45, 0]} castShadow>
            <boxGeometry args={[0.24, 0.42, 1.05]} />
            <meshStandardMaterial color="#957c63" roughness={0.85} />
          </mesh>
          <mesh position={[1.24, 0.45, 0]} castShadow>
            <boxGeometry args={[0.24, 0.42, 1.05]} />
            <meshStandardMaterial color="#957c63" roughness={0.85} />
          </mesh>
        </group>

        {/* Corner Plant */}
        <PottedPlant position={[10.8, 0, 3.5]} scale={1.15} />

        {/* Zero-Paper Recycling Hub */}
        <group position={[8.2, 0, 5.95]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.6, 0.84, 0.72]} />
            <meshStandardMaterial color="#065f46" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.86, 0]} castShadow>
            <boxGeometry args={[1.66, 0.08, 0.78]} />
            <meshStandardMaterial
              color="#34d399"
              emissive="#10b981"
              emissiveIntensity={0.4}
              roughness={0.3}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
