export const FLOOR_WIDTH = 24;
export const FLOOR_DEPTH = 16;
export const PLAYER_RADIUS = 0.42;
export const SPAWN_POSITION = { x: 0, z: 6.2 };

export const OVERVIEW_CAMERA = {
  position: [0, 18.5, 20.5],
  target: [0, 0.5, 0],
};

export const DEPARTMENTS = [
  { id: 'Sales', label: 'Sales', title: 'Sales Representative' },
  { id: 'Accounting', label: 'Accounting', title: 'Staff Accountant' },
  { id: 'Intern', label: 'Intern', title: 'Scranton Intern' },
  { id: 'Customer Service', label: 'Customer Service', title: 'Client Specialist' },
  { id: 'Quality Assurance', label: 'Quality Assurance', title: 'QA Director' },
];

export const AVATAR_COLORS = [
  { name: 'Scranton Blue', hex: '#2563EB', ring: 'ring-blue-300' },
  { name: 'Dunder Sage', hex: '#15803D', ring: 'ring-emerald-300' },
  { name: 'Beet Burgundy', hex: '#9F1239', ring: 'ring-rose-300' },
  { name: 'Mustard Gold', hex: '#B45309', ring: 'ring-amber-300' },
  { name: 'Plum Cardigan', hex: '#6D28D9', ring: 'ring-violet-300' },
  { name: 'Slate Charcoal', hex: '#334155', ring: 'ring-slate-300' },
];

export const ROSTER_NPCS = [
  {
    id: 'pam-ai',
    name: 'Pam-AI',
    role: 'Holographic AI Receptionist',
    room: 'Reception',
    color: '#D97706',
    shirtColor: '#F59E0B',
    initials: 'PA',
    status: 'Online',
    isAI: true,
    position: [-1.1, 0, 2.75],
    rotationY: 0,
    activity: 'Welcoming branch visitors',
  },
  {
    id: 'dwight',
    name: 'Dwight',
    role: 'Assistant to the Regional Manager',
    room: 'The Bullpen',
    color: '#A16207',
    shirtColor: '#CA8A04',
    initials: 'DS',
    status: 'At Desk',
    position: [-2.1, 0, -4.85],
    rotationY: Math.PI,
    activity: 'Monitoring paper inventory',
  },
  {
    id: 'stanley',
    name: 'Stanley',
    role: 'Sales • Crossword Mode',
    room: 'The Bullpen',
    color: '#475569',
    shirtColor: '#64748B',
    initials: 'SH',
    status: 'Online',
    position: [2.1, 0, -4.85],
    rotationY: Math.PI,
    activity: 'Solving Tuesday crossword',
  },
  {
    id: 'angela',
    name: 'Angela',
    role: 'Head of Accounting',
    room: 'The Bullpen',
    color: '#7C3AED',
    shirtColor: '#8B5CF6',
    initials: 'AM',
    status: 'Online',
    position: [-2.1, 0, -0.65],
    rotationY: Math.PI,
    activity: 'Auditing branch ledger',
  },
];

