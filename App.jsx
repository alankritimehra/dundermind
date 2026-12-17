import { useEffect, useState } from 'react'
import './App.css'
import AiAssistantView from './components/AiAssistantView.jsx'
import DashboardView from './components/DashboardView.jsx'
import MeetingsView from './components/MeetingsView.jsx'
import MyTasksView from './components/MyTasksView.jsx'
import VirtualOfficeView from './components/VirtualOfficeView.jsx'

const NAV_ITEMS = ['Dashboard', 'Virtual Office', 'AI Assistant', 'My Tasks', 'Meetings']

export default function App() {
  const [activeTab, setActiveTab] = useState('Dashboard')
  const [tasks, setTasks] = useState([])
  const [conferenceMessages, setConferenceMessages] = useState([])
  const [chatMessages, setChatMessages] = useState([])
  const [botMode, setBotMode] = useState('mock')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState('')

  async function refreshTasks() {
    const res = await fetch('/api/tasks')
    if (res.ok) {
      const data = await res.json()
      setTasks(data.tasks || [])
    }
  }

  async function loadInitialData() {
    try {
      const [tasksRes, meetingsRes, chatRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/meetings/messages'),
        fetch('/api/chat'),
      ])

      if (tasksRes.ok) {
        const data = await tasksRes.json()
        setTasks(data.tasks || [])
      }
      if (meetingsRes.ok) {
        const data = await meetingsRes.json()
        setConferenceMessages(data.messages || [])
      }
      if (chatRes.ok) {
        const data = await chatRes.json()
        setChatMessages(data.messages || [])
        if (data.mode) setBotMode(data.mode)
      }
    } catch (err) {
      console.error('Failed to load workspace data:', err)
    }
  }

  useEffect(() => {
    loadInitialData()
  }, [])

  async function handleSendChatMessage(text) {
    setChatError('')
    const tempUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      actions: [],
    }
    setChatMessages((prev) => [...prev, tempUserMsg])
    setChatLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response from MichaelBot.')
      }

      if (data.mode) setBotMode(data.mode)

      setChatMessages((prev) => [
        ...prev.filter((m) => m.id !== tempUserMsg.id),
        data.userMessage,
        data.assistantMessage,
      ])

      if (Array.isArray(data.tasks)) {
        setTasks(data.tasks)
      } else {
        await refreshTasks()
      }
    } catch (err) {
      setChatMessages((prev) => prev.filter((m) => m.id !== tempUserMsg.id))
      setChatError(err.message || 'Could not reach MichaelBot backend.')
    } finally {
      setChatLoading(false)
    }
  }

  async function handleResetChat() {
    setChatError('')
    const res = await fetch('/api/chat', { method: 'DELETE' })
    if (res.ok) {
      const data = await res.json()
      setChatMessages(data.messages || [])
    }
  }

  async function handleCreateTask(payload) {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const data = await res.json()
      setTasks(data.tasks || [])
    }
  }

  async function handleToggleTaskStatus(taskId, status) {
    const res = await fetch(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      const data = await res.json()
      setTasks(data.tasks || [])
    }
  }

  async function handlePostConferenceMessage(payload) {
    const res = await fetch('/api/meetings/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const data = await res.json()
      setConferenceMessages(data.messages || [])
    }
  }

  async function handleSummarizeFromMeetings() {
    setActiveTab('AI Assistant')
    await handleSendChatMessage('Summarize what happened in the Conference Room chat')
  }

  const openTasksCount = tasks.filter((t) => t.status !== 'Done').length

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>DUNDERMIND</h2>
        <p>AI WORKSPACE</p>

        <nav>
          {NAV_ITEMS.map((item) => (
            <div
              key={item}
              className={activeTab === item ? 'active nav-item' : 'nav-item'}
              onClick={() => setActiveTab(item)}
            >
              <span>{item}</span>
              {item === 'My Tasks' && (
                <span className="nav-badge">{openTasksCount}</span>
              )}
            </div>
          ))}
        </nav>
      </aside>

      <main className="main">
        {activeTab === 'Dashboard' && (
          <DashboardView
            openTasksCount={openTasksCount}
            meetingsCount={conferenceMessages.length}
            botMode={botMode}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'Virtual Office' && (
          <VirtualOfficeView onNavigate={setActiveTab} />
        )}

        {activeTab === 'AI Assistant' && (
          <AiAssistantView
            messages={chatMessages}
            botMode={botMode}
            onSendMessage={handleSendChatMessage}
            onResetChat={handleResetChat}
            onNavigate={setActiveTab}
            isLoading={chatLoading}
            error={chatError}
          />
        )}

        {activeTab === 'My Tasks' && (
          <MyTasksView
            tasks={tasks}
            onCreateTask={handleCreateTask}
            onToggleTaskStatus={handleToggleTaskStatus}
          />
        )}

        {activeTab === 'Meetings' && (
          <MeetingsView
            messages={conferenceMessages}
            onPostMessage={handlePostConferenceMessage}
            onSummarizeInAssistant={handleSummarizeFromMeetings}
          />
        )}
      </main>
    </div>
  )
}
