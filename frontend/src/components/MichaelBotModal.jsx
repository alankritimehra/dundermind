import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import Modal from './Modal';

const QUICK_PROMPTS = [
  'Assign a task to prepare the Q4 paper deck for Jim',
  'Summarize what happened in the Conference Room chat',
  'How does intern onboarding and leave work here?',
];

function ActionCard({ action, onOpenMeetingBoard }) {
  if (action.tool === 'add_task' && action.result?.task) {
    const { task } = action.result;
    const priorityStyles =
      task.priority === 'High'
        ? 'bg-rose-100 text-rose-800 border-rose-200'
        : task.priority === 'Low'
          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
          : 'bg-amber-100 text-amber-800 border-amber-200';

    return (
      <div className="mt-2.5 rounded-xl bg-[#FAF5EB] border border-[#E2D4C0] p-3 space-y-2 text-stone-700">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" />
            Task Created
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${priorityStyles}`}
          >
            {task.priority}
          </span>
        </div>
        <p className="text-xs font-bold text-stone-800">{task.title}</p>
        <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] text-stone-500">
          <span>
            Assignee: <strong className="text-stone-700">{task.assignee}</strong>
          </span>
          <span>
            Status: <strong className="text-stone-700">{task.status}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenMeetingBoard}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 hover:text-amber-950 transition cursor-pointer"
        >
          Open Meeting Board
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    );
  }

  if (action.tool === 'summarize_conference_chat' && action.result) {
    const {
      messageCount = 0,
      participants = [],
      bullets = [],
      actionItems = [],
    } = action.result;

    return (
      <div className="mt-2.5 rounded-xl bg-[#FAF5EB] border border-[#E2D4C0] p-3 space-y-2.5 text-stone-700">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200">
            <ClipboardList className="w-3 h-3" />
            Conference Room Summary
          </span>
          <span className="text-[10px] text-stone-500">
            {messageCount} messages • {participants.length} participants
          </span>
        </div>

        {bullets.length > 0 && (
          <div>
            <p className="text-[11px] font-bold text-stone-700 mb-1">
              Key Highlights
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-stone-600">
              {bullets.map((b, idx) => (
                <li key={idx}>{b}</li>
              ))}
            </ul>
          </div>
        )}

        {actionItems.length > 0 && (
          <div>
            <p className="text-[11px] font-bold text-stone-700 mb-1">
              Action Items
            </p>
            <ul className="list-disc pl-4 space-y-1 text-[11px] text-stone-600">
              {actionItems.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (action.tool === 'answer_onboarding' && action.result?.matchedDocs) {
    return (
      <div className="mt-2.5 rounded-xl bg-[#FAF5EB] border border-[#E2D4C0] p-3 space-y-2 text-stone-700">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-sky-100 text-sky-900 border border-sky-200">
            <BookOpen className="w-3 h-3" />
            Onboarding Docs
          </span>
          <span className="text-[10px] text-stone-500">
            {action.result.matchedDocs.length} guide(s) referenced
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {action.result.matchedDocs.map((doc) => (
            <span
              key={doc.id}
              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white border border-[#DFD2BE] text-stone-700"
            >
              {doc.category}: {doc.title}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return null;
}

export default function MichaelBotModal({
  isOpen,
  onClose,
  messages,
  botMode,
  isLoading,
  error,
  onSendMessage,
  onResetChat,
  onOpenMeetingBoard,
}) {
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, isLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || isLoading) return;
    setDraft('');
    await onSendMessage(text);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="MichaelBot • AI Receptionist & Agentic Assistant"
      subtitle="Assigns tasks to the Meeting Board, summarizes Conference Chat & answers onboarding FAQs"
      icon={Bot}
      maxWidth="max-w-3xl"
    >
      <div className="space-y-3">
        {/* Status & Reset Bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-stone-600 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            <span className="font-medium">
              {botMode === 'gemini' ? 'Gemini Tool Calling' : 'Mock Agent Mode'}
            </span>
          </div>

          <button
            type="button"
            onClick={onResetChat}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-200 transition cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Chat
          </button>
        </div>

        {/* Conversation Feed */}
        <div className="h-72 overflow-y-auto space-y-3 bg-[#FAF6EE] border border-[#E7DAC6] rounded-xl p-3.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-[#2B3A4A] text-white rounded-br-sm'
                    : 'bg-white border border-[#E2D5C1] text-stone-700 rounded-bl-sm shadow-xs'
                }`}
              >
                <span
                  className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${
                    msg.role === 'user' ? 'text-amber-200' : 'text-amber-700'
                  }`}
                >
                  {msg.role === 'user' ? 'You' : 'MichaelBot'}
                </span>
                <div className="whitespace-pre-wrap">{msg.content}</div>

                {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                  <div className="space-y-2">
                    {msg.actions.map((action, idx) => (
                      <ActionCard
                        key={`${msg.id}-action-${idx}`}
                        action={action}
                        onOpenMeetingBoard={onOpenMeetingBoard}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs bg-white border border-dashed border-[#D8C9B4] text-stone-500">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-amber-700 mb-0.5">
                  MichaelBot
                </span>
                Thinking and running workspace tools...
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Quick Prompts */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isLoading}
              onClick={() => onSendMessage(prompt)}
              className="text-xs px-2.5 py-1 rounded-full bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 transition cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {error && (
          <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        {/* Chat Input */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            disabled={isLoading}
            placeholder="Ask MichaelBot to assign a task, summarize Conference Chat, or explain onboarding..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#D7C8B3] text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <button
            type="submit"
            disabled={isLoading || !draft.trim()}
            className="px-3.5 py-2 rounded-xl bg-[#2B3A4A] hover:bg-[#1F2C39] text-white text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </form>
      </div>
    </Modal>
  );
}