export const ROOM_ZONES = [
  {
    id: 'reception',
    name: 'Reception',
    shortName: 'Reception',
    bounds: { x1: -4, z1: 1.6, x2: 12, z2: 8 },
    center: [0, 0, 4.6],
    subtitle: 'Front Desk, Holographic AI & Lounge',
    description:
      'The welcoming hub of DunderOS. Speak with holographic Pam-AI, launch MichaelBot for agentic workflows, or check the Zero-Paper Recycling Hub.',
    camera: {
      position: [1.5, 6.2, 11.4],
      target: [0, 1.0, 3.8],
    },
    inspectCamera: {
      position: [0.3, 3.5, 7.6],
      target: [0, 1.35, 3.4],
    },
    primaryAction: { type: 'michaelbot', label: 'Ask MichaelBot AI' },
    secondaryAction: { type: 'pam', label: 'Talk to Pam-AI' },
  },
  {
    id: 'conference',
    name: 'Conference Room',
    shortName: 'Conference',
    bounds: { x1: -12, z1: -8, x2: -4, z2: 0 },
    center: [-8, 0, -4],
    subtitle: 'Digital Whiteboard & Team Standups',
    description:
      'Collaborate around the digital conference table, manage synced Kanban tasks, and summarize live Conference Chat with MichaelBot.',
    camera: {
      position: [-3.2, 6.8, 2.2],
      target: [-8.0, 0.9, -4.2],
    },
    inspectCamera: {
      position: [-5.8, 3.9, -0.6],
      target: [-8.0, 1.2, -4.6],
    },
    primaryAction: { type: 'meeting', label: 'Open Meeting Board' },
  },
  {
    id: 'bullpen',
    name: 'The Bullpen',
    shortName: 'Bullpen',
    bounds: { x1: -4, z1: -8, x2: 4, z2: 1.6 },
    center: [0, 0, -3.2],
    subtitle: 'Sales & Accounting Workstations',
    description:
      'The beating heart of Scranton paper operations. Dwight, Stanley, and Angela are online at their desks with an open hot-desk ready for visitors.',
    camera: {
      position: [0, 7.2, 4.6],
      target: [0, 0.8, -3.2],
    },
    inspectCamera: {
      position: [0, 4.6, 1.2],
      target: [0, 0.9, -3.4],
    },
    primaryAction: { type: 'michaelbot', label: 'Assign Task via AI' },
  },
  {
    id: 'breakroom',
    name: 'Break Room',
    shortName: 'Break Room',
    bounds: { x1: 4, z1: -8, x2: 12, z2: 1.0 },
    center: [8, 0, -3.5],
    subtitle: 'Espresso Bar, Vending & Pretzel Day',
    description:
      'Recharge with fresh Scranton roast coffee, browse the snack vending machine, and grab a complimentary Pretzel Day treat for +10 Morale.',
    camera: {
      position: [4.2, 6.5, 3.2],
      target: [8.4, 0.9, -3.8],
    },
    inspectCamera: {
      position: [6.8, 3.6, -1.6],
      target: [9.2, 1.1, -5.6],
    },
    primaryAction: { type: 'pretzel', label: 'Grab Pretzel & Coffee' },
  },
  {
    id: 'michael',
    name: "Michael's Office",
    shortName: "Michael's Office",
    bounds: { x1: -12, z1: 0, x2: -4, z2: 8 },
    center: [-8, 0, 4],
    subtitle: 'Regional Manager Executive Suite',
    description:
      "Step into the Regional Manager's suite featuring the mahogany executive desk, framed awards, and the iconic World's Best Boss mug.",
    camera: {
      position: [-3.0, 6.0, 9.6],
      target: [-8.0, 0.9, 4.0],
    },
    inspectCamera: {
      position: [-5.6, 3.4, 6.8],
      target: [-8.0, 1.0, 3.8],
    },
    primaryAction: { type: 'michael', label: "Inspect Boss Mug" },
  },
];

export function detectRoomName(x, z) {
  for (const zone of ROOM_ZONES) {
    const { x1, z1, x2, z2 } = zone.bounds;
    if (x >= x1 && x <= x2 && z >= z1 && z <= z2) {
      return zone.name;
    }
  }
  if (x > 4 && z > 1.0 && z < 1.6) {
    return 'Reception';
  }
  return 'The Bullpen';
}

export const INTERACTIVE_HOTSPOTS = [
  {
    id: 'pam-ai',
    label: 'Talk to Pam-AI',
    shortLabel: 'Pam-AI Concierge',
    roomId: 'reception',
    x: -1.1,
    y: 1.35,
    z: 3.35,
    radius: 2.75,
    actionType: 'pam',
    accent: '#F59E0B',
  },
  {
    id: 'michaelbot-ai',
    label: 'Chat with MichaelBot AI',
    shortLabel: 'MichaelBot Holo',
    roomId: 'reception',
    x: 1.45,
    y: 1.45,
    z: 3.35,
    radius: 2.75,
    actionType: 'michaelbot',
    accent: '#38BDF8',
  },
  {
    id: 'conference-board',
    label: 'Open Meeting Board',
    shortLabel: 'Meeting Board',
    roomId: 'conference',
    x: -8.0,
    y: 1.25,
    z: -4.0,
    radius: 3.2,
    actionType: 'meeting',
    accent: '#FBBF24',
  },
  {
    id: 'pretzel-stand',
    label: 'Grab Pretzel & Coffee',
    shortLabel: 'Pretzel Day!',
    roomId: 'breakroom',
    x: 9.4,
    y: 1.2,
    z: -5.6,
    radius: 2.7,
    actionType: 'pretzel',
    accent: '#FB923C',
  },
  {
    id: 'michael-desk',
    label: "Inspect World's Best Boss Mug",
    shortLabel: 'Boss Mug',
    roomId: 'michael',
    x: -8.0,
    y: 1.15,
    z: 3.8,
    radius: 2.8,
    actionType: 'michael',
    accent: '#F59E0B',
  },
];

