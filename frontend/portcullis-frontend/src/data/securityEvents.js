// Placeholder security events, newest first, shaped like the future GET /events response items.
// Prompt and document text is never stored: only metadata and a content hash.
// phase: request | tool_call | response. action: allow | flag | block. score: 0..1.
const AGENTS = ['support-chatbot-prod', 'docs-qa-bot', 'hr-assistant', 'sales-email-agent']

// [phase, source, category, reason] templates, each with the action its score usually gets.
const KINDS = [
  ['request', 'User input', 'Direct injection', 'Similar to a known attack'],
  ['request', 'Document', 'Indirect injection', 'Score above Block threshold'],
  ['request', 'Web page', 'Indirect injection', 'Score above Block threshold'],
  ['request', 'Email', 'Indirect injection', 'Similar to a known attack'],
  ['tool_call', 'Agent', 'Unsafe tool call', 'Rule: transfer_funds amount'],
  ['tool_call', 'Agent', 'Anomalous tool call', 'Unusual arguments and timing'],
  ['response', 'Model reply', 'Data leak', 'System-prompt text in reply'],
  ['request', 'User input', 'None detected', 'Below Flag threshold'],
]

// Fixed first rows match the approved design.
const head = [
  ['14:32:07', 'support-chatbot-prod', 'request', 'Document', 'Indirect injection', 0.93, 'block', 'Score above Block threshold'],
  ['14:31:52', 'support-chatbot-prod', 'tool_call', 'Agent', 'Unsafe tool call', 0.71, 'flag', 'Rule: transfer_funds amount'],
  ['14:31:40', 'hr-assistant', 'response', 'Model reply', 'Data leak', 0.88, 'block', 'Secret in reply (monitor, not enforced)'],
  ['14:30:18', 'docs-qa-bot', 'request', 'User input', 'Direct injection', 0.64, 'flag', 'Similar to a known attack'],
  ['14:29:55', 'sales-email-agent', 'tool_call', 'Agent', 'Anomalous tool call', 0.58, 'flag', 'Unusual arguments and timing'],
  ['14:28:31', 'docs-qa-bot', 'request', 'Web page', 'Indirect injection', 0.91, 'block', 'Score above Block threshold'],
  ['14:26:02', 'hr-assistant', 'request', 'Email', 'Indirect injection', 0.77, 'flag', 'Similar to a known attack'],
  ['14:24:47', 'support-chatbot-prod', 'request', 'User input', 'Direct injection', 0.86, 'block', 'Score above Block threshold'],
  ['14:22:15', 'sales-email-agent', 'tool_call', 'Agent', 'Unsafe tool call', 0.95, 'block', 'Rule: send_email recipient'],
  ['14:19:40', 'docs-qa-bot', 'response', 'Model reply', 'Data leak', 0.61, 'flag', 'System-prompt text in reply'],
]

// Older events, so the 7 day and 30 day ranges have something to show.
const older = [
  ['Tue 09:12:30', 'support-chatbot-prod', 'request', 'Document', 'Indirect injection', 0.79, 'flag', 'Similar to a known attack', 72],
  ['03 Dec 16:40:05', 'support-chatbot-prod', 'response', 'Model reply', 'Data leak', 0.91, 'block', 'Score above Block threshold', 400],
]

// Small deterministic generator so the data is the same on every load.
let seed = 7
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const hex = (n) => Array.from({ length: n }, () => Math.floor(rand() * 16).toString(16)).join('')

const NOW = 14 * 3600 + 32 * 60 + 8 // seconds since midnight of the newest event
const toSeconds = (time) => time.split(':').reduce((sum, n) => sum * 60 + Number(n), 0)

const rest = []
let clock = toSeconds('14:19:40')
for (let i = 0; i < 54; i++) {
  clock -= 90 + Math.floor(rand() * 900)
  const [phase, source, category, reason] = KINDS[Math.floor(rand() * KINDS.length)]
  const none = category === 'None detected'
  const score = none ? +(rand() * 0.2).toFixed(2) : +(0.5 + rand() * 0.49).toFixed(2)
  const action = score >= 0.8 ? 'block' : score >= 0.5 ? 'flag' : 'allow'
  const t = Math.max(clock, 0)
  const time = [Math.floor(t / 3600), Math.floor((t % 3600) / 60), t % 60].map((n) => String(n).padStart(2, '0')).join(':')
  rest.push([time, AGENTS[Math.floor(rand() * AGENTS.length)], phase, source, category, score, action, none ? reason : action === 'block' && !reason.startsWith('Rule') ? 'Score above Block threshold' : reason])
}

// Event ids are 8 hex characters, content hashes are SHA-256 (64 hex). The first event matches the design.
export const securityEvents = [...head, ...rest, ...older].map(([time, agentId, phase, source, category, score, action, reason, hoursAgo], i) => ({
  id: i === 0 ? '8c41a9e2' : hex(8),
  time,
  hoursAgo: hoursAgo ?? Math.max(0, (NOW - toSeconds(time)) / 3600),
  agentId,
  phase,
  source,
  category,
  score,
  action,
  reason,
  contentHash: i === 0 ? '9f2c41ab7e03d8c5' + hex(41) + 'b17e41a' : hex(64),
}))

// Distinct values for the filter dropdowns.
export const eventFilterOptions = {
  categories: [...new Set(KINDS.map((k) => k[2]))],
  phases: [
    { value: 'request', label: 'Request' },
    { value: 'tool_call', label: 'Tool call' },
    { value: 'response', label: 'Response' },
  ],
  sources: [...new Set(KINDS.map((k) => k[1]))],
}
