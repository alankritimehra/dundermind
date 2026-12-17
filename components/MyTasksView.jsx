import { useState } from 'react'

export default function MyTasksView({ tasks, onCreateTask, onToggleTaskStatus }) {
  const [title, setTitle] = useState('')
  const [assignee, setAssignee] = useState('Jim Halpert')
  const [priority, setPriority] = useState('Medium')
  const [filter, setFilter] = useState('All')
  const [submitting, setSubmitting] = useState(false)

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'All') return true
    return task.status === filter
  })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || submitting) return
    setSubmitting(true)
    try {
      await onCreateTask({ title: title.trim(), assignee: assignee.trim(), priority })
      setTitle('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="view-stack">
      <header>
        <div>
          <h1>My Tasks</h1>
          <p>Shared branch tasks synced automatically with MichaelBot.</p>
        </div>
        <div className="filter-group">
          {['All', 'In Progress', 'Done'].map((tab) => (
            <button
              key={tab}
              type="button"
              className={filter === tab ? 'filter-btn active-filter' : 'filter-btn'}
              onClick={() => setFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <form className="panel-card inline-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task title..."
          required
        />
        <input
          type="text"
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          placeholder="Assignee"
          className="compact-input"
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <button type="submit" disabled={submitting || !title.trim()}>
          {submitting ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      <div className="task-list">
        {filteredTasks.map((task) => (
          <article key={task.id} className="panel-card task-row">
            <div className="task-main">
              <div className="task-title-line">
                <span className={task.status === 'Done' ? 'task-title done-title' : 'task-title'}>
                  {task.title}
                </span>
                <span className={`pill priority-${task.priority.toLowerCase()}`}>
                  {task.priority}
                </span>
              </div>
              <div className="task-meta">
                <span>Assignee: <strong>{task.assignee}</strong></span>
                <span>•</span>
                <span>Created {new Date(task.createdAt).toLocaleString()}</span>
              </div>
            </div>
            <button
              type="button"
              className={task.status === 'Done' ? 'secondary-btn' : 'status-toggle-btn'}
              onClick={() =>
                onToggleTaskStatus(task.id, task.status === 'Done' ? 'In Progress' : 'Done')
              }
            >
              {task.status === 'Done' ? 'Completed ✓' : 'Mark Done'}
            </button>
          </article>
        ))}

        {filteredTasks.length === 0 && (
          <div className="panel-card empty-state">No tasks in this view.</div>
        )}
      </div>
    </div>
  )
}
