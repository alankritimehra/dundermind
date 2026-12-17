export default function DashboardView({ openTasksCount, meetingsCount, botMode, onNavigate }) {
  const formattedTasks = String(openTasksCount).padStart(2, '0')
  const formattedMeetings = String(meetingsCount).padStart(2, '0')

  return (
    <>
      <header>
        <div>
          <h1>Welcome to DUNDERMIND</h1>
          <p>Your intelligent virtual workplace.</p>
        </div>
        <button onClick={() => onNavigate('Virtual Office')}>
          Enter Virtual Office →
        </button>
      </header>

      <section className="cards">
        <article className="clickable-card" onClick={() => onNavigate('My Tasks')}>
          <h3>My Tasks</h3>
          <h2>{formattedTasks}</h2>
          <p>Tasks in progress</p>
        </article>

        <article className="clickable-card" onClick={() => onNavigate('Meetings')}>
          <h3>Meetings</h3>
          <h2>{formattedMeetings}</h2>
          <p>Conference Room messages</p>
        </article>

        <article className="clickable-card" onClick={() => onNavigate('AI Assistant')}>
          <h3>AI Assistant</h3>
          <h2>Online</h2>
          <p>MichaelBot ready ({botMode === 'gemini' ? 'Gemini' : 'Mock'})</p>
        </article>
      </section>

      <section className="welcome">
        <h2>Your office. Reimagined.</h2>
        <p>
          Collaborate with people and AI agents
          in one connected workspace.
        </p>
        <button onClick={() => onNavigate('AI Assistant')}>
          Explore Workspace
        </button>
      </section>
    </>
  )
}
