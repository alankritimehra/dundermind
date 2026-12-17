import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Kanban,
  Leaf,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  maxWidth = 'max-w-2xl',
  children,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col bg-[#FFFDF9] border border-[#D8C9B4] rounded-2xl shadow-2xl overflow-hidden animate-modal`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-[#FAF4EA] border-b border-[#E7DAC6] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800 shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-base font-bold text-stone-800 truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-stone-500 truncate">{subtitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-stone-200/60 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

const PAM_QUICK_PROMPTS = [
  {
    label: 'Office Tour',
    reply:
      'You are at Reception! Head north into The Bullpen to see Dwight, Stanley, and Angela. To the top-left is the Conference Room with our Meeting Board, top-right is the Break Room (it is Pretzel Day!), and bottom-left is Michael’s Office.',
  },
  {
    label: 'Today’s Priorities',
    reply:
      'Check the Conference Room Meeting Board to move Q4 tasks across To-Do, Doing, and Done. Also, Michael left a note on his desk if you want a quick morale boost.',
  },
  {
    label: 'Green Impact',
    reply:
      'Every virtual check-in, digital board update, and paperless workflow in DunderOS avoids printed memos and saves CO₂ across the Scranton branch!',
  },
];

export function PamWelcomeModal({ isOpen, onClose, employee }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'pam',
      text: `Welcome to Dunder Mifflin Scranton, ${employee.name}! I'm Pam-AI at the front desk. How can I help you get settled in today?`,
    },
  ]);
  const [draft, setDraft] = useState('');

  const handleQuickPrompt = (prompt) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: prompt.label },
      { id: `p-${Date.now() + 1}`, sender: 'pam', text: prompt.reply },
    ]);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const lower = text.toLowerCase();
    let reply =
      'Got it! I’ve logged that on the Scranton virtual desk. Feel free to walk around with WASD or click anywhere on the floor to explore.';
    if (lower.includes('pretzel') || lower.includes('coffee') || lower.includes('break')) {
      reply =
        'Good news — it’s Pretzel Day in the Break Room (top-right)! Walk over or click the stand for +10 Morale.';
    } else if (lower.includes('michael') || lower.includes('boss') || lower.includes('mug')) {
      reply =
        'Michael’s Office is in the bottom-left corner. Check his desk for his iconic "World’s Best Boss" mug!';
    } else if (lower.includes('meeting') || lower.includes('board') || lower.includes('task')) {
      reply =
        'Head to the Conference Room (top-left) and press [E] or click the table to open the live Meeting Board.';
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text },
      { id: `p-${Date.now() + 1}`, sender: 'pam', text: reply },
    ]);
    setDraft('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Welcome to Dunder Mifflin Scranton!"
      subtitle="Pam-AI • Virtual Reception & Branch Concierge"
      icon={Bot}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Highlight Banner */}
        <div className="rounded-xl bg-amber-50/90 border border-amber-200/80 px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-amber-900">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Signed in as <strong>{employee.name}</strong> ({employee.department})
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
            <Leaf className="w-3 h-3" />
            Paperless Desk
          </span>
        </div>

        {/* Conversation Feed */}
        <div className="h-56 overflow-y-auto space-y-2.5 pr-1 bg-[#FAF6EE] border border-[#E7DAC6] rounded-xl p-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#2B3A4A] text-white rounded-br-sm'
                    : 'bg-white border border-[#E2D5C1] text-stone-700 rounded-bl-sm shadow-xs'
                }`}
              >
                {msg.sender === 'pam' && (
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700 mb-0.5">
                    Pam-AI
                  </span>
                )}
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-1.5">
          {PAM_QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt.label}
              type="button"
              onClick={() => handleQuickPrompt(prompt)}
              className="text-xs px-2.5 py-1 rounded-full bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 transition cursor-pointer"
            >
              {prompt.label}
            </button>
          ))}
        </div>

        {/* Placeholder Chat Input */}
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask Pam-AI about rooms, tasks, or Pretzel Day..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#D7C8B3] text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-[#2B3A4A] hover:bg-[#1F2C39] text-white text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </form>
      </div>
    </Modal>
  );
}

const BOARD_COLUMNS = [
  { id: 'todo', title: 'To-Do', badge: 'bg-stone-200 text-stone-700' },
  { id: 'doing', title: 'Doing', badge: 'bg-amber-100 text-amber-800' },
  { id: 'done', title: 'Done', badge: 'bg-emerald-100 text-emerald-800' },
];

export function MeetingBoardModal({
  isOpen,
  onClose,
  tasks,
  onAddTask,
  onMoveTask,
  onDeleteTask,
  conferenceMessages = [],
  onPostConferenceMessage,
  onSummarizeConference,
}) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [activeTab, setActiveTab] = useState('board'); // 'board' | 'chat'
  const [chatDraft, setChatDraft] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;
    onAddTask(title);
    setNewTaskTitle('');
  };

  const handlePostChat = async (e) => {
    e.preventDefault();
    const text = chatDraft.trim();
    if (!text || !onPostConferenceMessage) return;
    await onPostConferenceMessage(text);
    setChatDraft('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Conference Room • Meeting Board"
      subtitle="Digital whiteboard & live Conference Room chat synced with MichaelBot"
      icon={Kanban}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* View Switcher */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex rounded-xl bg-[#FAF5EB] border border-[#E4D7C3] p-1 gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('board')}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'board'
                  ? 'bg-[#2B3A4A] text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              Meeting Board ({tasks.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-[#2B3A4A] text-white shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Conference Chat ({conferenceMessages.length})
            </button>
          </div>

          {onSummarizeConference && (
            <button
              type="button"
              onClick={onSummarizeConference}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-200 transition cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              Summarize with MichaelBot
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {activeTab === 'board' ? (
          <>
            {/* Add Task Row */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a paperless action item to To-Do..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#D7C8B3] text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#2B3A4A] hover:bg-[#1F2C39] text-white text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Item
              </button>
            </form>

            {/* 3 Columns: To-Do / Doing / Done */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {BOARD_COLUMNS.map((col) => {
                const colTasks = tasks.filter(
                  (t) => (t.column || (t.status === 'Done' ? 'done' : 'todo')) === col.id
                );
                const nextColumn =
                  col.id === 'todo'
                    ? 'doing'
                    : col.id === 'doing'
                      ? 'done'
                      : 'todo';
                const nextLabel =
                  col.id === 'todo'
                    ? 'Start'
                    : col.id === 'doing'
                      ? 'Complete'
                      : 'Reopen';

                return (
                  <div
                    key={col.id}
                    className="rounded-xl bg-[#FAF5EB] border border-[#E4D7C3] p-3 flex flex-col min-h-[220px]"
                  >
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-700">
                        {col.title}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${col.badge}`}
                      >
                        {colTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2 flex-1">
                      {colTasks.length === 0 ? (
                        <p className="text-xs text-stone-400 italic py-6 text-center">
                          No items in {col.title}
                        </p>
                      ) : (
                        colTasks.map((task) => (
                          <div
                            key={task.id}
                            className="bg-white border border-[#E2D4C0] rounded-lg p-2.5 shadow-2xs space-y-2"
                          >
                            <p className="text-xs font-medium text-stone-800 leading-snug">
                              {task.title}
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-100">
                              <span className="text-[10px] font-medium text-stone-400">
                                {task.owner || task.assignee}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onMoveTask(task.id, nextColumn)}
                                  className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 transition cursor-pointer"
                                >
                                  {nextLabel}
                                  <ArrowRight className="w-2.5 h-2.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteTask(task.id)}
                                  aria-label="Delete task"
                                  className="p-1 rounded text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <div className="h-64 overflow-y-auto space-y-2.5 bg-[#FAF6EE] border border-[#E7DAC6] rounded-xl p-3">
              {conferenceMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="bg-white border border-[#E2D5C1] rounded-xl p-2.5 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-800">
                        {msg.sender}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
                        {msg.role}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-400">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-stone-700 leading-relaxed">
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handlePostChat} className="flex items-center gap-2">
              <input
                type="text"
                value={chatDraft}
                onChange={(e) => setChatDraft(e.target.value)}
                placeholder="Post an update to the Conference Room..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#D7C8B3] text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              />
              <button
                type="submit"
                disabled={!chatDraft.trim()}
                className="px-3.5 py-2 rounded-xl bg-[#2B3A4A] hover:bg-[#1F2C39] text-white text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                Post
              </button>
            </form>
          </div>
        )}
      </div>
    </Modal>
  );
}
