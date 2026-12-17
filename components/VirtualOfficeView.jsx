const DESKS = [
  {
    name: 'MichaelBot Reception',
    occupant: 'MichaelBot AI',
    status: 'Online',
    note: 'Handling task routing, meeting recaps & onboarding FAQs',
    targetTab: 'AI Assistant',
    actionLabel: 'Chat with MichaelBot',
  },
  {
    name: 'Conference Room',
    occupant: 'Live Branch Thread',
    status: 'Active',
    note: 'Q4 paper deck discussion & Pretzel Day updates',
    targetTab: 'Meetings',
    actionLabel: 'Open Conference Room',
  },
  {
    name: 'Sales Desk',
    occupant: 'Jim Halpert',
    status: 'Online',
    note: 'Preparing Lackawanna County quote',
    targetTab: 'My Tasks',
    actionLabel: 'View Assigned Tasks',
  },
  {
    name: 'Assistant Manager Desk',
    occupant: 'Dwight Schrute',
    status: 'In Bay 2',
    note: 'Auditing 24lb glossy ream stock',
    targetTab: 'My Tasks',
    actionLabel: 'View Assigned Tasks',
  },
]

export default function VirtualOfficeView({ onNavigate }) {
  return (
    <div className="view-stack">
      <header>
        <div>
          <h1>Virtual Office</h1>
          <p>Scranton Virtual Branch — live floor &amp; active desks.</p>
        </div>
        <button onClick={() => onNavigate('AI Assistant')}>
          Ask MichaelBot →
        </button>
      </header>

      <section className="office-grid">
        {DESKS.map((desk) => (
          <article key={desk.name} className="panel-card office-desk">
            <div className="card-top-row">
              <span className="pill pill-accent">{desk.status}</span>
              <span className="muted-label">{desk.name}</span>
            </div>
            <h3>{desk.occupant}</h3>
            <p className="desk-note">{desk.note}</p>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => onNavigate(desk.targetTab)}
            >
              {desk.actionLabel}
            </button>
          </article>
        ))}
      </section>
    </div>
  )
}
