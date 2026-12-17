
import './App.css'

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <h2>DUNDERMIND</h2>
        <p>AI WORKSPACE</p>

        <nav>
          <div className="active">Dashboard</div>
          <div>Virtual Office</div>
          <div>AI Assistant</div>
          <div>My Tasks</div>
          <div>Meetings</div>
        </nav>
      </aside>

      <main className="main">
        <header>
          <div>
            <h1>Welcome to DUNDERMIND</h1>
            <p>Your intelligent virtual workplace.</p>
          </div>
          <button>Enter Virtual Office →</button>
        </header>

        <section className="cards">
          <article>
            <h3>My Tasks</h3>
            <h2>04</h2>
            <p>Tasks in progress</p>
          </article>

          <article>
            <h3>Meetings</h3>
            <h2>02</h2>
            <p>Upcoming meetings</p>
          </article>

          <article>
            <h3>AI Assistant</h3>
            <h2>Online</h2>
            <p>Ready to help</p>
          </article>
        </section>

        <section className="welcome">
          <h2>Your office. Reimagined.</h2>
          <p>
            Collaborate with people and AI agents
            in one connected workspace.
          </p>
          <button>Explore Workspace</button>
        </section>
      </main>
    </div>
  )
}

export default App
