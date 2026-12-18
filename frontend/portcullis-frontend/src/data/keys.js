// Fake gateway keys per agent. Only the prefix is stored. status: 'active' | 'revoked'.
export const keys = [
  { id: 'k1', agentId: 'support-chatbot-prod', prefix: 'pk_live_8f3a…c91d', createdAt: '2026-11-14', lastUsedSeconds: 12, status: 'active' },
  { id: 'k2', agentId: 'support-chatbot-prod', prefix: 'pk_live_41bc…7e20', createdAt: '2026-10-02', lastUsedSeconds: 3456000, status: 'revoked' },
  { id: 'k3', agentId: 'docs-qa-bot', prefix: 'pk_live_2b7e…04aa', createdAt: '2026-10-02', lastUsedSeconds: 60, status: 'active' },
  { id: 'k4', agentId: 'hr-assistant', prefix: 'pk_live_c410…9e12', createdAt: '2026-09-21', lastUsedSeconds: 180, status: 'active' },
  { id: 'k5', agentId: 'sales-email-agent', prefix: 'pk_live_77d0…b3f8', createdAt: '2026-08-30', lastUsedSeconds: 1560, status: 'active' },
  { id: 'k6', agentId: 'internal-it-helpdesk', prefix: 'pk_live_e9a5…1d60', createdAt: '2026-07-08', lastUsedSeconds: 518400, status: 'active' },
]
