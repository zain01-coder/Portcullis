// All data reading goes through here so the fake data can be swapped for the FastAPI backend later.
import { agents } from '../data/agents.js'
import { attackLibrary } from '../data/attackLibrary.js'
import { eventDetails } from '../data/eventDetails.js'
import { eventFilterOptions, securityEvents } from '../data/securityEvents.js'
import { keys } from '../data/keys.js'
import { policies } from '../data/policies.js'
import { setup } from '../data/setup.js'
import { toolRules, toolSettings } from '../data/toolRules.js'
import { users } from '../data/users.js'
import { categories, currentUser, gateway, hourlyBuckets } from '../data/overview.js'

export const RANGES = [
  { value: '24h', label: '24 hours', factor: 1, caption: 'last 24 hours' },
  { value: '7d', label: '7 days', factor: 7, caption: 'last 7 days' },
  { value: '30d', label: '30 days', factor: 30, caption: 'last 30 days' },
]

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function bucketsFor(range) {
  if (range === '7d') {
    return hourlyBuckets.slice(0, 7).map((b, i) => ({ label: WEEKDAYS[i], block: b.block * 7, flag: b.flag * 7 }))
  }
  if (range === '30d') {
    return hourlyBuckets.slice(0, 10).map((b, i) => ({ label: `D${i * 3 + 1}`, block: b.block * 30, flag: b.flag * 30 }))
  }
  return hourlyBuckets.map((b, i) => ({ label: String(i * 2).padStart(2, '0'), ...b }))
}

const delay = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms))

export async function getAgentOptions() {
  await delay()
  return agents.map((a) => ({ value: a.id, label: a.name }))
}

// range: '24h' | '7d' | '30d'. agentId: '' for all agents.
export async function getOverview({ range = '24h', agentId = '' } = {}) {
  await delay()
  const { factor, caption } = RANGES.find((r) => r.value === range) ?? RANGES[0]

  const scaled = agents.map((a) => ({
    ...a,
    requests: a.requests * factor,
    flagged: a.flagged * factor,
    blocked: a.blocked * factor,
  }))
  const selected = agentId ? scaled.filter((a) => a.id === agentId) : scaled

  const requests = selected.reduce((sum, a) => sum + a.requests, 0)
  const flagged = selected.reduce((sum, a) => sum + a.flagged, 0)
  const blocked = selected.reduce((sum, a) => sum + a.blocked, 0)

  // Chart and categories are not stored per agent, so scale them to the agent's share of flag+block events.
  const allIssues = scaled.reduce((sum, a) => sum + a.flagged + a.blocked, 0)
  const share = allIssues ? (flagged + blocked) / allIssues : 0

  return {
    caption,
    stats: { requests, allowed: requests - flagged - blocked, flagged, blocked },
    buckets: bucketsFor(range).map((b) => ({
      ...b,
      block: Math.round(b.block * share),
      flag: Math.round(b.flag * share),
    })),
    categories: categories.map((c) => ({ ...c, count: Math.round(c.count * factor * share) })),
    agents: scaled, // the agents table always lists every agent
    events: securityEvents
      .filter((e) => e.action !== 'allow' && (!agentId || e.agentId === agentId))
      .slice(0, 6)
      .map((e) => ({ ...e, agentName: agents.find((a) => a.id === e.agentId)?.name ?? e.agentId })),
    updatedSecondsAgo: 14,
  }
}

export const PROVIDERS = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'openai-compatible', label: 'OpenAI-compatible' },
  { value: 'anthropic', label: 'Anthropic' },
]

export const MODES = [
  { value: 'enforce', label: 'Enforce' },
  { value: 'monitor', label: 'Monitor' },
  { value: 'disabled', label: 'Disabled' },
]

export async function getAgents() {
  await delay()
  return agents
}

// One agent by id, or null if it does not exist.
export async function getAgent(id) {
  await delay()
  return agents.find((a) => a.id === id) ?? null
}

// Fake gateway key: "pk_live_" + 24 random hex characters. The backend will generate real ones.
function generateKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return `pk_live_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`
}

// Only the prefix is kept, e.g. "pk_live_9d52…a7e4".
const keyPrefix = (key) => `${key.slice(0, 12)}…${key.slice(-4)}`

function storeKey(agentId, key) {
  const record = { id: `k-${Date.now()}-${keys.length}`, agentId, prefix: keyPrefix(key), createdAt: new Date().toISOString().slice(0, 10), lastUsedSeconds: 0, status: 'active' }
  keys.unshift(record)
  return { ...record }
}

// Creates a new active key for an agent. Returns the full key (shown once) and the stored record.
export async function createKey(agentId) {
  await delay(150)
  const gatewayKey = generateKey()
  return { gatewayKey, record: storeKey(agentId, gatewayKey) }
}

