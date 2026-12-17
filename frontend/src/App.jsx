import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Bot,
  Building2,
  Camera,
  CheckCircle2,
  Coffee,
  Compass,
  Cookie,
  Eye,
  Kanban,
  Leaf,
  LogOut,
  MapPin,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Settings,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import BadgeLogin from './components/BadgeLogin';
import MichaelBotModal from './components/MichaelBotModal';
import { MeetingBoardModal, PamWelcomeModal } from './components/Modal';
import {
  OVERVIEW_CAMERA,
  ROSTER_NPCS,
  ROOM_ZONES,
  SPAWN_POSITION,
  detectRoomName,
} from './data/officeData';

const OfficeScene = lazy(() => import('./components/3d/OfficeScene'));

export default function App() {
  const [employee, setEmployee] = useState(null);
  const [navigationMode, setNavigationMode] = useState('free'); // 'free' | 'employee'
  const [selectedRoomId, setSelectedRoomId] = useState('reception');
  const [currentRoom, setCurrentRoom] = useState(() =>
    detectRoomName(SPAWN_POSITION.x, SPAWN_POSITION.z)
  );
  const [cameraGoal, setCameraGoal] = useState(() => ({
    ...OVERVIEW_CAMERA,
    id: 1,
  }));

  // Employee 3D position & click-to-walk target
  const playerPosRef = useRef({ ...SPAWN_POSITION });
  const [walkTarget, setWalkTarget] = useState(null);
  const [nearestHotspot, setNearestHotspot] = useState(null);

  // Green Impact & Morale indicators
  const [greenImpact, setGreenImpact] = useState({
    sheetsSaved: 42,
    co2Avoided: 1.8,
  });
  const [morale, setMorale] = useState(92);
  const [impactPulse, setImpactPulse] = useState(false);

  // HUD & Settings state
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showParticles, setShowParticles] = useState(true);
  const [shadowsEnabled, setShadowsEnabled] = useState(true);

  // Interactive UI & Modals
  const [activeModal, setActiveModal] = useState(null); // 'pam' | 'meeting' | 'michaelbot' | null
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Shared backend-synced state: Meeting Board tasks, Conference Chat, MichaelBot
  const [boardTasks, setBoardTasks] = useState([]);
  const [conferenceMessages, setConferenceMessages] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [botMode, setBotMode] = useState('mock');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadWorkspace() {
      try {
        const [tasksRes, meetingsRes, chatRes] = await Promise.all([
          fetch('/api/tasks'),
          fetch('/api/meetings/messages'),
          fetch('/api/chat'),
        ]);
        if (!active) return;

        if (tasksRes.ok) {
          const data = await tasksRes.json();
          if (Array.isArray(data.tasks)) setBoardTasks(data.tasks);
        }
        if (meetingsRes.ok) {
          const data = await meetingsRes.json();
          if (Array.isArray(data.messages)) setConferenceMessages(data.messages);
        }
        if (chatRes.ok) {
          const data = await chatRes.json();
          if (Array.isArray(data.messages)) setChatMessages(data.messages);
          if (data.mode) setBotMode(data.mode);
        }
      } catch (err) {
        console.warn('Running in offline UI mode:', err.message);
      }
    }
    loadWorkspace();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const bumpGreenImpact = useCallback((sheets = 1, co2 = 0.1) => {
    setGreenImpact((prev) => ({
      sheetsSaved: prev.sheetsSaved + sheets,
      co2Avoided: Number((prev.co2Avoided + co2).toFixed(1)),
    }));
    setImpactPulse(true);
    window.setTimeout(() => setImpactPulse(false), 450);
  }, []);

  const showToast = useCallback((message, variant = 'pretzel') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, variant });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  const handleClockIn = (profile) => {
    playerPosRef.current = { ...SPAWN_POSITION };
    setWalkTarget(null);
    setEmployee(profile);
    setNavigationMode('free');
    setSelectedRoomId('reception');
    setCurrentRoom(detectRoomName(SPAWN_POSITION.x, SPAWN_POSITION.z));
    setCameraGoal({ ...OVERVIEW_CAMERA, id: Date.now() });
    showToast(`Welcome to DunderOS 3D, ${profile.name}!`, 'michael');
  };

  const handleSelectRoom = useCallback((roomId) => {
    if (!roomId) {
      setSelectedRoomId(null);
      return;
    }
    const zone = ROOM_ZONES.find((r) => r.id === roomId);
    if (!zone) return;
    setNavigationMode('free');
    setSelectedRoomId(zone.id);
    setCurrentRoom(zone.name);
    setCameraGoal({ ...zone.camera, id: Date.now() });
  }, []);

  const handleInspectRoom = useCallback((roomId) => {
    const zone = ROOM_ZONES.find((r) => r.id === roomId);
    if (!zone) return;
    setNavigationMode('free');
    setSelectedRoomId(zone.id);
    setCurrentRoom(zone.name);
    setCameraGoal({
      ...(zone.inspectCamera || zone.camera),
      id: Date.now(),
    });
  }, []);

  const handleResetCamera = useCallback(() => {
    setNavigationMode('free');
    setSelectedRoomId(null);
    setCameraGoal({ ...OVERVIEW_CAMERA, id: Date.now() });
  }, []);

  const handleModeSwitch = useCallback((mode) => {
    setNavigationMode(mode);
    setWalkTarget(null);
    if (mode === 'employee') {
      setCurrentRoom(
        detectRoomName(playerPosRef.current.x, playerPosRef.current.z)
      );
      showToast('Employee Mode: Walk with WASD or click the floor', 'michael');
    } else {
      setCameraGoal({ ...OVERVIEW_CAMERA, id: Date.now() });
      showToast('Free Camera Mode: Orbit, zoom & click any room', 'michael');
    }
  }, [showToast]);

  const handleInteract = useCallback(
    (actionType) => {
      if (actionType === 'pam') {
        bumpGreenImpact(1, 0.1);
        setActiveModal('pam');
      } else if (actionType === 'michaelbot') {
        bumpGreenImpact(1, 0.1);
        setActiveModal('michaelbot');
      } else if (actionType === 'meeting') {
        bumpGreenImpact(1, 0.1);
        setActiveModal('meeting');
      } else if (actionType === 'pretzel') {
        bumpGreenImpact(1, 0.1);
        setMorale((prev) => Math.min(100, prev + 4));
        showToast("It's Pretzel Day! +10 Morale", 'pretzel');
      } else if (actionType === 'michael') {
        bumpGreenImpact(1, 0.1);
        setMorale((prev) => Math.min(100, prev + 2));
        showToast("World's Best Boss: Keep up the virtual grind!", 'michael');
      }
    },
    [bumpGreenImpact, showToast]
  );

  const handleAddBoardTask = async (title) => {
    const owner = employee?.name || 'You';
    bumpGreenImpact(1, 0.1);
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, assignee: owner, owner, column: 'todo' }),
      });
      if (res.ok) {
        const data = await res.json();
        setBoardTasks(data.tasks || []);
        return;
      }
    } catch {
      // Fallback to local state if API is unavailable
    }
    setBoardTasks((prev) => [
      { id: `task-${Date.now()}`, title, owner, column: 'todo' },
      ...prev,
    ]);
  };

  const handleMoveBoardTask = async (taskId, nextColumn) => {
    bumpGreenImpact(1, 0.1);
    setBoardTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, column: nextColumn } : t))
    );
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ column: nextColumn }),
      });
      if (res.ok) {
        const data = await res.json();
        setBoardTasks(data.tasks || []);
      }
    } catch {
      // Local state already updated
    }
  };

  const handleDeleteBoardTask = async (taskId) => {
    setBoardTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      const res = await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
      if (res.ok) {
        const data = await res.json();
        setBoardTasks(data.tasks || []);
      }
    } catch {
      // Local state already updated
    }
  };

  const handlePostConferenceMessage = async (text) => {
    const sender = employee?.name || 'You';
    const role = employee?.department || 'Branch Team';
    try {
      const res = await fetch('/api/meetings/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender, role, text }),
      });
      if (res.ok) {
        const data = await res.json();
        setConferenceMessages(data.messages || []);
        bumpGreenImpact(1, 0.1);
      }
    } catch (err) {
      console.warn('Could not post conference message:', err.message);
    }
  };

  const handleSendMichaelBotMessage = async (text) => {
    setChatError('');
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      actions: [],
    };
    setChatMessages((prev) => [...prev, tempUserMsg]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response from MichaelBot.');
      }

      if (data.mode) setBotMode(data.mode);
      setChatMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        data.userMessage,
        data.assistantMessage,
      ]);

      if (Array.isArray(data.tasks)) {
        setBoardTasks(data.tasks);
      }
      if (Array.isArray(data.actions) && data.actions.length > 0) {
        bumpGreenImpact(1, 0.1);
      }
    } catch (err) {
      setChatMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id));
      setChatError(err.message || 'Could not reach MichaelBot API.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleResetMichaelBotChat = async () => {
    setChatError('');
    try {
      const res = await fetch('/api/chat', { method: 'DELETE' });
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data.messages || []);
      }
    } catch (err) {
      setChatError(err.message || 'Could not reset chat.');
    }
  };

  const handleSummarizeConference = async () => {
    setActiveModal('michaelbot');
    await handleSendMichaelBotMessage(
      'Summarize what happened in the Conference Room chat'
    );
  };

  // Online Roster: MichaelBot, Pam-AI, You
  const onlineRoster = useMemo(() => {
    if (!employee) return [];
    const michaelBot = {
      id: 'michaelbot',
      name: 'MichaelBot',
      role: 'AI Receptionist & Agent',
      color: '#2B3A4A',
      initials: 'MB',
      status: 'Online',
      isAI: true,
      modalTarget: 'michaelbot',
    };
    const pam = ROSTER_NPCS.find((n) => n.id === 'pam-ai');
    const you = {
      id: 'you',
      name: 'You',
      sublabel: employee.name,
      role: `${employee.department} • ${currentRoom}`,
      color: employee.avatarColor,
      initials: employee.initials,
      status: 'Active',
      isYou: true,
    };
    return [michaelBot, pam, you].filter(Boolean);
  }, [employee, currentRoom]);

  const activeZone = useMemo(() => {
    if (navigationMode === 'free' && selectedRoomId) {
      return ROOM_ZONES.find((z) => z.id === selectedRoomId) || ROOM_ZONES[0];
    }
    return (
      ROOM_ZONES.find((z) => z.name === currentRoom) || ROOM_ZONES[0]
    );
  }, [navigationMode, selectedRoomId, currentRoom]);

  const taskStats = useMemo(() => {
    const todo = boardTasks.filter((t) => (t.column || 'todo') === 'todo').length;
    const doing = boardTasks.filter((t) => t.column === 'doing').length;
    const done = boardTasks.filter(
      (t) => t.column === 'done' || t.status === 'Done'
    ).length;
    return { todo, doing, done, total: boardTasks.length };
  }, [boardTasks]);

  if (!employee) {
    return <BadgeLogin onClockIn={handleClockIn} />;
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 relative select-none">
      {/* ================= FULL-BLEED 3D OFFICE CANVAS ================= */}
      <div className="absolute inset-0 z-0">
        <Suspense
          fallback={
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 text-slate-200 gap-3">
              <div className="w-9 h-9 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
              <p className="text-xs font-medium tracking-wide text-slate-400">
                Loading 3D Floating Office...
              </p>
            </div>
          }
        >
          <OfficeScene
            employee={employee}
            navigationMode={navigationMode}
            isModalOpen={activeModal !== null}
            selectedRoomId={selectedRoomId}
            currentRoomName={currentRoom}
            cameraGoal={cameraGoal}
            playerPosRef={playerPosRef}
            walkTarget={walkTarget}
            nearestHotspot={nearestHotspot}
            tasksCount={boardTasks.length}
            showParticles={showParticles}
            shadowsEnabled={shadowsEnabled}
            onSelectRoom={handleSelectRoom}
            onInspectRoom={handleInspectRoom}
            onFloorWalkClick={(x, z) => setWalkTarget({ x, z })}
            onClearWalkTarget={() => setWalkTarget(null)}
            onRoomChange={setCurrentRoom}
            onNearestHotspotChange={setNearestHotspot}
            onInteract={handleInteract}
          />
        </Suspense>
      </div>

      {/* ================= TOP GLASSMORPHISM BAR ================= */}
      <header className="absolute top-3 left-3 right-3 z-20 pointer-events-none flex items-center justify-between gap-3 flex-wrap">
        {/* Left: Branding + Room Badge */}
        <div className="pointer-events-auto flex items-center gap-3 px-3.5 py-2 rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/10 shadow-xl">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-bold text-white tracking-tight truncate">
              DunderOS: The Virtual Branch
            </h1>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-300">
              <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">{currentRoom}</span>
            </div>
          </div>
        </div>

        {/* Center: Navigation Mode Switcher + Reset */}
        <div className="pointer-events-auto flex items-center gap-1.5 p-1 rounded-2xl bg-slate-950/75 backdrop-blur-md border border-white/10 shadow-xl">
          <button
            type="button"
            onClick={() => handleModeSwitch('free')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              navigationMode === 'free'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Free Camera</span>
          </button>
          <button
            type="button"
            onClick={() => handleModeSwitch('employee')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              navigationMode === 'employee'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/10'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Employee Mode</span>
          </button>

          {navigationMode === 'free' && (
            <button
              type="button"
              onClick={handleResetCamera}
              title="Reset camera overview"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer border-l border-white/10 ml-0.5 pl-2.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>

        {/* Right: MichaelBot AI, Green Impact, Settings */}
        <div className="pointer-events-auto flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => setActiveModal('michaelbot')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-100 text-xs font-semibold backdrop-blur-md shadow-xl transition cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5 text-sky-300" />
            <span>MichaelBot AI</span>
          </button>

          <div
            className={`hidden md:flex items-center gap-2 px-3 py-2 rounded-2xl bg-emerald-950/70 border border-emerald-400/30 text-emerald-200 text-xs font-semibold backdrop-blur-md shadow-xl transition-transform duration-300 ${
              impactPulse ? 'scale-105 border-emerald-300' : ''
            }`}
          >
            <Leaf className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">
              {greenImpact.sheetsSaved} Sheets • {greenImpact.co2Avoided.toFixed(1)} kg CO₂
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen((prev) => !prev)}
            aria-label="3D Scene Settings"
            className="p-2 rounded-2xl bg-slate-950/70 hover:bg-slate-900/90 border border-white/10 text-slate-200 backdrop-blur-md shadow-xl transition cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>

          {settingsOpen && (
            <div className="absolute right-0 top-12 w-56 rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-white/15 p-3 shadow-2xl space-y-2.5 text-xs">
              <p className="font-bold uppercase tracking-wider text-[10px] text-slate-400">
                3D Scene Settings
              </p>
              <label className="flex items-center justify-between cursor-pointer text-slate-200">
                <span>Soft Shadows</span>
                <input
                  type="checkbox"
                  checked={shadowsEnabled}
                  onChange={(e) => setShadowsEnabled(e.target.checked)}
                  className="accent-amber-400 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between cursor-pointer text-slate-200">
                <span>Floating Particles</span>
                <input
                  type="checkbox"
                  checked={showParticles}
                  onChange={(e) => setShowParticles(e.target.checked)}
                  className="accent-amber-400 cursor-pointer"
                />
              </label>
            </div>
          )}
        </div>
      </header>

      {/* ================= LEFT FLOATING PANEL (Profile, Roster, Quick Rooms) ================= */}
      <div className="absolute left-3 top-20 z-10 pointer-events-none flex flex-col gap-2 max-h-[calc(100vh-10rem)]">
        <button
          type="button"
          onClick={() => setLeftPanelOpen((p) => !p)}
          className="pointer-events-auto self-start inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-900/90 border border-white/10 text-[11px] font-medium text-slate-200 backdrop-blur-md shadow-lg cursor-pointer"
        >
          {leftPanelOpen ? (
            <>
              <PanelLeftClose className="w-3.5 h-3.5 text-amber-300" />
              <span>Hide Nav</span>
            </>
          ) : (
            <>
              <PanelLeftOpen className="w-3.5 h-3.5 text-amber-300" />
              <span>Office Nav</span>
            </>
          )}
        </button>

        {leftPanelOpen && (
          <aside className="pointer-events-auto w-60 overflow-y-auto space-y-2.5 pr-0.5">
            {/* Employee Profile */}
            <div className="rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/10 p-3 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-xl border border-white/25 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-md"
                  style={{ backgroundColor: employee.avatarColor }}
                >
                  {employee.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate">
                    {employee.name}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {employee.department} • {employee.roleTitle}
                  </p>
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center justify-between text-[11px]">
                <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Clocked In
                </span>
                <button
                  type="button"
                  onClick={() => setEmployee(null)}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <LogOut className="w-3 h-3" />
                  Switch
                </button>
              </div>
            </div>

            {/* Online Roster */}
            <div className="rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/10 p-3 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  <Users className="w-3.5 h-3.5 text-amber-300" />
                  <span>Online Roster</span>
                </div>
                <span className="text-[10px] font-semibold text-slate-400">
                  {onlineRoster.length}
                </span>
              </div>
              <ul className="space-y-1.5">
                {onlineRoster.map((member) => (
                  <li
                    key={member.id}
                    onClick={() => {
                      if (member.modalTarget) setActiveModal(member.modalTarget);
                      else if (member.id === 'pam-ai') setActiveModal('pam');
                    }}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-xl transition ${
                      member.isYou
                        ? 'bg-amber-400/15 border border-amber-400/30'
                        : 'hover:bg-white/10 cursor-pointer'
                    }`}
                  >
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-bold relative shrink-0"
                      style={{ backgroundColor: member.color }}
                    >
                      {member.initials}
                      <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-slate-950" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-slate-100 truncate">
                          {member.name}
                        </span>
                        {member.isAI && (
                          <Sparkles className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate">
                        {member.isYou ? member.sublabel : member.role}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quick Room Navigation */}
            <div className="rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/10 p-3 shadow-xl">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300 mb-2">
                <Compass className="w-3.5 h-3.5 text-amber-300" />
                <span>Quick Room Nav</span>
              </div>
              <div className="space-y-1">
                {ROOM_ZONES.map((zone) => {
                  const isFocused = activeZone?.id === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleSelectRoom(zone.id)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium flex items-center justify-between transition cursor-pointer ${
                        isFocused
                          ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white border border-transparent'
                      }`}
                    >
                      <span className="truncate">{zone.name}</span>
                      <Eye className="w-3 h-3 opacity-70 shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* ================= RIGHT CONTEXTUAL ROOM & TASKS PANEL ================= */}
      <div className="hidden md:flex absolute right-3 top-20 z-10 pointer-events-none flex-col items-end gap-2 max-h-[calc(100vh-10rem)]">
        <button
          type="button"
          onClick={() => setRightPanelOpen((p) => !p)}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-900/90 border border-white/10 text-[11px] font-medium text-slate-200 backdrop-blur-md shadow-lg cursor-pointer"
        >
          {rightPanelOpen ? (
            <>
              <span>Hide Room</span>
              <PanelRightClose className="w-3.5 h-3.5 text-amber-300" />
            </>
          ) : (
            <>
              <span>Room Info</span>
              <PanelRightOpen className="w-3.5 h-3.5 text-amber-300" />
            </>
          )}
        </button>

        {rightPanelOpen && activeZone && (
          <aside className="pointer-events-auto w-64 overflow-y-auto space-y-2.5">
            {/* Active Room Details */}
            <div className="rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/10 p-3.5 shadow-xl space-y-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Active Zone
                </p>
                <h2 className="text-sm font-bold text-white mt-0.5">
                  {activeZone.name}
                </h2>
                <p className="text-[11px] text-slate-400">
                  {activeZone.subtitle}
                </p>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {activeZone.description}
              </p>
              <div className="space-y-1.5 pt-1">
                {activeZone.primaryAction && (
                  <button
                    type="button"
                    onClick={() => handleInteract(activeZone.primaryAction.type)}
                    className="w-full py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs transition cursor-pointer"
                  >
                    {activeZone.primaryAction.label}
                  </button>
                )}
                {activeZone.secondaryAction && (
                  <button
                    type="button"
                    onClick={() => handleInteract(activeZone.secondaryAction.type)}
                    className="w-full py-1.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-slate-100 font-medium text-xs border border-white/10 transition cursor-pointer"
                  >
                    {activeZone.secondaryAction.label}
                  </button>
                )}
              </div>
            </div>

            {/* Live Synced Tasks Snapshot */}
            <div className="rounded-2xl bg-slate-950/70 backdrop-blur-md border border-white/10 p-3.5 shadow-xl space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                  <Kanban className="w-3.5 h-3.5 text-amber-300" />
                  <span>Branch Tasks</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModal('meeting')}
                  className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 cursor-pointer"
                >
                  Open Board →
                </button>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-xl bg-white/5 border border-white/10 py-1.5">
                  <p className="text-xs font-bold text-white">{taskStats.todo}</p>
                  <p className="text-[10px] text-slate-400">To-Do</p>
                </div>
                <div className="rounded-xl bg-amber-400/10 border border-amber-400/20 py-1.5">
                  <p className="text-xs font-bold text-amber-200">
                    {taskStats.doing}
                  </p>
                  <p className="text-[10px] text-amber-300/80">Doing</p>
                </div>
                <div className="rounded-xl bg-emerald-400/10 border border-emerald-400/20 py-1.5">
                  <p className="text-xs font-bold text-emerald-200">
                    {taskStats.done}
                  </p>
                  <p className="text-[10px] text-emerald-300/80">Done</p>
                </div>
              </div>

              <div className="space-y-1.5">
                {boardTasks.slice(0, 3).map((task) => (
                  <div
                    key={task.id}
                    className="px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-200 flex items-center justify-between gap-2"
                  >
                    <span className="truncate">{task.title}</span>
                    <CheckCircle2
                      className={`w-3 h-3 shrink-0 ${
                        task.column === 'done'
                          ? 'text-emerald-400'
                          : 'text-slate-500'
                      }`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* ================= BOTTOM HUD BAR ================= */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-2 max-w-[95vw]">
        {navigationMode === 'employee' && nearestHotspot && (
          <button
            type="button"
            onClick={() => handleInteract(nearestHotspot.actionType)}
            className="pointer-events-auto px-4 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold shadow-xl flex items-center gap-2 transition cursor-pointer"
          >
            <span className="px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 font-mono text-[10px]">
              E
            </span>
            <span>{nearestHotspot.label}</span>
          </button>
        )}

        <div className="pointer-events-auto px-4 py-2 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/10 shadow-xl flex items-center gap-3 text-[11px] text-slate-300 whitespace-nowrap overflow-x-auto max-w-full">
          {navigationMode === 'free' ? (
            <span>
              <strong className="text-white">Drag</strong> Orbit •{' '}
              <strong className="text-white">Scroll</strong> Zoom •{' '}
              <strong className="text-white">Click</strong> Focus Room •{' '}
              <strong className="text-white">Double-Click</strong> Inspect
            </span>
          ) : (
            <span>
              <strong className="text-white">WASD / Click Floor</strong> Move •{' '}
              <strong className="text-white">[E]</strong> Interact
            </span>
          )}
          <span className="text-white/20">|</span>
          <span className="text-emerald-300 font-semibold">
            Morale {morale}%
          </span>
        </div>
      </div>

      {/* ================= FLOATING TOAST ================= */}
      {toast && (
        <div
          key={toast.id}
          className="fixed top-20 left-1/2 z-40 animate-toast pointer-events-none"
        >
          <div className="px-4 py-2.5 rounded-full bg-slate-950/90 backdrop-blur-md text-white shadow-2xl border border-amber-400/50 flex items-center gap-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap">
            {toast.variant === 'pretzel' ? (
              <Cookie className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <Coffee className="w-4 h-4 text-amber-300 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* ================= EXISTING MODALS (REUSED INTACT) ================= */}
      <PamWelcomeModal
        isOpen={activeModal === 'pam'}
        onClose={() => setActiveModal(null)}
        employee={employee}
      />

      <MeetingBoardModal
        isOpen={activeModal === 'meeting'}
        onClose={() => setActiveModal(null)}
        tasks={boardTasks}
        onAddTask={handleAddBoardTask}
        onMoveTask={handleMoveBoardTask}
        onDeleteTask={handleDeleteBoardTask}
        conferenceMessages={conferenceMessages}
        onPostConferenceMessage={handlePostConferenceMessage}
        onSummarizeConference={handleSummarizeConference}
      />

      <MichaelBotModal
        isOpen={activeModal === 'michaelbot'}
        onClose={() => setActiveModal(null)}
        messages={chatMessages}
        botMode={botMode}
        isLoading={chatLoading}
        error={chatError}
        onSendMessage={handleSendMichaelBotMessage}
        onResetChat={handleResetMichaelBotChat}
        onOpenMeetingBoard={() => setActiveModal('meeting')}
      />
    </div>
  );
}
