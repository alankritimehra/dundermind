import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Building2,
  Coffee,
  Cookie,
  Leaf,
  LogOut,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import BadgeLogin from './components/BadgeLogin';
import MichaelBotModal from './components/MichaelBotModal';
import OfficeMap from './components/OfficeMap';
import { MeetingBoardModal, PamWelcomeModal } from './components/Modal';
import {
  INITIAL_BOARD_TASKS,
  ROSTER_NPCS,
  SPAWN_POSITION,
  detectRoomName,
} from './data/officeData';

export default function App() {
  const [employee, setEmployee] = useState(null);
  const [currentRoom, setCurrentRoom] = useState(() =>
    detectRoomName(SPAWN_POSITION.x, SPAWN_POSITION.y)
  );

  // Green Impact counter ticks up slightly on interactions
  const [greenImpact, setGreenImpact] = useState({
    sheetsSaved: 42,
    co2Avoided: 1.8,
  });
  const [impactPulse, setImpactPulse] = useState(false);

  // Interactive UI state
  const [activeModal, setActiveModal] = useState(null); // 'pam' | 'meeting' | 'michaelbot' | null
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Shared backend-synced state: Meeting Board tasks, Conference Chat, MichaelBot
  const [boardTasks, setBoardTasks] = useState(INITIAL_BOARD_TASKS);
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
    setEmployee(profile);
    setCurrentRoom(detectRoomName(SPAWN_POSITION.x, SPAWN_POSITION.y));
  };

  const handleInteract = useCallback(
    (actionType) => {
      if (actionType === 'pam') {
        bumpGreenImpact(1, 0.1);
        setActiveModal('pam');
      } else if (actionType === 'meeting') {
        bumpGreenImpact(1, 0.1);
        setActiveModal('meeting');
      } else if (actionType === 'pretzel') {
        bumpGreenImpact(1, 0.1);
        showToast("It's Pretzel Day! +10 Morale", 'pretzel');
      } else if (actionType === 'michael') {
        bumpGreenImpact(1, 0.1);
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
    await handleSendMichaelBotMessage('Summarize what happened in the Conference Room chat');
  };

  // Roster order: MichaelBot, Pam-AI, You, Dwight, Stanley, Angela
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
    const others = ROSTER_NPCS.filter((n) => n.id !== 'pam-ai');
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
    return [michaelBot, pam, you, ...others].filter(Boolean);
  }, [employee, currentRoom]);

  if (!employee) {
    return <BadgeLogin onClockIn={handleClockIn} />;
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#F5EFE6] text-stone-800 flex flex-col">
      {/* ================= TOP BAR ================= */}
      <header className="h-16 px-4 lg:px-6 bg-[#FFFDF9] border-b border-[#DFD2BE] flex items-center justify-between gap-4 shrink-0 z-20">
        {/* Left: App Title & Subtitle */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#2B3A4A] flex items-center justify-center shadow-xs shrink-0">
            <Building2 className="w-5 h-5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-stone-800 tracking-tight truncate">
              DunderOS: The Virtual Branch
            </h1>
            <p className="text-[10px] font-mono font-semibold tracking-wider text-stone-500 uppercase truncate">
              PATH 03 • CHECKPOINT 1
            </p>
          </div>
        </div>

        {/* Center: Live Room Badge */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF3E8] border border-[#DFCEB5] shadow-2xs">
          <MapPin className="w-3.5 h-3.5 text-amber-700" />
          <span className="text-xs font-medium text-stone-500">
            Current Room:
          </span>
          <span className="text-xs font-bold text-stone-800">
            {currentRoom}
          </span>
        </div>

        {/* Right: MichaelBot AI + Green Impact Pill */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveModal('michaelbot')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#2B3A4A] hover:bg-[#1F2C39] text-white text-xs font-semibold shadow-2xs transition cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5 text-amber-300" />
            <span>MichaelBot AI</span>
          </button>

          <div
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold transition-transform duration-300 shrink-0 ${
              impactPulse ? 'scale-105 bg-emerald-100 border-emerald-300' : ''
            }`}
          >
            <Leaf className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="whitespace-nowrap">
              <span className="hidden sm:inline font-bold tracking-wide">
                GREEN IMPACT:{' '}
              </span>
              {greenImpact.sheetsSaved} Sheets Saved
              <span className="mx-1.5 text-emerald-400">|</span>
              {greenImpact.co2Avoided.toFixed(1)} kg CO₂ Avoided
            </span>
          </div>
        </div>
      </header>

      {/* ================= MAIN WORKSPACE ================= */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row relative">
        {/* Left Sidebar */}
        <aside className="w-full lg:w-64 bg-[#FAF6EE] border-b lg:border-b-0 lg:border-r border-[#DFD2BE] p-3.5 lg:p-4 flex lg:flex-col gap-3.5 shrink-0 overflow-x-auto lg:overflow-y-auto z-10">
          {/* Employee Card */}
          <div className="bg-[#FFFDF9] border border-[#E2D4C0] rounded-xl p-3.5 shadow-2xs min-w-[230px] lg:min-w-0">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-xl border-2 border-white shadow-sm flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ backgroundColor: employee.avatarColor }}
              >
                {employee.initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-stone-800 truncate">
                  {employee.name}
                </p>
                <p className="text-xs text-stone-500 truncate">
                  {employee.department} • {employee.roleTitle}
                </p>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Clocked In
              </span>
              <button
                type="button"
                onClick={() => setEmployee(null)}
                className="inline-flex items-center gap-1 text-stone-400 hover:text-stone-700 transition cursor-pointer"
                title="Switch Employee Badge"
              >
                <LogOut className="w-3 h-3" />
                Switch
              </button>
            </div>
          </div>

          {/* Mobile Room Badge */}
          <div className="flex md:hidden items-center gap-2 px-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E2D4C0] shrink-0">
            <MapPin className="w-3.5 h-3.5 text-amber-700" />
            <span className="text-xs font-semibold text-stone-700 whitespace-nowrap">
              {currentRoom}
            </span>
          </div>

          {/* Online Roster */}
          <div className="bg-[#FFFDF9] border border-[#E2D4C0] rounded-xl p-3.5 shadow-2xs flex-1 min-w-[260px] lg:min-w-0">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-600">
                <Users className="w-3.5 h-3.5 text-amber-700" />
                <span>Online Roster</span>
              </div>
              <span className="text-[11px] font-semibold text-stone-400">
                {onlineRoster.length}
              </span>
            </div>

            <ul className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">
              {onlineRoster.map((member) => (
                <li
                  key={member.id}
                  onClick={() => {
                    if (member.modalTarget) setActiveModal(member.modalTarget);
                    else if (member.id === 'pam-ai') setActiveModal('pam');
                  }}
                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg shrink-0 ${
                    member.isYou
                      ? 'bg-amber-50/90 border border-amber-200/80'
                      : member.isAI
                        ? 'hover:bg-amber-50/70 cursor-pointer'
                        : 'hover:bg-stone-50'
                  }`}
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-bold relative shrink-0"
                    style={{ backgroundColor: member.color }}
                  >
                    {member.initials}
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500 border border-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-semibold text-stone-800 truncate">
                        {member.name}
                      </span>
                      {member.isAI && (
                        <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[10px] text-stone-500 truncate">
                      {member.isYou ? member.sublabel : member.role}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main 2D Floor Plan Stage */}
        <main className="flex-1 min-w-0 min-h-0 p-3 sm:p-5 relative flex items-center justify-center">
          <OfficeMap
            employee={employee}
            isModalOpen={activeModal !== null}
            onRoomChange={setCurrentRoom}
            onInteract={handleInteract}
          />

          {/* Floating Toast Notification */}
          {toast && (
            <div
              key={toast.id}
              className="fixed top-20 left-1/2 z-40 animate-toast pointer-events-none"
            >
              <div className="px-4 py-2.5 rounded-full bg-[#2B3A4A] text-white shadow-xl border border-amber-400/40 flex items-center gap-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap">
                {toast.variant === 'pretzel' ? (
                  <Cookie className="w-4 h-4 text-amber-300 shrink-0" />
                ) : (
                  <Coffee className="w-4 h-4 text-amber-300 shrink-0" />
                )}
                <span>{toast.message}</span>
              </div>
            </div>
          )}

          {/* Bottom Floating Hint Pill */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
            <div className="px-4 py-1.5 rounded-full bg-[#FFFDF9]/95 backdrop-blur-xs border border-[#D8C9B4] shadow-md text-[11px] sm:text-xs font-medium text-stone-600 whitespace-nowrap">
              <span className="font-semibold text-stone-800">WASD</span> / Click
              to move <span className="mx-1.5 text-stone-300">•</span>{' '}
              <span className="font-semibold text-stone-800">[E]</span> Interact
            </div>
          </div>
        </main>
      </div>

      {/* ================= MODALS ================= */}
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
