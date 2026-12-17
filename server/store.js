import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')
const STATE_FILE = path.join(DATA_DIR, 'state.json')
const ONBOARDING_FILE = path.join(DATA_DIR, 'onboardingDocs.json')

const onboardingDocs = JSON.parse(fs.readFileSync(ONBOARDING_FILE, 'utf-8'))

const DEFAULT_TASKS = [
  {
    id: 'task-1',
    title: 'Finalize Q4 Paperless Proposal',
    assignee: 'Pam-AI',
    owner: 'Pam-AI',
    priority: 'High',
    status: 'In Progress',
    column: 'todo',
    createdAt: '2026-12-17T08:30:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Sync Scranton Sales Pipeline',
    assignee: 'Dwight',
    owner: 'Dwight',
    priority: 'Medium',
    status: 'In Progress',
    column: 'doing',
    createdAt: '2026-12-17T09:00:00.000Z',
  },
  {
    id: 'task-3',
    title: 'Audit Pretzel Day Sustainability Credits',
    assignee: 'Angela',
    owner: 'Angela',
    priority: 'Medium',
    status: 'In Progress',
    column: 'doing',
    createdAt: '2026-12-17T09:15:00.000Z',
  },
  {
    id: 'task-4',
    title: 'Deploy Virtual Branch Check-in',
    assignee: 'You',
    owner: 'You',
    priority: 'Low',
    status: 'Done',
    column: 'done',
    createdAt: '2026-12-17T09:45:00.000Z',
  },
]

const DEFAULT_CONFERENCE_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'Michael Scott',
    role: 'Regional Manager',
    text: 'Good morning everyone! Welcome to the DUNDERMIND Conference Room. Huge Q4 push today—let us make paperless productivity exciting again.',
    timestamp: '2026-12-17T09:02:00.000Z',
  },
  {
    id: 'msg-2',
    sender: 'Jim Halpert',
    role: 'Sales',
    text: 'Morning. Two updates: Lackawanna County wants our updated pricing sheet by Thursday at 3 PM, and we need a fresh Q4 paper deck for their procurement team.',
    timestamp: '2026-12-17T09:04:00.000Z',
  },
  {
    id: 'msg-3',
    sender: 'Dwight Schrute',
    role: 'Assistant to the Regional Manager',
    text: 'I have already secured 400 extra reams of 24lb glossy stock in Bay 2. Also, someone needs to confirm whether the new winter intern has completed Paper & Safety orientation.',
    timestamp: '2026-12-17T09:06:00.000Z',
  },
  {
    id: 'msg-4',
    sender: 'Pam-AI',
    role: 'Office Administrator',
    text: 'Action item from my side: I will send the intern onboarding packet before lunch, and Angela is reviewing Pretzel Day sustainability credits by Friday 4 PM.',
    timestamp: '2026-12-17T09:08:00.000Z',
  },
  {
    id: 'msg-5',
    sender: 'Michael Scott',
    role: 'Regional Manager',
    text: 'Love the synergy. Also reminder: Pretzel Day is live in the Break Room—no cutting in line, Stanley is watching.',
    timestamp: '2026-12-17T09:10:00.000Z',
  },
]

const DEFAULT_CHAT_HISTORY = [
  {
    id: 'chat-welcome',
    role: 'assistant',
    content:
      "Hi! I'm MichaelBot, your DUNDERMIND AI Receptionist & Agentic Assistant. I can assign tasks straight to the Conference Room Meeting Board, summarize what's happening in the Conference Room chat, or answer branch onboarding and leave questions. How can I help?",
    actions: [],
    createdAt: '2026-12-17T09:00:00.000Z',
  },
]

function loadInitialState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const saved = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'))
      return {
        tasks: Array.isArray(saved.tasks) ? saved.tasks : structuredClone(DEFAULT_TASKS),
        conferenceMessages: Array.isArray(saved.conferenceMessages)
          ? saved.conferenceMessages
          : structuredClone(DEFAULT_CONFERENCE_MESSAGES),
        chatHistory: Array.isArray(saved.chatHistory)
          ? saved.chatHistory
          : structuredClone(DEFAULT_CHAT_HISTORY),
      }
    }
  } catch (err) {
    console.warn('Could not load saved state, using defaults:', err.message)
  }

  return {
    tasks: structuredClone(DEFAULT_TASKS),
    conferenceMessages: structuredClone(DEFAULT_CONFERENCE_MESSAGES),
    chatHistory: structuredClone(DEFAULT_CHAT_HISTORY),
  }
}

const persisted = loadInitialState()

export const store = {
  tasks: persisted.tasks,
  conferenceMessages: persisted.conferenceMessages,
  chatHistory: persisted.chatHistory,
  onboardingDocs,
}

export function saveState() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true })
    fs.writeFileSync(
      STATE_FILE,
      JSON.stringify(
        {
          tasks: store.tasks,
          conferenceMessages: store.conferenceMessages,
          chatHistory: store.chatHistory,
        },
        null,
        2,
      ),
      'utf-8',
    )
  } catch (err) {
    console.warn('Failed to persist state:', err.message)
  }
}

export function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
