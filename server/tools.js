import { createId, saveState, store } from './store.js'

const VALID_PRIORITIES = ['Low', 'Medium', 'High']

function normalizePriority(priority) {
  if (!priority || typeof priority !== 'string') return 'Medium'
  const match = VALID_PRIORITIES.find(
    (level) => level.toLowerCase() === priority.trim().toLowerCase(),
  )
  return match || 'Medium'
}

export function add_task({ title, assignee = 'Unassigned', priority = 'Medium', column = 'todo' }) {
  const cleanTitle = String(title || '').trim()
  if (!cleanTitle) {
    throw new Error('Task title is required.')
  }

  const cleanAssignee = String(assignee || 'Unassigned').trim() || 'Unassigned'
  const validColumn = ['todo', 'doing', 'done'].includes(column) ? column : 'todo'

  const task = {
    id: createId('task'),
    title: cleanTitle,
    assignee: cleanAssignee,
    owner: cleanAssignee,
    priority: normalizePriority(priority),
    status: validColumn === 'done' ? 'Done' : 'In Progress',
    column: validColumn,
    createdAt: new Date().toISOString(),
  }

  store.tasks.unshift(task)
  saveState()

  return {
    task,
    totalTasks: store.tasks.length,
  }
}

export function summarize_conference_chat() {
  const messages = store.conferenceMessages
  if (!messages.length) {
    return {
      messageCount: 0,
      participants: [],
      bullets: ['No messages have been posted in the Conference Room yet.'],
      actionItems: [],
      rawMessages: [],
    }
  }

  const participants = [...new Set(messages.map((m) => m.sender))]
  const bullets = messages.map((m) => `${m.sender}: ${m.text}`)

  const actionPattern =
    /\b(need|needs|will|by\s+\w+|action item|confirm|prepare|send|review|finalize|update|assign|deadline)\b/i

  const actionItems = messages
    .filter((m) => actionPattern.test(m.text))
    .map((m) => `${m.sender} — ${m.text}`)

  return {
    messageCount: messages.length,
    participants,
    bullets,
    actionItems: actionItems.length
      ? actionItems
      : ['Follow up with the team on next steps in the Conference Room.'],
    rawMessages: messages,
  }
}

export function answer_onboarding({ topic = '' } = {}) {
  const query = String(topic || '').trim().toLowerCase()
  const terms = query
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2)

  const scored = store.onboardingDocs.map((doc) => {
    const haystack = `${doc.title} ${doc.category} ${doc.tags.join(' ')} ${doc.content}`.toLowerCase()
    let score = 0
    for (const term of terms) {
      if (doc.tags.some((t) => t.toLowerCase().includes(term))) score += 3
      if (doc.title.toLowerCase().includes(term)) score += 3
      if (haystack.includes(term)) score += 1
    }
    return { doc, score }
  })

  const matches = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.doc)

  const selectedDocs = matches.length ? matches : store.onboardingDocs.slice(0, 2)

  return {
    topic: topic || 'General branch onboarding',
    matchedDocs: selectedDocs,
    answer: selectedDocs.map((d) => `${d.title}: ${d.content}`).join('\n\n'),
  }
}

export const TOOL_DECLARATIONS = [
  {
    name: 'add_task',
    description:
      'Create and assign a new task in the shared DUNDERMIND task list. Use whenever the user asks to create, add, or assign a task or to-do item.',
    parameters: {
      type: 'OBJECT',
      properties: {
        title: {
          type: 'STRING',
          description: 'Short, clear description of the task to be done.',
        },
        assignee: {
          type: 'STRING',
          description: 'Person assigned to the task (e.g. Jim, Pam, Dwight, Oscar).',
        },
        priority: {
          type: 'STRING',
          enum: ['Low', 'Medium', 'High'],
          description: 'Task priority level.',
        },
      },
      required: ['title', 'assignee', 'priority'],
    },
  },
  {
    name: 'summarize_conference_chat',
    description:
      'Read and summarize the Conference Room / Meetings chat messages into clear bullet points and action items.',
    parameters: {
      type: 'OBJECT',
      properties: {},
    },
  },
  {
    name: 'answer_onboarding',
    description:
      'Search Dunder Mifflin virtual branch FAQs, rules, leave/PTO policies, and intern onboarding documents to answer employee or intern questions.',
    parameters: {
      type: 'OBJECT',
      properties: {
        topic: {
          type: 'STRING',
          description: 'The onboarding, branch rule, PTO/leave, or FAQ topic to look up.',
        },
      },
      required: ['topic'],
    },
  },
]

export function executeTool(name, args = {}) {
  switch (name) {
    case 'add_task':
      return add_task(args)
    case 'summarize_conference_chat':
      return summarize_conference_chat()
    case 'answer_onboarding':
      return answer_onboarding(args)
    default:
      throw new Error(`Unknown tool: ${name}`)
  }
}