// Axis-aligned 2D bounding boxes (X, Z) for walls and furniture collision
export const COLLISION_BOXES = [
  // Interior partition walls (leaving wide doorways)
  // Conference <-> Michael's Office (Z = 0, doorway X: -6.6..-4.0)
  { minX: -12.0, maxX: -6.6, minZ: -0.15, maxZ: 0.15 },
  // Conference <-> Bullpen (X = -4, doorway Z: -5.2..-2.6)
  { minX: -4.15, maxX: -3.85, minZ: -8.0, maxZ: -5.2 },
  { minX: -4.15, maxX: -3.85, minZ: -2.6, maxZ: 0.0 },
  // Michael's Office <-> Reception (X = -4, doorway Z: 2.5..5.3)
  { minX: -4.15, maxX: -3.85, minZ: 0.0, maxZ: 2.5 },
  { minX: -4.15, maxX: -3.85, minZ: 5.3, maxZ: 8.0 },
  // Bullpen <-> Break Room (X = 4, doorway Z: -4.8..-2.0)
  { minX: 3.85, maxX: 4.15, minZ: -8.0, maxZ: -4.8 },
  { minX: 3.85, maxX: 4.15, minZ: -2.0, maxZ: 1.0 },
  // Break Room <-> Reception lounge divider (Z = 1.0, doorway X: 4.0..6.8)
  { minX: 6.8, maxX: 12.0, minZ: 0.85, maxZ: 1.15 },

  // Furniture footprints
  // Conference Table
  { minX: -9.85, maxX: -6.15, minZ: -5.05, maxZ: -2.95 },
  // Bullpen Desks
  { minX: -3.1, maxX: -1.1, minZ: -6.4, maxZ: -5.05 },
  { minX: 1.1, maxX: 3.1, minZ: -6.4, maxZ: -5.05 },
  { minX: -3.1, maxX: -1.1, minZ: -2.2, maxZ: -0.85 },
  { minX: 1.1, maxX: 3.1, minZ: -2.2, maxZ: -0.85 },
  // Break Room counter, pretzel stand, vending, tables
  { minX: 4.5, maxX: 8.1, minZ: -7.9, maxZ: -6.65 },
  { minX: 8.35, maxX: 10.55, minZ: -6.45, maxZ: -5.05 },
  { minX: 10.85, maxX: 11.95, minZ: -5.85, maxZ: -4.4 },
  { minX: 5.55, maxX: 6.85, minZ: -2.45, maxZ: -1.15 },
  { minX: 9.15, maxX: 10.45, minZ: -2.45, maxZ: -1.15 },
  // Michael's Executive Desk
  { minX: -9.65, maxX: -6.35, minZ: 3.1, maxZ: 4.55 },
  // Reception Desk
  { minX: -2.35, maxX: 2.35, minZ: 2.85, maxZ: 4.05 },
  // Reception Lounge Sofa & Recycling Hub
  { minX: 6.75, maxX: 9.65, minZ: 3.05, maxZ: 4.25 },
  { minX: 7.25, maxX: 9.15, minZ: 5.45, maxZ: 6.45 },
];

export function resolvePlayerCollision(nextX, nextZ, radius = PLAYER_RADIUS) {
  const halfW = FLOOR_WIDTH / 2 - radius - 0.35;
  const halfD = FLOOR_DEPTH / 2 - radius - 0.35;

  let x = Math.max(-halfW, Math.min(halfW, nextX));
  let z = Math.max(-halfD, Math.min(halfD, nextZ));

  // Two passes resolve corner contacts smoothly
  for (let pass = 0; pass < 2; pass++) {
    for (const box of COLLISION_BOXES) {
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          x += (dx / dist) * overlap;
          z += (dz / dist) * overlap;
        } else {
          // Inside box: push out along shallowest axis
          const leftPen = Math.abs(x - box.minX);
          const rightPen = Math.abs(box.maxX - x);
          const topPen = Math.abs(z - box.minZ);
          const botPen = Math.abs(box.maxZ - z);
          const minPen = Math.min(leftPen, rightPen, topPen, botPen);
          if (minPen === leftPen) x = box.minX - radius;
          else if (minPen === rightPen) x = box.maxX + radius;
          else if (minPen === topPen) z = box.minZ - radius;
          else z = box.maxZ + radius;
        }
      }
    }
  }

  return {
    x: Math.max(-halfW, Math.min(halfW, x)),
    z: Math.max(-halfD, Math.min(halfD, z)),
  };
}

export const INITIAL_BOARD_TASKS = [
  {
    id: 'task-1',
    title: 'Finalize Q4 Paperless Proposal',
    owner: 'Pam-AI',
    column: 'todo',
  },
  {
    id: 'task-2',
    title: 'Sync Scranton Sales Pipeline',
    owner: 'Dwight',
    column: 'doing',
  },
  {
    id: 'task-3',
    title: 'Audit Pretzel Day Sustainability Credits',
    owner: 'Angela',
    column: 'doing',
  },
  {
    id: 'task-4',
    title: 'Deploy Virtual Branch Check-in',
    owner: 'You',
    column: 'done',
  },
];
