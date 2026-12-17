import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { runMichaelBot } from './michaelBot.js'
import { createId, saveState, store } from './store.js'
import { add_task } from './tools.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: process.env.GEMINI_API_KEY?.trim() ? 'gemini' : 'mock',
    tasksCount: store.tasks.length,
    conferenceMessagesCount: store.conferenceMessages.length,
  })
})

app.get('/api/chat', (_req, res) => {
  res.json({
    messages: store.chatHistory,
    mode: process.env.GEMINI_API_KEY?.trim() ? 'gemini' : 'mock',
  })
})

app.delete('/api/chat', (_req, res) => {
  store.chatHistory = store.chatHistory.slice(0, 1)
  saveState()
  res.json({ messages: store.chatHistory })
})

app.post('/api/chat', async (req, res) => {
  const message = String(req.body?.message || '').trim()
  if (!message) {
    return res.status(400).json({ error: 'Message is required.' })
  }

  const userMessage = {
    id: createId('chat'),
    role: 'user',
    content: message,
    actions: [],
    createdAt: new Date().toISOString(),
  }

  try {
    const result = await runMichaelBot(message, store.chatHistory)

    const assistantMessage = {
      id: createId('chat'),
      role: 'assistant',
      content: result.reply,
      actions: result.actions || [],
      mode: result.mode,
      createdAt: new Date().toISOString(),
    }

    store.chatHistory.push(userMessage, assistantMessage)
    saveState()

    res.json({
      reply: result.reply,
      mode: result.mode,
      actions: result.actions || [],
      tasks: store.tasks,
      userMessage,
      assistantMessage,
    })
  } catch (err) {
    console.error('Error in POST /api/chat:', err)
    res.status(500).json({
      error: err.message || 'MichaelBot ran into an unexpected error.',
    })
  }
})

app.get('/api/tasks', (_req, res) => {
  res.json({ tasks: store.tasks })
})

app.post('/api/tasks', (req, res) => {
  try {
    const { title, assignee, owner, priority, column } = req.body || {}
    const { task } = add_task({
      title,
      assignee: assignee || owner || 'Unassigned',
      priority,
      column,
    })
    res.status(201).json({ task, tasks: store.tasks })
  } catch (err) {
    res.status(400).json({ error: err.message })
  }
})

app.patch('/api/tasks/:id', (req, res) => {
  const task = store.tasks.find((t) => t.id === req.params.id)
  if (!task) {
    return res.status(404).json({ error: 'Task not found.' })
  }

  if (req.body?.column && ['todo', 'doing', 'done'].includes(req.body.column)) {
    task.column = req.body.column
    task.status = req.body.column === 'done' ? 'Done' : 'In Progress'
  }
  if (req.body?.status) {
    task.status = String(req.body.status)
    if (task.status === 'Done') task.column = 'done'
    else if (task.column === 'done') task.column = 'todo'
  }
  if (req.body?.priority) {
    task.priority = String(req.body.priority)
  }
  saveState()

  res.json({ task, tasks: store.tasks })
})

app.delete('/api/tasks/:id', (req, res) => {
  const index = store.tasks.findIndex((t) => t.id === req.params.id)
  if (index === -1) {
    return res.status(404).json({ error: 'Task not found.' })
  }
  store.tasks.splice(index, 1)
  saveState()
  res.json({ tasks: store.tasks })
})

app.get('/api/meetings/messages', (_req, res) => {
  res.json({ messages: store.conferenceMessages })
})

app.post('/api/meetings/messages', (req, res) => {
  const text = String(req.body?.text || '').trim()
  if (!text) {
    return res.status(400).json({ error: 'Message text is required.' })
  }

  const newMessage = {
    id: createId('msg'),
    sender: String(req.body?.sender || 'You').trim() || 'You',
    role: String(req.body?.role || 'Team Member').trim() || 'Team Member',
    text,
    timestamp: new Date().toISOString(),
  }

  store.conferenceMessages.push(newMessage)
  saveState()

  res.status(201).json({
    message: newMessage,
    messages: store.conferenceMessages,
  })
})

app.listen(PORT, () => {
  const mode = process.env.GEMINI_API_KEY?.trim() ? 'Gemini API' : 'Mock Fallback'
  console.log(`DUNDERMIND API listening on http://localhost:${PORT} (${mode})`)
})
