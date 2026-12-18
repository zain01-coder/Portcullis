// Placeholder detail for each security event, keyed by event id. Shaped like the future GET /events/:id response.
// Scores are made up but stay close to the event's own score so the two always agree.
import { agents } from './agents.js'
import { policies } from './policies.js'
import { securityEvents } from './securityEvents.js'

const clamp = (n) => Math.min(1, Math.max(0, +n.toFixed(2)))
const PHASE_NOUN = { request: 'request', tool_call: 'tool call', response: 'reply' }
const NOT_FORWARDED = { request: 'The request was not forwarded to the provider.', tool_call: 'The tool call was not run.', response: 'The reply was not returned to the caller.' }
const WENT_THROUGH = { request: 'The request went on to the provider', tool_call: 'The tool call went ahead', response: 'The reply was returned to the caller' }

function build(e) {
  const policy = policies.find((p) => p.agentId === e.agentId)
  const mode = agents.find((a) => a.id === e.agentId)?.mode ?? 'monitor'
  const enforced = mode === 'enforce'
  const noun = PHASE_NOUN[e.phase]
  const nudge = (parseInt(e.id.slice(0, 4), 16) % 9) / 100 - 0.04
  const none = e.category === 'None detected'
  const rule = e.reason.startsWith('Rule: ') ? e.reason.slice(6).split(' ') : null // ['transfer_funds', 'amount']

  let explanation
  if (e.action === 'allow') explanation = 'The score is below the Flag threshold, so no action was taken.'
  else if (rule) explanation = `A tool rule on ${rule[0]} matched the ${rule[1]} argument and set the action to ${e.action === 'block' ? 'Block' : 'Flag'}.`
  else if (e.action === 'flag') explanation = `The score is above the Flag threshold. ${WENT_THROUGH[e.phase]} and the event was recorded for review.`
  else if (enforced) explanation = `The score is above the Block threshold. The agent is in Enforce mode, so ${NOT_FORWARDED[e.phase][0].toLowerCase()}${NOT_FORWARDED[e.phase].slice(1)}`
  else explanation = `The score is above the Block threshold. The agent is in Monitor mode, so the decision was recorded but not enforced.`

  const na = (id, name) => ({ id, name, note: `Not applicable to a ${noun}`, score: null })
  const detectors = [
    e.phase === 'request'
      ? { id: 'AI-1', name: 'Injection classifier', note: none ? 'No injection found' : `Scored the ${e.source.toLowerCase()} as likely injection`, score: clamp(e.score + nudge) }
      : na('AI-1', 'Injection classifier'),
    e.phase === 'tool_call'
      ? na('AI-2', 'Similarity to known attacks')
      : { id: 'AI-2', name: 'Similarity to known attacks', note: none ? 'No close match in the attack library' : `Closest library category: ${e.category}`, score: clamp(e.score - 0.06 - nudge / 2) },
    e.phase === 'tool_call'
      ? { id: 'AI-4', name: 'Tool-call anomaly', note: 'Arguments and timing compared with this agent’s baseline', score: clamp(e.score + nudge / 2) }
      : na('AI-4', 'Tool-call anomaly'),
  ]
  if (e.phase === 'response') detectors.push({ id: 'Leak', name: 'Output leak check', note: e.reason, score: clamp(e.score) })
  detectors.push({ id: 'Rule', name: 'Tool rule', note: rule ? `Rule on ${rule[0]}: ${rule[1]} condition` : e.phase === 'tool_call' ? 'No rule matches this call' : 'No rule applies to this phase', score: null, value: rule ? 'matched' : 'none' })

  return { explanation, mode, enforced, thresholds: { flag: policy?.flag ?? 0.5, block: policy?.block ?? 0.8 }, detectors }
}

export const eventDetails = Object.fromEntries(securityEvents.map((e) => [e.id, build(e)]))
