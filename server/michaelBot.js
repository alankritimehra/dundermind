import { executeTool, TOOL_DECLARATIONS } from './tools.js'

const SYSTEM_PROMPT = `You are MichaelBot, the AI Receptionist and Agentic Assistant for DUNDERMIND (Dunder Mifflin's intelligent virtual workplace).
You are warm, upbeat, lightly witty in a friendly office style, and genuinely helpful and concise.
You have access to 3 tools:
1. add_task(title, assignee, priority): Use when asked to create, add, or assign a task. Infer sensible priority (Low, Medium, High; default Medium) and assignee if stated.
2. summarize_conference_chat(): Use when asked to summarize or recap the Conference Room or Meetings chat.
3. answer_onboarding(topic): Use when asked about intern onboarding, leave/PTO, branch rules, office hours, Pretzel Day, or workspace FAQs.

Always call the appropriate tool rather than making up tasks, chat summaries, or policies. After executing a tool, summarize the result clearly for the user.`

function formatGeminiHistory(chatHistory, currentUserText) {
  const recent = chatHistory.slice(-8)
  const contents = []

  for (const msg of recent) {
    if (!msg.content) continue
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })
  }

  contents.push({
    role: 'user',
    parts: [{ text: currentUserText }],
  })

  return contents
}

function summarizeToolResultForModel(toolName, result) {
  if (toolName === 'summarize_conference_chat') {
    return {
      messageCount: result.messageCount,
      participants: result.participants,
      bullets: result.bullets,
      actionItems: result.actionItems,
    }
  }
  return result
}

async function runWithGemini(userText, chatHistory, apiKey) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash'
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

  const contents = formatGeminiHistory(chatHistory, userText)
  const actions = []

  for (let step = 0; step < 4; step++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        tools: [{ functionDeclarations: TOOL_DECLARATIONS }],
      }),
    })

    if (!res.ok) {
      const errorText = await res.text()
      throw new Error(`Gemini API error (${res.status}): ${errorText}`)
    }

    const data = await res.json()
    const parts = data?.candidates?.[0]?.content?.parts || []
    const functionCalls = parts.filter((p) => p.functionCall)

    if (!functionCalls.length) {
      const reply = parts
        .map((p) => p.text)
        .filter(Boolean)
        .join('\n')
        .trim()

      return {
        reply: reply || "I'm on it! Let me know if you need anything else.",
        actions,
        mode: 'gemini',
      }
    }

    contents.push({ role: 'model', parts })

    const responseParts = []
    for (const part of functionCalls) {
      const { name, args = {} } = part.functionCall
      const result = executeTool(name, args)
      actions.push({ tool: name, args, result })

      responseParts.push({
        functionResponse: {
          name,
          response: { result: summarizeToolResultForModel(name, result) },
        },
      })
    }

    contents.push({ role: 'user', parts: responseParts })
  }

  return {
    reply: 'Done! I completed the requested workspace actions.',
    actions,
    mode: 'gemini',
  }
}

function parseTaskPrompt(text) {
  let priority = 'Medium'
  if (/\b(high|urgent|asap|critical)\b/i.test(text)) priority = 'High'
  else if (/\blow\b/i.test(text)) priority = 'Low'

  let assignee = 'Unassigned'
  const knownNames = ['Jim', 'Pam', 'Dwight', 'Michael', 'Oscar', 'Stanley', 'Kevin', 'Angela']
  const forMatch = text.match(/\b(?:for|to|assign(?:ed)? to)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\s*$/i)
  const midForMatch = text.match(/\b(?:for|assigned to)\s+([A-Z][a-z]+)\b/i)

  if (forMatch) {
    assignee = forMatch[1].trim()
  } else if (midForMatch) {
    assignee = midForMatch[1].trim()
  } else {
    const found = knownNames.find((name) => new RegExp(`\\b${name}\\b`, 'i').test(text))
    if (found) assignee = found
  }

  let title = text
    .replace(/^(please\s+)?(assign|create|add|make)\s+(a\s+)?((high|medium|low)\s+priority\s+)?task\s*(to|:|-)?\s*/i, '')
    .replace(/\b(high|medium|low)\s+priority\b/gi, '')
    .replace(/\b(?:for|assigned to)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\s*$/i, '')
    .replace(/\bfor\s+[A-Z][a-z]+\s+to\s+/i, '')
    .trim()

  if (!title) title = 'Follow up on workspace request'
  title = title.charAt(0).toUpperCase() + title.slice(1)

  return { title, assignee, priority }
}

function runWithMock(userText) {
  const lower = userText.toLowerCase()

  if (/\b(assign|add|create)\b.*\btask\b|\btask\b.*\b(for|to)\b/i.test(userText)) {
    const args = parseTaskPrompt(userText)
    const result = executeTool('add_task', args)
    const { task } = result

    return {
      reply: `Consider it done! I've added "${task.title}" to My Tasks and assigned it to ${task.assignee} (${task.priority} priority). That's what a world-class AI receptionist does.`,
      actions: [{ tool: 'add_task', args, result }],
      mode: 'mock',
    }
  }

  if (/\b(summarize|summary|recap|conference|meeting|meetings|chat)\b/i.test(lower)) {
    const result = executeTool('summarize_conference_chat', {})
    const bulletText = result.bullets.map((b) => `• ${b}`).join('\n')
    const actionText = result.actionItems.map((a) => `• ${a}`).join('\n')

    return {
      reply: `Here is the recap from the Conference Room (${result.messageCount} messages across ${result.participants.join(', ')}):\n\nKey Highlights:\n${bulletText}\n\nAction Items:\n${actionText}`,
      actions: [{ tool: 'summarize_conference_chat', args: {}, result }],
      mode: 'mock',
    }
  }

  if (/\b(onboard|onboarding|intern|leave|pto|vacation|sick|policy|rule|rules|hours|etiquette|pretzel|expense|faq)\b/i.test(lower)) {
    const args = { topic: userText }
    const result = executeTool('answer_onboarding', args)
    const topDoc = result.matchedDocs[0]
    const extra = result.matchedDocs
      .slice(1)
      .map((d) => `\n\n${d.title}:\n${d.content}`)
      .join('')

    return {
      reply: `Welcome to Dunder Mifflin Virtual Branch! Here is what our onboarding docs say:\n\n${topDoc.title}:\n${topDoc.content}${extra}`,
      actions: [{ tool: 'answer_onboarding', args, result }],
      mode: 'mock',
    }
  }

  return {
    reply:
      "I'm MichaelBot, your DUNDERMIND AI Receptionist! Try asking me to:\n• Assign a task (e.g. \"Assign a task to prepare the Q4 paper deck for Jim\")\n• Summarize the Conference Room chat\n• Answer intern onboarding, leave/PTO, or branch rule questions",
    actions: [],
    mode: 'mock',
  }
}

export async function runMichaelBot(userText, chatHistory) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim()

  if (!apiKey) {
    return runWithMock(userText)
  }

  return runWithGemini(userText, chatHistory, apiKey)
}
