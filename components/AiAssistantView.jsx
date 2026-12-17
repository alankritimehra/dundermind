import { useEffect, useRef, useState } from 'react'

const QUICK_PROMPTS = [
  'Assign a task to prepare the Q4 paper deck for Jim',
  'Summarize what happened in the Conference Room chat',
  'How does intern onboarding and leave work here?',
]

function ActionCard({ action, onNavigate }) {
  if (action.tool === 'add_task' && action.result?.task) {
    const { task } = action.result
    return (
      <div className="action-card">
        <div className="action-card-header">
          <span className="action-badge action-badge-task">Task Created</span>
          <span className={`pill priority-${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>
        </div>
        <div className="action-card-title">{task.title}</div>
        <div className="action-card-meta">
          <span>Assignee: <strong>{task.assignee}</strong></span>
          <span>Status: <strong>{task.status}</strong></span>
        </div>
        <button
          type="button"
          className="inline-link-btn"
          onClick={() => onNavigate('My Tasks')}
        >
          View in My Tasks →
        </button>
      </div>
    )
  }

  if (action.tool === 'summarize_conference_chat' && action.result) {
    const { messageCount, participants = [], bullets = [], actionItems = [] } = action.result
    return (
      <div className="action-card">
        <div className="action-card-header">
          <span className="action-badge action-badge-summary">
            Conference Room Summary
          </span>
          <span className="muted-label">
            {messageCount} messages • {participants.length} participants
          </span>
        </div>
        {bullets.length > 0 && (
          <div className="summary-block">
            <div className="summary-heading">Key Highlights</div>
            <ul>
              {bullets.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}
        {actionItems.length > 0 && (
          <div className="summary-block">
            <div className="summary-heading">Action Items</div>
            <ul>
              {actionItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  if (action.tool === 'answer_onboarding' && action.result?.matchedDocs) {
    return (
      <div className="action-card">
        <div className="action-card-header">
          <span className="action-badge action-badge-docs">Onboarding Docs</span>
          <span className="muted-label">
            {action.result.matchedDocs.length} guide(s) referenced
          </span>
        </div>
        <div className="doc-chips">
          {action.result.matchedDocs.map((doc) => (
            <span key={doc.id} className="doc-chip">
              {doc.category}: {doc.title}
            </span>
          ))}
        </div>
      </div>
    )
  }

  return null
}

export default function AiAssistantView({
  messages,
  botMode,
  onSendMessage,
  onResetChat,
  onNavigate,
  isLoading,
  error,
}) {
  const [input, setInput] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  async function handleSubmit(e) {
    e.preventDefault()
    const trimmed = input.trim()
    if (!trimmed || isLoading) return
    setInput('')
    await onSendMessage(trimmed)
  }

  return (
    <div className="assistant-layout">
      <header className="assistant-header">
        <div>
          <h1>MichaelBot</h1>
          <p>AI Receptionist &amp; Agentic Assistant for DUNDERMIND.</p>
        </div>
        <div className="header-actions">
          <span className="status-pill">
            <span className="status-dot" />
            {botMode === 'gemini' ? 'Gemini Tool Calling' : 'Mock Agent Mode'}
          </span>
          <button
            type="button"
            className="secondary-btn"
            onClick={onResetChat}
            disabled={isLoading}
          >
            Reset Chat
          </button>
        </div>
      </header>

      <div className="quick-prompts" aria-label="Quick prompts">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="prompt-chip"
            disabled={isLoading}
            onClick={() => onSendMessage(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="chat-window">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`chat-row ${msg.role === 'user' ? 'chat-row-user' : 'chat-row-bot'}`}
          >
            <div className={`chat-bubble ${msg.role === 'user' ? 'bubble-user' : 'bubble-bot'}`}>
              <div className="chat-sender">
                {msg.role === 'user' ? 'You' : 'MichaelBot'}
              </div>
              <div className="chat-text">{msg.content}</div>

              {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                <div className="chat-actions">
                  {msg.actions.map((action, idx) => (
                    <ActionCard
                      key={`${msg.id}-action-${idx}`}
                      action={action}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="chat-row chat-row-bot">
            <div className="chat-bubble bubble-bot loading-bubble">
              <div className="chat-sender">MichaelBot</div>
              <div className="chat-text">Thinking and running workspace tools...</div>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {error && <div className="error-banner">{error}</div>}

      <form className="chat-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask MichaelBot to assign a task, summarize Conference Room chat, or explain onboarding..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !input.trim()}>
          {isLoading ? 'Sending...' : 'Send'}
        </button>
      </form>
    </div>
  )
}
