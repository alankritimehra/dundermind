# DunderOS: The Virtual Branch

> **PATH 03 • CHECKPOINT 1** — A lightweight, browser-based 2D top-down virtual office built with React, Vite, Tailwind CSS, and `lucide-react`.

## Features

- **Employee ID Badge Login (`BadgeLogin.jsx`)**: Customize your name, department/role (`Sales`, `Accounting`, `Intern`, etc.), and avatar color before clocking into the Scranton branch.
- **2D Top-Down Office Floor Plan (`OfficeMap.jsx`)**: Warm beige architectural layout with 5 distinct labeled zones:
  - **Conference Room** (top-left): Whiteboard, table, chairs, and an interactive **Meeting Board** (`To-Do` / `Doing` / `Done`).
  - **The Bullpen** (center): 4 neat desk clusters with computers and static NPC avatars (`Dwight`, `Stanley`, `Angela`).
  - **Break Room** (top-right): Coffee counter, vending machine, two round tables, and a **Pretzel Day!** stand.
  - **Michael's Office** (bottom-left): Executive desk with the **"World's Best Boss"** mug easter egg.
  - **Reception** (bottom-center — spawn point): Welcome mat and **Pam-AI** front desk concierge.
- **Smooth Movement & Room Detection**:
  - `WASD` / Arrow keys and **Click-to-Move** with an expanding floor ripple indicator.
  - Boundary clamping and automatic `Current Room` detection in the top bar.
  - `[E]` key proximity prompt or direct click to interact with objects and NPCs.
- **Green Impact Tracker**: Tracks virtual sheets saved and CO₂ avoided, ticking up as you collaborate in the virtual branch.

## Getting Started

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
├── components/
│   ├── BadgeLogin.jsx   # Dunder Mifflin Employee ID Badge entry screen
│   ├── Modal.jsx        # Reusable modal + Pam-AI Welcome & Meeting Board modals
│   └── OfficeMap.jsx    # 2D floor plan, WASD/click-to-move, room detection, hotspots
├── data/
│   └── officeData.js    # Room coordinates, NPC roster, interactive hotspots, board tasks
├── App.jsx              # Top bar, sidebar roster, toast notifications, green impact state
├── index.css            # Tailwind CSS import & ripple/toast animations
└── main.jsx             # React entry point
```