// Fake registration: adds to the in-memory list. Replace with a POST to the backend later.
// Returns the new agent and its first gateway key (shown once).
export async function registerAgent({ name, provider, mode }) {
  await delay(150)
  const gatewayKey = generateKey()
  const agent = {
    id: name.trim(),
    registeredAt: new Date().toISOString().slice(0, 10),
    name: name.trim(),
    provider,
    keyId: keyPrefix(gatewayKey),
    lastActivitySeconds: 0,
    requests: 0,
    flagged: 0,
    blocked: 0,
    mode,
  }
  agents.push(agent)
  storeKey(agent.id, gatewayKey)
  return { agent, gatewayKey }
}

// The saved policy for an agent. Agents without one (newly registered) get defaults and their own mode.
export async function getAgentPolicy(agentId, fallbackMode = 'monitor') {
  await delay()
  const found = policies.find((p) => p.agentId === agentId)
  return found
    ? { ...found }
    : { agentId, mode: fallbackMode, flag: 0.5, block: 0.8, secretLeakage: true, systemPromptLeakage: true }
}

// Fake save: keeps the policy in memory. Replace with a PUT to the backend later.
export async function saveAgentPolicy(agentId, values) {
  await delay(150)
  const index = policies.findIndex((p) => p.agentId === agentId)
  const saved = { agentId, ...values }
  if (index === -1) policies.push(saved)
  else policies[index] = saved
  const agent = agents.find((a) => a.id === agentId)
  if (agent) agent.mode = values.mode
  return { ...saved }
}

// Tool rules, the default action for tools with no rule, and the anomaly detection state for one agent.
export async function getToolRules(agentId) {
  await delay()
  const settings = toolSettings.find((s) => s.agentId === agentId)
  return {
    rules: toolRules.filter((r) => r.agentId === agentId).map((r) => ({ ...r })),
    defaultAction: settings?.defaultAction ?? 'flag',
    anomaly: settings ? { ...settings.anomaly } : { status: 'learning', observed: 0 },
  }
}

// Adds a rule (no id yet) or updates one (has an id). Returns the stored rule.
export async function saveToolRule(agentId, rule) {
  await delay(150)
  const saved = { ...rule, agentId, id: rule.id ?? `r-${Date.now()}-${toolRules.length}` }
  const index = toolRules.findIndex((r) => r.id === saved.id)
  if (index === -1) toolRules.push(saved)
  else toolRules[index] = saved
  return { ...saved }
}

export async function deleteToolRule(ruleId) {
  await delay(150)
  const index = toolRules.findIndex((r) => r.id === ruleId)
  if (index !== -1) toolRules.splice(index, 1)
}

// Fake save of the default action. It lasts until the page is reloaded.
export async function setToolDefaultAction(agentId, defaultAction) {
  await delay()
  const settings = toolSettings.find((s) => s.agentId === agentId)
  if (settings) settings.defaultAction = defaultAction
  else toolSettings.push({ agentId, defaultAction, anomaly: { status: 'learning', observed: 0 } })
}

const RANGE_HOURS = { '24h': 24, '7d': 24 * 7, '30d': 24 * 30 }

// Activity events for one agent within the time range, newest first.
export async function getAgentActivity(agentId, { range = '24h' } = {}) {
  await delay()
  return securityEvents.filter((e) => e.agentId === agentId && e.hoursAgo <= RANGE_HOURS[range])
}

export async function getAgentKeys(agentId) {
  await delay()
  return keys.filter((k) => k.agentId === agentId).map((k) => ({ ...k }))
}

// Fake revoke: marks the key revoked in memory. Replace with a backend call later.
export async function revokeKey(keyId) {
  await delay(150)
  const key = keys.find((k) => k.id === keyId)
  if (key) key.status = 'revoked'
}

export async function getGateway() {
  await delay()
  return gateway
}

// Fake sign-in, about 600ms like a real request. Only the placeholder user can sign in (any non-empty password).
// Returns the user, or null for a wrong email or password (never says which).
export async function authenticate({ email, password }) {
  await delay(600)
  return email.trim().toLowerCase() === currentUser.email && password !== '' ? currentUser : null
}

// Whether the first administrator exists. Synchronous for now so the router can decide on the first render;
// with the backend this becomes a request made once at startup.
export function isSetupComplete() {
  return setup.setupComplete
}

const initialsOf = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

// Fake first-run setup, about 600ms like a real request. Creates the first administrator, marks setup
// complete and makes the new account the placeholder signed-in user. The password is not stored anywhere.
export async function completeSetup({ name, email }) {
  await delay(600)
  const cleanName = name.trim()
  Object.assign(currentUser, { name: cleanName, email: email.trim().toLowerCase(), initials: initialsOf(cleanName) })
  const record = users.find((u) => u.id === currentUser.id)
  if (record) Object.assign(record, { name: currentUser.name, email: currentUser.email, lastSignInAt: new Date().toISOString() })
  setup.setupComplete = true
  return currentUser
}

export async function getCurrentUser() {
  await delay()
  return currentUser
}

// Dashboard users. Returns copies so the page can change them in its own state.
export async function getUsers() {
  await delay()
  return users.map((u) => ({ ...u }))
}

