import { currentUser } from './overview.js'

// Fake dashboard users, shaped like the future GET /users response.
// status: 'active' | 'revoked'. lastSignInAt: ISO 8601 timestamp, or null if they never signed in.
// The first user is the signed-in placeholder user (same one the Account modal shows).
export const users = [
  { id: currentUser.id, name: currentUser.name, email: currentUser.email, status: 'active', lastSignInAt: '2026-12-19T14:02:00Z' },
  { id: 'usr_7c2e41', name: 'Ayesha Khan', email: 'ayesha@acme.example', status: 'active', lastSignInAt: '2026-12-18T17:40:00Z' },
  { id: 'usr_b90d13', name: 'Bilal Ahmed', email: 'bilal@acme.example', status: 'revoked', lastSignInAt: '2026-11-03T09:15:00Z' },
]
