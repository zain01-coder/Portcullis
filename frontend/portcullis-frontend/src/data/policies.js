// Fake saved policy per agent. Thresholds are 0..1. secretLeakage / systemPromptLeakage are the response checks.
export const policies = [
  { agentId: 'support-chatbot-prod', mode: 'enforce', flag: 0.5, block: 0.8, secretLeakage: true, systemPromptLeakage: true },
  { agentId: 'docs-qa-bot', mode: 'enforce', flag: 0.55, block: 0.85, secretLeakage: true, systemPromptLeakage: false },
  { agentId: 'hr-assistant', mode: 'monitor', flag: 0.4, block: 0.75, secretLeakage: true, systemPromptLeakage: true },
  { agentId: 'sales-email-agent', mode: 'monitor', flag: 0.5, block: 0.8, secretLeakage: false, systemPromptLeakage: false },
  { agentId: 'internal-it-helpdesk', mode: 'disabled', flag: 0.5, block: 0.8, secretLeakage: true, systemPromptLeakage: true },
]
