export function formatCost(cost: number | string | undefined): string {
  if (cost === undefined) return '—'
  if (typeof cost === 'string') return cost
  if (cost === 0) return 'Free'
  return `$${cost.toLocaleString()}`
}
