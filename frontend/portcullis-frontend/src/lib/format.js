const numberFormat = new Intl.NumberFormat('en-US')

export const formatNumber = (n) => numberFormat.format(n)

// Percent of a total, e.g. formatPercent(98, 12408) -> "0.8%"
export function formatPercent(part, total) {
  if (!total) return '0%'
  return `${((part / total) * 100).toFixed(1)}%`
}

// Turns a number of seconds into text, e.g. 12 -> "12 seconds ago", 518400 -> "6 days ago"
export function formatRelative(seconds) {
  if (seconds >= 86400) return plural(Math.floor(seconds / 86400), 'day')
  if (seconds >= 3600) return plural(Math.floor(seconds / 3600), 'hour')
  if (seconds >= 60) return plural(Math.floor(seconds / 60), 'minute')
  return plural(seconds, 'second')
}

// plural(1, 'day') -> "1 day ago", plural(3, 'day') -> "3 days ago"
function plural(count, unit) {
  return `${count} ${unit}${count === 1 ? '' : 's'} ago`
}

// formatDate('2026-11-14') -> "14 Nov 2026"
export function formatDate(iso) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

// Last sign-in in the viewer's local time: "Today, 14:02", "Yesterday, 17:40", or "3 Nov 2026".
export function formatSignIn(iso, now = new Date()) {
  if (!iso) return 'Never'
  const date = new Date(iso)
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / 86400000)
  if (daysAgo === 0) return `Today, ${time}`
  if (daysAgo === 1) return `Yesterday, ${time}`
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