// Fake create: returns the new user like the backend will. The password is not stored anywhere.
// New users are active and have never signed in.
export async function createUser({ name, email }) {
  await delay(150)
  return { id: `usr_${crypto.randomUUID().slice(0, 6)}`, name, email, status: 'active', lastSignInAt: null }
}

export const LIBRARY_PAGE_SIZE = 8

export const LIBRARY_STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'indexing', label: 'Indexing' },
  { value: 'disabled', label: 'Disabled' },
]

// Types for the attack library: the Security Events categories, without "None detected".
export async function getLibraryFilterOptions() {
  await delay()
  return { types: eventFilterOptions.categories.filter((c) => c !== 'None detected') }
}

export const LIBRARY_ORIGINS = { imported: 'Imported', user: 'Added by you' }

// All attack library entries, newest first as stored. The page keeps them in state so edits show right away.
export async function getLibraryEntries() {
  await delay()
  return attackLibrary.map((e) => ({ ...e }))
}

// One page of `entries` after filtering. Filters: q (attack text substring, any case), type and status ('' = any).
// A page past the end is moved back to the last page.
export function filterLibraryEntries(entries, { q = '', type = '', status = '', page = 1 } = {}) {
  const needle = q.trim().toLowerCase()
  const matches = entries.filter(
    (e) => (!type || e.type === type) && (!status || e.status === status) && (!needle || e.text.toLowerCase().includes(needle)),
  )
  const pages = Math.max(1, Math.ceil(matches.length / LIBRARY_PAGE_SIZE))
  const current = Math.min(Math.max(1, page), pages)
  const start = (current - 1) * LIBRARY_PAGE_SIZE
  return { items: matches.slice(start, start + LIBRARY_PAGE_SIZE), total: matches.length, page: current, pageSize: LIBRARY_PAGE_SIZE }
}

// Today as YYYY-MM-DD in the viewer's time zone.
function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// Placeholder for POST /library (no `previous`) and PUT /library/{id} (`previous` is the entry being edited).
// Status: switched off -> disabled. New or changed text has to be embedded again -> indexing.
// Switched back on with the same text -> active. Otherwise it keeps its status.
export async function saveLibraryEntry({ text, type, enabled }, previous = null) {
  await delay(150)
  if (!previous) {
    return { id: `atk_${crypto.randomUUID().slice(0, 8)}`, text, type, origin: 'user', added: today(), status: enabled ? 'indexing' : 'disabled' }
  }
  let status = previous.status
  if (!enabled) status = 'disabled'
  else if (text !== previous.text) status = 'indexing'
  else if (previous.status === 'disabled') status = 'active'
  return { ...previous, text, type, status }
}

export const EVENTS_PAGE_SIZE = 10

export async function getEventFilterOptions() {
  await delay()
  return eventFilterOptions
}

// Security events list. Filters: agent, category, phase, source ('' = any), actions (array),
// min/max risk score, q (content hash substring). The time range is not applied yet.
// Returns one page plus the total after filtering, like the future backend will.

function filterEvents({ agent = '', category = '', phase = '', source = '', actions = ['flag', 'block'], min = 0, max = 1, q = '', range = '24h' } = {}) {
  const needle = q.trim().toLowerCase()
  return securityEvents.filter(
    (e) =>
      e.hoursAgo <= (RANGE_HOURS[range] ?? 24) &&
      (!agent || e.agentId === agent) &&
      (!category || e.category === category) &&
      (!phase || e.phase === phase) &&
      (!source || e.source === source) &&
      actions.includes(e.action) &&
      e.score >= min &&
      e.score <= max &&
      (!needle || e.contentHash.toLowerCase().includes(needle)),
  )
}

// Security events list. Filters: agent, category, phase, source ('' = any), actions (array),
// min/max risk score, q (content hash substring), range ('24h' | '7d' | '30d').
// Returns one page plus the total after filtering, like the future backend will.
export async function getSecurityEvents({ page = 1, ...filters } = {}) {
  await delay()
  const matches = filterEvents(filters)
  const start = (page - 1) * EVENTS_PAGE_SIZE
  return { items: matches.slice(start, start + EVENTS_PAGE_SIZE), total: matches.length, page, pageSize: EVENTS_PAGE_SIZE, updatedSecondsAgo: 14 }
}

// One event with its detector detail, plus the ids before and after it in the list the filters produce.
// Returns null if the id does not exist. prevId / nextId are null at the ends, or when the event is not in that list.
export async function getEventDetail(id, filters = {}) {
  await delay()
  const event = securityEvents.find((e) => e.id === id)
  if (!event) return null
  const list = filterEvents(filters)
  const index = list.findIndex((e) => e.id === id)
  return {
    event,
    detail: eventDetails[id],
    prevId: index > 0 ? list[index - 1].id : null,
    nextId: index !== -1 && index < list.length - 1 ? list[index + 1].id : null,
  }
}
