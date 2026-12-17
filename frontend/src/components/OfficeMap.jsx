import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Coffee,
  Cookie,
  Kanban,
  Laptop,
  Monitor,
  Recycle,
  Sparkles,
} from 'lucide-react';
import {
  FLOOR_HEIGHT,
  FLOOR_WIDTH,
  INTERACTIVE_HOTSPOTS,
  PLAYER_RADIUS,
  SPAWN_POSITION,
  detectRoomName,
} from '../data/officeData';

const MOVE_SPEED = 235; // logical px per second
const MIN_X = PLAYER_RADIUS + 14;
const MAX_X = FLOOR_WIDTH - PLAYER_RADIUS - 14;
const MIN_Y = PLAYER_RADIUS + 14;
const MAX_Y = FLOOR_HEIGHT - PLAYER_RADIUS - 14;

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function NpcAvatar({ name, initials, color, roleTag, x, y }) {
  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none select-none z-20"
      style={{ left: x, top: y }}
    >
      <div
        className="w-9 h-9 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-xs font-bold relative"
        style={{ backgroundColor: color }}
      >
        {initials}
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
      </div>
      <div className="mt-1 px-1.5 py-0.5 rounded bg-stone-800/85 text-white text-[10px] font-semibold leading-none whitespace-nowrap shadow-xs">
        {name}
        {roleTag ? (
          <span className="text-amber-300 font-normal"> • {roleTag}</span>
        ) : null}
      </div>
    </div>
  );
}

function DeskCluster({ x, y, occupant }) {
  return (
    <div
      className="absolute select-none"
      style={{ left: x, top: y, width: 126, height: 84 }}
    >
      {/* Desk surface */}
      <div className="w-full h-14 rounded-lg bg-[#E4CFAF] border-2 border-[#B39671] shadow-xs relative flex items-center justify-center gap-3 px-3">
        {/* Monitor */}
        <div className="flex flex-col items-center">
          <div className="w-9 h-5 rounded-xs bg-stone-800 border border-stone-600 flex items-center justify-center">
            <Monitor className="w-3 h-3 text-sky-300" />
          </div>
          <div className="w-3 h-1 bg-stone-600" />
        </div>
        {/* Keyboard & Mouse */}
        <div className="flex items-center gap-1.5">
          <div className="w-7 h-2.5 rounded-xs bg-stone-100 border border-stone-300" />
          <div className="w-2 h-2.5 rounded-full bg-stone-200 border border-stone-300" />
        </div>
        {/* Desk label */}
        {!occupant && (
          <span className="absolute right-2 bottom-1 text-[9px] font-medium text-stone-500 flex items-center gap-0.5">
            <Laptop className="w-2.5 h-2.5" /> Open
          </span>
        )}
      </div>

      {/* Chair */}
      <div className="mx-auto mt-1.5 w-8 h-5 rounded-b-lg rounded-t-sm bg-[#6B5B4B] border border-[#4E4135]" />

      {/* Optional NPC seated at desk */}
      {occupant && (
        <NpcAvatar
          name={occupant.name}
          initials={occupant.initials}
          color={occupant.color}
          x={63}
          y={46}
        />
      )}
    </div>
  );
}

