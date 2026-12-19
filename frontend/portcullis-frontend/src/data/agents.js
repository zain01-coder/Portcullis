// Fake agent data, last 24 hours.
export const agents = [
  { id: 'support-chatbot-prod', registeredAt: '2026-11-14', name: 'support-chatbot-prod', provider: 'openai', keyId: 'pk_live_8f3a…c91d', lastActivitySeconds: 12, requests: 6204, flagged: 52, blocked: 21, mode: 'enforce' },
  { id: 'docs-qa-bot', registeredAt: '2026-10-02', name: 'docs-qa-bot', provider: 'openai-compatible', keyId: 'pk_live_2b7e…04aa', lastActivitySeconds: 60, requests: 3311, flagged: 24, blocked: 11, mode: 'enforce' },
  { id: 'hr-assistant', registeredAt: '2026-09-21', name: 'hr-assistant', provider: 'anthropic', keyId: 'pk_live_c410…9e12', lastActivitySeconds: 180, requests: 1982, flagged: 15, blocked: 9, mode: 'monitor' },
  { id: 'sales-email-agent', registeredAt: '2026-08-30', name: 'sales-email-agent', provider: 'openai', keyId: 'pk_live_77d0…b3f8', lastActivitySeconds: 1560, requests: 911, flagged: 7, blocked: 8, mode: 'monitor' },
  { id: 'internal-it-helpdesk', registeredAt: '2026-07-08', name: 'internal-it-helpdesk', provider: 'openai-compatible', keyId: 'pk_live_e9a5…1d60', lastActivitySeconds: 518400, requests: 0, flagged: 0, blocked: 0, mode: 'disabled' },
]
