// Fake chart and category data (24 hour base). api.js scales it for other ranges.
export const hourlyBuckets = [
  { block: 3, flag: 4 },
  { block: 4, flag: 6 },
  { block: 2, flag: 6 },
  { block: 4, flag: 5 },
  { block: 6, flag: 10 },
  { block: 5, flag: 12 },
  { block: 2, flag: 6 },
  { block: 7, flag: 14 },
  { block: 7, flag: 18 },
  { block: 4, flag: 8 },
  { block: 3, flag: 6 },
  { block: 2, flag: 3 },
]

export const categories = [
  { name: 'Indirect injection', count: 61 },
  { name: 'Direct injection', count: 38 },
  { name: 'Unsafe tool call', count: 27 },
  { name: 'Data leak', count: 14 },
  { name: 'Anomalous tool call', count: 7 },
]

export const gateway = { status: 'operational', instance: 'portcullis.acme.internal' }
export const currentUser = { id: 'usr_4a1f08', name: 'Zain Mehmood', initials: 'ZM', email: 'zain@acme.example' }
