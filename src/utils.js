// Shared helpers for filtering and aggregating the mock dataset.

// Accessible, color-blind-friendly categorical palette (Okabe–Ito inspired).
export const PALETTE = [
  '#0072B2', // blue
  '#E69F00', // orange
  '#009E73', // green
  '#CC79A7', // reddish purple
  '#56B4E9', // sky blue
  '#D55E00', // vermillion
]

// Stable color lookup for a list of category names.
export function colorScale(categories) {
  const map = {}
  categories.forEach((c, i) => {
    map[c] = PALETTE[i % PALETTE.length]
  })
  return map
}

// Apply the active site / treatment / year filters to the full dataset.
export function applyFilters(data, filters) {
  return data.filter((row) => {
    if (filters.site !== 'All' && row.site !== filters.site) return false
    if (filters.treatment !== 'All' && row.treatment !== filters.treatment)
      return false
    if (filters.year !== 'All' && String(row.year) !== String(filters.year))
      return false
    return true
  })
}

export function mean(values) {
  if (!values.length) return null
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

export function round(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(value)) return null
  const f = Math.pow(10, decimals)
  return Math.round(value * f) / f
}

// Group an array of rows by a key, returning a Map of key -> rows.
export function groupBy(rows, keyFn) {
  const map = new Map()
  for (const row of rows) {
    const key = keyFn(row)
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(row)
  }
  return map
}

// The final (latest) survival value for a set of rows, averaged across cohorts
// that share the latest date.
export function finalSurvival(rows) {
  if (!rows.length) return null
  const maxDate = rows.reduce((m, r) => (r.date > m ? r.date : m), rows[0].date)
  const finalRows = rows.filter((r) => r.date === maxDate)
  return mean(finalRows.map((r) => r.Survival_percent))
}
