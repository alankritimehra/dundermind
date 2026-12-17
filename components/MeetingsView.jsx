import { useState } from 'react'

export default function MeetingsView({
  messages,
  onPostMessage,
  onSummarizeInAssistant,
}) {
  const [sender, setSender] = useState('Pam Beesly')
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!text.trim() || submitting) return
    setSubmitting(true)
    try {
      await onPostMessage({
        sender: sender.trim() || 'You',
        role: 'Branch Team',
        text: text.trim(),
      })
      setText('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="view-stack">
      <header>
        <div>
          <h1>Meetings — Conference Room</h1>
          <p>Live branch chat feed used by MichaelBot for meeting summaries.</p>
        </div>
        <button type="button" onClick={onSummarizeInAssistant}>
          Summarize with MichaelBot →
        </button>
      </header>

      <div className="panel-card conference-feed">
        {messages.map((msg) => (
          <div key={msg.id} className="conference-msg">
            <div className="conference-msg-top">
              <strong>{msg.sender}</strong>
              <span className="pill">{msg.role}</span>
              <span className="muted-label">
                {new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <p className="conference-msg-text">{msg.text}</p>
          </div>
        ))}
      </div>

      <form className="panel-card inline-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={sender}
          onChange={(e) => setSender(e.target.value)}
          placeholder="Your name"
          className="compact-input"
        />
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Post an update to the Conference Room..."
          required
        />
        <button type="submit" disabled={submitting || !text.trim()}>
          {submitting ? 'Posting...' : 'Post Message'}
        </button>
      </form>
    </div>
  )
}
