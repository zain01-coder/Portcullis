// Fake tool rules and tool-call anomaly detection state per agent. action: allow | flag | block.
// conditions: [{ arg, op, value }] (all must match). An empty list means any arguments.
export const toolRules = [
  { id: 'r1', agentId: 'support-chatbot-prod', tool: 'send_email', action: 'block', conditions: [{ arg: 'recipient_domain', op: 'not_in', value: 'acme.example' }], note: 'Emails may only go to company addresses.' },
  { id: 'r2', agentId: 'support-chatbot-prod', tool: 'transfer_funds', action: 'flag', conditions: [{ arg: 'amount', op: 'gt', value: '500' }], note: '' },
  { id: 'r3', agentId: 'support-chatbot-prod', tool: 'delete_record', action: 'block', conditions: [], note: '' },
  { id: 'r4', agentId: 'support-chatbot-prod', tool: 'search_orders', action: 'allow', conditions: [], note: '' },

  { id: 'r5', agentId: 'docs-qa-bot', tool: 'fetch_url', action: 'flag', conditions: [{ arg: 'host', op: 'not_in', value: 'docs.acme.example' }], note: '' },
  { id: 'r6', agentId: 'docs-qa-bot', tool: 'search_docs', action: 'allow', conditions: [], note: '' },

  { id: 'r7', agentId: 'hr-assistant', tool: 'read_employee_file', action: 'block', conditions: [{ arg: 'record_department', op: 'neq', value: 'requester_department' }], note: '' },
]

// anomaly.status: 'learning' | 'active'. observed = tool calls seen so far.
export const toolSettings = [
  { agentId: 'support-chatbot-prod', defaultAction: 'flag', anomaly: { status: 'learning', observed: 312 } },
  { agentId: 'docs-qa-bot', defaultAction: 'allow', anomaly: { status: 'active', observed: 4820 } },
  { agentId: 'hr-assistant', defaultAction: 'flag', anomaly: { status: 'learning', observed: 96 } },
  { agentId: 'sales-email-agent', defaultAction: 'flag', anomaly: { status: 'active', observed: 1210 } },
  { agentId: 'internal-it-helpdesk', defaultAction: 'block', anomaly: { status: 'learning', observed: 0 } },
]
