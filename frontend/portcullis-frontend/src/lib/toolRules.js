// Operators for an argument condition. `label` is short (for the select), `phrase` reads in a sentence.
export const OPERATORS = [
  { value: 'eq', label: 'is', phrase: 'is' },
  { value: 'neq', label: 'is not', phrase: 'is not' },
  { value: 'contains', label: 'contains', phrase: 'contains' },
  { value: 'not_in', label: 'not in', phrase: 'is not in' },
  { value: 'gt', label: '>', phrase: 'is greater than' },
  { value: 'lt', label: '<', phrase: 'is less than' },
]

// 'recipient_domain' -> 'Recipient domain'
const humanize = (name) => {
  const text = name.replaceAll('_', ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

// [{ arg: 'amount', op: 'gt', value: '500' }] -> 'Amount is greater than 500'
export function describeConditions(conditions) {
  if (!conditions || conditions.length === 0) return 'Any arguments'
  return conditions
    .map((c) => `${humanize(c.arg)} ${OPERATORS.find((o) => o.value === c.op)?.phrase ?? c.op} ${c.value}`)
    .join(' and ')
}