export default function OfficeMap({
  employee,
  isModalOpen,
  onRoomChange,
  onInteract,
}) {
  const wrapperRef = useRef(null);
  const stageRef = useRef(null);

  const [scale, setScale] = useState(1);
  const [playerPos, setPlayerPos] = useState(SPAWN_POSITION);
  const [facingRight, setFacingRight] = useState(true);
  const [isMoving, setIsMoving] = useState(false);
  const [ripples, setRipples] = useState([]);

  const playerPosRef = useRef(SPAWN_POSITION);
  const targetPosRef = useRef(null);
  const keysRef = useRef(new Set());
  const currentRoomRef = useRef(detectRoomName(SPAWN_POSITION.x, SPAWN_POSITION.y));
  const onRoomChangeRef = useRef(onRoomChange);
  const onInteractRef = useRef(onInteract);

  onRoomChangeRef.current = onRoomChange;
  onInteractRef.current = onInteract;

  // Responsive scale calculation so 1000x640 fits cleanly inside any viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const updateScale = () => {
      const { clientWidth, clientHeight } = el;
      const sx = (clientWidth - 16) / FLOOR_WIDTH;
      const sy = (clientHeight - 16) / FLOOR_HEIGHT;
      setScale(Math.max(0.45, Math.min(1.12, Math.min(sx, sy))));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Compute nearest interactive hotspot within radius
  const nearestHotspot = useMemo(() => {
    let best = null;
    let bestDist = Infinity;
    for (const hotspot of INTERACTIVE_HOTSPOTS) {
      const dist = Math.hypot(playerPos.x - hotspot.x, playerPos.y - hotspot.y);
      if (dist <= hotspot.radius && dist < bestDist) {
        best = hotspot;
        bestDist = dist;
      }
    }
    return best;
  }, [playerPos]);

  const nearestHotspotRef = useRef(nearestHotspot);
  nearestHotspotRef.current = nearestHotspot;

  // Clear pressed keys when modal opens
  useEffect(() => {
    if (isModalOpen) {
      keysRef.current.clear();
      targetPosRef.current = null;
    }
  }, [isModalOpen]);

  // Keyboard listeners for WASD / Arrows and [E] Interact
  useEffect(() => {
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
        targetPosRef.current = null;
      } else if (key === 'e' && !e.repeat) {
        const nearby = nearestHotspotRef.current;
        if (nearby) {
          e.preventDefault();
          onInteractRef.current(nearby.actionType);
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
  }, [isModalOpen]);

  // Smooth 60fps animation loop for movement
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isModalOpen) {
        const keys = keysRef.current;
        let dx = 0;
        let dy = 0;

        if (keys.has('w') || keys.has('arrowup')) dy -= 1;
        if (keys.has('s') || keys.has('arrowdown')) dy += 1;
        if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
        if (keys.has('d') || keys.has('arrowright')) dx += 1;

        let movingNow = false;
        let nextX = playerPosRef.current.x;
        let nextY = playerPosRef.current.y;

        if (dx !== 0 || dy !== 0) {
          const len = Math.hypot(dx, dy);
          nextX += (dx / len) * MOVE_SPEED * dt;
          nextY += (dy / len) * MOVE_SPEED * dt;
          movingNow = true;
          if (dx !== 0) setFacingRight(dx > 0);
        } else if (targetPosRef.current) {
          const tx = targetPosRef.current.x;
          const ty = targetPosRef.current.y;
          const distX = tx - nextX;
          const distY = ty - nextY;
          const dist = Math.hypot(distX, distY);

          if (dist <= 4) {
            nextX = tx;
            nextY = ty;
            targetPosRef.current = null;
          } else {
            const step = Math.min(dist, MOVE_SPEED * dt);
            nextX += (distX / dist) * step;
            nextY += (distY / dist) * step;
            movingNow = true;
            if (Math.abs(distX) > 1) setFacingRight(distX > 0);
          }
        }

        nextX = clamp(nextX, MIN_X, MAX_X);
        nextY = clamp(nextY, MIN_Y, MAX_Y);

        if (
          nextX !== playerPosRef.current.x ||
          nextY !== playerPosRef.current.y
        ) {
          playerPosRef.current = { x: nextX, y: nextY };
          setPlayerPos({ x: nextX, y: nextY });

          const room = detectRoomName(nextX, nextY);
          if (room !== currentRoomRef.current) {
            currentRoomRef.current = room;
            onRoomChangeRef.current(room);
          }
        }

        setIsMoving(movingNow);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isModalOpen]);

  const handleFloorClick = (e) => {
    if (isModalOpen || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = clamp(
      ((e.clientX - rect.left) / rect.width) * FLOOR_WIDTH,
      MIN_X,
      MAX_X
    );
    const y = clamp(
      ((e.clientY - rect.top) / rect.height) * FLOOR_HEIGHT,
      MIN_Y,
      MAX_Y
    );

    targetPosRef.current = { x, y };

    const rippleId = `${Date.now()}-${Math.random()}`;
    setRipples((prev) => [...prev.slice(-4), { id: rippleId, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== rippleId));
    }, 650);
  };

  const handleHotspotClick = (e, actionType) => {
    e.stopPropagation();
    onInteract(actionType);
  };

  return (
    <div
      ref={wrapperRef}
      className="w-full h-full flex items-center justify-center overflow-hidden select-none"
    >
      {/* Scaled Logical 1000x640 Architectural Floor Plan */}
      <div
        style={{
          width: FLOOR_WIDTH * scale,
          height: FLOOR_HEIGHT * scale,
        }}
        className="relative shrink-0"
      >
        <div
          ref={stageRef}
          onClick={handleFloorClick}
          style={{
            width: FLOOR_WIDTH,
            height: FLOOR_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
            backgroundImage:
              'linear-gradient(to right, rgba(166, 145, 117, 0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(166, 145, 117, 0.11) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
          className="relative bg-[#F6EFE3] border-[6px] border-[#8D7A62] rounded-2xl shadow-[0_20px_50px_rgba(68,52,33,0.12)] overflow-hidden cursor-crosshair"
        >
          {/* ================= ZONE BACKGROUNDS & LABELS ================= */}

          {/* 1. Conference Room (top-left) */}
          <div className="absolute left-0 top-0 w-[325px] h-[315px] bg-[#EFE5D4]/75 pointer-events-none">
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#E3D4BC] border border-[#C6B190] text-[10px] font-bold tracking-[0.14em] text-stone-700 uppercase">
              Conference Room
            </span>
          </div>

          {/* 2. The Bullpen (center) */}
          <div className="absolute left-[325px] top-0 w-[350px] h-[385px] bg-[#F7F0E4]/65 pointer-events-none">
            <span className="absolute top-3 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-md bg-[#E3D4BC] border border-[#C6B190] text-[10px] font-bold tracking-[0.14em] text-stone-700 uppercase">
              The Bullpen
            </span>
          </div>

          {/* 3. Break Room (top-right) */}
          <div
            className="absolute left-[675px] top-0 w-[325px] h-[355px] pointer-events-none"
            style={{
              backgroundColor: '#F3E9D8',
              backgroundImage:
                'linear-gradient(45deg, rgba(196,176,148,0.12) 25%, transparent 25%), linear-gradient(-45deg, rgba(196,176,148,0.12) 25%, transparent 25%)',
              backgroundSize: '28px 28px',
            }}
          >
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#E3D4BC] border border-[#C6B190] text-[10px] font-bold tracking-[0.14em] text-stone-700 uppercase">
              Break Room
            </span>
          </div>

          {/* 4. Michael's Office (bottom-left) */}
          <div className="absolute left-0 top-[315px] w-[325px] h-[325px] bg-[#ECE0CD]/85 pointer-events-none">
            <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-[#DFCEB3] border border-[#C2AA86] text-[10px] font-bold tracking-[0.14em] text-stone-700 uppercase">
              Michael&apos;s Office
            </span>
          </div>

          {/* 5. Reception (bottom-center & lounge) */}
          <div className="absolute left-[325px] top-[385px] w-[675px] h-[255px] bg-[#F5ECDD]/80 pointer-events-none">
            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#E3D4BC] border border-[#C6B190] text-[10px] font-bold tracking-[0.14em] text-stone-700 uppercase">
              Reception
            </span>
          </div>

          {/* ================= INTERIOR PARTITION WALLS (with wide doorways) ================= */}
          {/* Wall between Conference Room & Michael's Office (doorway on right) */}
          <div className="absolute left-0 top-[312px] w-[235px] h-[6px] bg-[#9E8B73] rounded-r-full pointer-events-none" />
          {/* Wall between Conference Room & Bullpen (wide doorway y: 120..220) */}
          <div className="absolute left-[322px] top-0 w-[6px] h-[115px] bg-[#9E8B73] rounded-b-full pointer-events-none" />
          <div className="absolute left-[322px] top-[225px] w-[6px] h-[90px] bg-[#9E8B73] rounded-full pointer-events-none" />
          {/* Wall between Michael's Office & Reception (wide doorway y: 445..545) */}
          <div className="absolute left-[322px] top-[345px] w-[6px] h-[95px] bg-[#9E8B73] rounded-full pointer-events-none" />
          <div className="absolute left-[322px] top-[550px] w-[6px] h-[90px] bg-[#9E8B73] rounded-t-full pointer-events-none" />
          {/* Wall between Bullpen & Break Room (wide doorway y: 135..245) */}
          <div className="absolute left-[672px] top-0 w-[6px] h-[130px] bg-[#9E8B73] rounded-b-full pointer-events-none" />
          <div className="absolute left-[672px] top-[250px] w-[6px] h-[108px] bg-[#9E8B73] rounded-full pointer-events-none" />
          {/* Low divider between Break Room & Reception lounge (doorway on left x: 675..770) */}
          <div className="absolute left-[775px] top-[352px] w-[225px] h-[6px] bg-[#B4A087] rounded-l-full pointer-events-none" />

          {/* ================= FURNITURE & INTERACTIVE OBJECTS ================= */}

          {/* --- CONFERENCE ROOM FURNITURE --- */}
          {/* Whiteboard on top wall */}
          <div className="absolute left-[88px] top-[12px] w-[160px] h-[16px] bg-white border-2 border-stone-400 rounded-sm shadow-2xs flex items-center justify-around px-3 pointer-events-none">
            <div className="w-8 h-0.5 bg-sky-500 rounded" />
            <div className="w-6 h-0.5 bg-amber-500 rounded" />
            <div className="w-10 h-0.5 bg-emerald-500 rounded" />
          </div>

          {/* Conference Room Chairs around table */}
          {[
            { x: 105, y: 108 },
            { x: 162, y: 108 },
            { x: 218, y: 108 },
            { x: 105, y: 210 },
            { x: 162, y: 210 },
            { x: 218, y: 210 },
            { x: 62, y: 158 },
            { x: 262, y: 158 },
          ].map((chair, idx) => (
            <div
              key={idx}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#7A6855] border border-[#5A4B3C] pointer-events-none"
              style={{ left: chair.x, top: chair.y }}
            />
          ))}

          {/* Interactive Conference Table */}
          <button
            type="button"
            onClick={(e) => handleHotspotClick(e, 'meeting')}
            className={`absolute left-[82px] top-[120px] w-[160px] h-[88px] rounded-2xl bg-[#C99F6D] border-2 transition cursor-pointer flex flex-col items-center justify-center gap-1 shadow-md ${
              nearestHotspot?.id === 'conference-board'
                ? 'border-amber-600 ring-4 ring-amber-400/35'
                : 'border-[#9B7549] hover:border-amber-700'
            }`}
          >
            <div className="flex items-center gap-1.5 text-stone-800 bg-[#FAF3E8]/90 px-2.5 py-1 rounded-lg border border-[#B99464] shadow-2xs">
              <Kanban className="w-3.5 h-3.5 text-amber-800" />
              <span className="text-[11px] font-bold">Meeting Board</span>
            </div>
            <span className="text-[9px] font-medium text-stone-800/80">
              Click or [E]
            </span>
          </button>

          {/* --- THE BULLPEN (4 Desk Clusters + Dwight, Stanley, Angela) --- */}
          <DeskCluster
            x={355}
            y={58}
            occupant={{ name: 'Dwight', initials: 'DS', color: '#A16207' }}
          />
          <DeskCluster
            x={522}
            y={58}
            occupant={{ name: 'Stanley', initials: 'SH', color: '#475569' }}
          />
          <DeskCluster
            x={355}
            y={215}
            occupant={{ name: 'Angela', initials: 'AM', color: '#7C3AED' }}
          />
          <DeskCluster x={522} y={215} />

          {/* --- BREAK ROOM FURNITURE --- */}
          {/* Countertop along top wall */}
          <div className="absolute left-[705px] top-[14px] w-[205px] h-[44px] rounded-b-lg bg-[#DFCEB6] border-2 border-[#B39A79] flex items-center justify-between px-3 pointer-events-none">
            <div className="flex items-center gap-2">
              <div className="w-8 h-7 rounded bg-stone-800 border border-stone-600 flex items-center justify-center">
                <Coffee className="w-4 h-4 text-amber-300" />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-stone-600">
                Coffee
              </span>
            </div>
            <div className="w-10 h-6 rounded-sm bg-stone-200 border border-stone-400" />
          </div>

          {/* Interactive Pretzel Day Stand & Coffee Trigger */}
          <button
            type="button"
            onClick={(e) => handleHotspotClick(e, 'pretzel')}
            className={`absolute left-[770px] top-[80px] w-[124px] h-[64px] rounded-xl bg-amber-100 border-2 transition cursor-pointer flex flex-col items-center justify-center gap-0.5 shadow-sm ${
              nearestHotspot?.id === 'pretzel-stand'
                ? 'border-amber-600 ring-4 ring-amber-400/35'
                : 'border-amber-400 hover:border-amber-600'
            }`}
          >
            <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
              <Cookie className="w-4 h-4 text-amber-700" />
              <span>Pretzel Day!</span>
            </div>
            <span className="text-[10px] font-medium text-amber-800">
              Free Pretzels &amp; Coffee
            </span>
          </button>

          {/* Vending Machine */}
          <div className="absolute right-[16px] top-[78px] w-[38px] h-[112px] rounded-lg bg-[#3B4A59] border-2 border-[#25313D] flex flex-col items-center justify-between py-2 px-1 pointer-events-none shadow-sm">
            <div className="w-full h-14 rounded-xs bg-sky-100/80 grid grid-cols-2 gap-0.5 p-1">
              <span className="bg-amber-400 rounded-xs" />
              <span className="bg-rose-400 rounded-xs" />
              <span className="bg-emerald-400 rounded-xs" />
              <span className="bg-sky-400 rounded-xs" />
            </div>
            <span className="text-[7px] font-bold text-stone-200 tracking-wider uppercase">
              Snacks
            </span>
            <div className="w-6 h-3 rounded-xs bg-stone-900" />
          </div>

          {/* Two Small Round Break Tables */}
          {[
            { x: 758, y: 245 },
            { x: 892, y: 245 },
          ].map((table, idx) => (
            <div
              key={idx}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ left: table.x, top: table.y }}
            >
              <div className="absolute -left-7 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#7A6855] border border-[#5A4B3C]" />
              <div className="absolute -right-7 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#7A6855] border border-[#5A4B3C]" />
              <div className="w-12 h-12 rounded-full bg-[#D7BD98] border-2 border-[#A88B64] shadow-xs" />
            </div>
          ))}

          {/* --- MICHAEL'S OFFICE FURNITURE --- */}
          {/* Executive Rug */}
          <div className="absolute left-[46px] top-[375px] w-[228px] h-[196px] rounded-xl bg-[#DFCFBA] border border-[#C7B296] pointer-events-none" />

          {/* Corner Potted Plant */}
          <div className="absolute left-[22px] top-[336px] w-9 h-9 rounded-full bg-emerald-700/90 border-2 border-emerald-900/40 flex items-center justify-center pointer-events-none shadow-xs">
            <div className="w-4 h-4 rounded-full bg-emerald-400/70" />
          </div>

          {/* Executive Chair */}
          <div className="absolute left-[138px] top-[406px] w-[44px] h-[26px] rounded-t-xl rounded-b-md bg-[#3B332D] border border-stone-800 pointer-events-none" />

          {/* Guest Chairs */}
          <div className="absolute left-[96px] top-[542px] w-[30px] h-[22px] rounded-lg bg-[#7A6855] border border-[#5A4B3C] pointer-events-none" />
          <div className="absolute left-[194px] top-[542px] w-[30px] h-[22px] rounded-lg bg-[#7A6855] border border-[#5A4B3C] pointer-events-none" />

          {/* Interactive Michael's Desk & "World's Best Boss" Mug */}
          <button
            type="button"
            onClick={(e) => handleHotspotClick(e, 'michael')}
            className={`absolute left-[78px] top-[442px] w-[164px] h-[84px] rounded-xl bg-[#B88856] border-2 transition cursor-pointer flex items-center justify-between px-4 shadow-md ${
              nearestHotspot?.id === 'michael-desk'
                ? 'border-amber-500 ring-4 ring-amber-400/40'
                : 'border-[#8A6138] hover:border-amber-400'
            }`}
          >
            <div className="flex flex-col items-start">
              <div className="w-10 h-6 rounded-xs bg-stone-800 border border-stone-600 flex items-center justify-center">
                <Monitor className="w-3.5 h-3.5 text-amber-200" />
              </div>
              <span className="mt-1.5 text-[9px] font-bold text-amber-50/90 tracking-wide">
                Regional Mgr
              </span>
            </div>

            {/* World's Best Boss Mug Easter Egg */}
            <div className="flex flex-col items-center bg-white rounded-lg px-2 py-1 border border-stone-300 shadow-xs">
              <div className="flex items-center gap-1 text-[9px] font-extrabold text-stone-800 leading-tight">
                <Coffee className="w-3 h-3 text-stone-700" />
                <span>World&apos;s Best</span>
              </div>
              <span className="text-[8px] font-bold text-amber-700 leading-tight">
                Boss Mug
              </span>
            </div>
          </button>

          {/* --- RECEPTION FURNITURE (Spawn Point) --- */}
          {/* Reception Desk (Interactive Pam-AI) */}
          <button
            type="button"
            onClick={(e) => handleHotspotClick(e, 'pam')}
            className={`absolute left-[402px] top-[436px] w-[196px] h-[66px] rounded-2xl bg-[#D7B78E] border-2 transition cursor-pointer flex items-center justify-center gap-3 px-4 shadow-md ${
              nearestHotspot?.id === 'pam-ai'
                ? 'border-amber-600 ring-4 ring-amber-400/35'
                : 'border-[#A8855D] hover:border-amber-700'
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-amber-600 border-2 border-white shadow-sm flex items-center justify-center text-white text-xs font-bold relative">
              PA
              <Sparkles className="w-3.5 h-3.5 text-amber-200 absolute -top-1 -right-1 drop-shadow" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1 text-xs font-bold text-stone-800">
                <Bot className="w-3.5 h-3.5 text-amber-800" />
                <span>Pam-AI</span>
              </div>
              <p className="text-[10px] font-medium text-stone-700">
                Front Desk • Click or [E]
              </p>
            </div>
          </button>

          {/* Welcome Mat (Spawn Area) */}
          <div className="absolute left-[430px] top-[586px] w-[140px] h-[36px] rounded-lg bg-[#9F6B43] border-2 border-[#7A4E2D] flex items-center justify-center shadow-inner pointer-events-none">
            <span className="text-[10px] font-bold tracking-[0.2em] text-amber-100 uppercase">
              Welcome
            </span>
          </div>

          {/* Reception Lounge Sofa, Plant & Paperless Recycling */}
          <div className="absolute left-[742px] top-[445px] w-[160px] h-[46px] rounded-xl bg-[#C6B196] border-2 border-[#9B856A] flex items-center justify-around px-2 pointer-events-none shadow-xs">
            <div className="w-16 h-6 rounded-md bg-[#B59E82]" />
            <div className="w-16 h-6 rounded-md bg-[#B59E82]" />
          </div>
          <div className="absolute left-[924px] top-[448px] w-10 h-10 rounded-full bg-emerald-700/90 border-2 border-emerald-900/40 flex items-center justify-center pointer-events-none">
            <div className="w-5 h-5 rounded-full bg-emerald-400/70" />
          </div>
          <div className="absolute left-[742px] top-[525px] px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 flex items-center gap-1.5 pointer-events-none">
            <Recycle className="w-3.5 h-3.5 text-emerald-700" />
            <span className="text-[10px] font-semibold text-emerald-800">
              Zero-Paper Recycling Hub
            </span>
          </div>

          {/* ================= CLICK-TO-MOVE RIPPLE INDICATORS ================= */}
          {ripples.map((ripple) => (
            <div
              key={ripple.id}
              className="absolute w-9 h-9 rounded-full border-2 border-amber-600/80 bg-amber-400/20 animate-ripple pointer-events-none z-20"
              style={{ left: ripple.x, top: ripple.y }}
            />
          ))}

          {/* ================= FLOATING INTERACTION PROMPT ================= */}
          {nearestHotspot && !isModalOpen && (
            <div
              className="absolute -translate-x-1/2 -translate-y-full pointer-events-none z-30"
              style={{
                left: nearestHotspot.x,
                top: Math.max(46, nearestHotspot.y - 44),
              }}
            >
              <div className="px-3 py-1.5 rounded-full bg-[#2B3A4A] text-white text-xs font-semibold shadow-lg border border-white/15 flex items-center gap-1.5 whitespace-nowrap">
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-stone-900 font-mono text-[10px] font-extrabold">
                  E
                </span>
                <span>{nearestHotspot.label}</span>
              </div>
            </div>
          )}

          {/* ================= PLAYER AVATAR ================= */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30 flex flex-col items-center"
            style={{ left: playerPos.x, top: playerPos.y }}
          >
            {/* Soft shadow */}
            <div className="absolute top-7 w-7 h-2.5 rounded-full bg-stone-900/20 blur-[1px]" />

            {/* Avatar circle */}
            <div
              className={`w-10 h-10 rounded-full border-[3px] border-white shadow-lg flex items-center justify-center text-white text-xs font-bold transition-transform duration-150 ${
                isMoving ? 'scale-105' : 'scale-100'
              }`}
              style={{ backgroundColor: employee.avatarColor }}
            >
              {employee.initials}
              {/* Subtle direction dot */}
              <span
                className={`absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white/85 ${
                  facingRight ? '-right-0.5' : '-left-0.5'
                }`}
              />
            </div>

            {/* Player Name Tag */}
            <div className="mt-1 px-2 py-0.5 rounded-full bg-[#2B3A4A] text-white text-[10px] font-bold shadow-sm whitespace-nowrap flex items-center gap-1">
              <span>{employee.name}</span>
              <span className="text-amber-300 font-normal">(You)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
