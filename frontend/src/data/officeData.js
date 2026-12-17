export const FLOOR_WIDTH = 1000;
export const FLOOR_HEIGHT = 640;
export const PLAYER_RADIUS = 18;
export const SPAWN_POSITION = { x: 500, y: 558 };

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
    role: 'AI Receptionist',
    room: 'Reception',
    color: '#D97706',
    initials: 'PA',
    status: 'Online',
    isAI: true,
  },
  {
    id: 'dwight',
    name: 'Dwight',
    role: 'Assistant to the Regional Manager',
    room: 'The Bullpen',
    color: '#A16207',
    initials: 'DS',
    status: 'At Desk',
  },
  {
    id: 'stanley',
    name: 'Stanley',
    role: 'Sales • Crossword Mode',
    room: 'The Bullpen',
    color: '#475569',
    initials: 'SH',
    status: 'Online',
  },
  {
    id: 'angela',
    name: 'Angela',
    role: 'Head of Accounting',
    room: 'The Bullpen',
    color: '#7C3AED',
    initials: 'AM',
    status: 'Online',
  },
];

export const ROOM_ZONES = [
  {
    id: 'conference',
    name: 'Conference Room',
    bounds: { x1: 0, y1: 0, x2: 325, y2: 315 },
    subtitle: 'Whiteboard & Team Standups',
  },
  {
    id: 'bullpen',
    name: 'The Bullpen',
    bounds: { x1: 325, y1: 0, x2: 675, y2: 385 },
    subtitle: 'Sales & Accounting Desks',
  },
  {
    id: 'breakroom',
    name: 'Break Room',
    bounds: { x1: 675, y1: 0, x2: 1000, y2: 355 },
    subtitle: 'Coffee, Vending & Pretzel Day',
  },
  {
    id: 'michael',
    name: "Michael's Office",
    bounds: { x1: 0, y1: 315, x2: 325, y2: 640 },
    subtitle: 'Regional Manager Suite',
  },
  {
    id: 'reception',
    name: 'Reception',
    bounds: { x1: 325, y1: 385, x2: 1000, y2: 640 },
    subtitle: 'Front Desk & Welcome Mat',
  },
];

export function detectRoomName(x, y) {
  for (const zone of ROOM_ZONES) {
    const { x1, y1, x2, y2 } = zone.bounds;
    if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
      return zone.name;
    }
  }
  if (x > 675 && y > 355 && y < 385) {
    return 'Break Room';
  }
  return 'The Bullpen';
}

export const INTERACTIVE_HOTSPOTS = [
  {
    id: 'pam-ai',
    label: 'Talk to Pam-AI',
    shortLabel: 'Pam-AI',
    x: 500,
    y: 470,
    radius: 85,
    actionType: 'pam',
  },
  {
    id: 'conference-board',
    label: 'Open Meeting Board',
    shortLabel: 'Meeting Board',
    x: 162,
    y: 165,
    radius: 105,
    actionType: 'meeting',
  },
  {
    id: 'pretzel-stand',
    label: 'Grab Pretzel & Coffee',
    shortLabel: 'Pretzel Day!',
    x: 830,
    y: 112,
    radius: 95,
    actionType: 'pretzel',
  },
  {
    id: 'michael-desk',
    label: "Inspect World's Best Boss Mug",
    shortLabel: "Michael's Desk",
    x: 160,
    y: 488,
    radius: 95,
    actionType: 'michael',
  },
];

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
