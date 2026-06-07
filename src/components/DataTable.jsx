import { useMemo, useState } from 'react'

const COLUMNS = [
  { key: 'date', label: 'Date', numeric: false },
  { key: 'yearLabel', label: 'Year', numeric: false },
  { key: 'monthName', label: 'Month', numeric: false },
  { key: 'quarter', label: 'Quarter', numeric: false },
  { key: 'site', label: 'Site', numeric: false },
  { key: 'treatment', label: 'Treatment', numeric: false },
  { key: 'Growth_mm', label: 'Growth (mm)', numeric: true },
  { key: 'Temperature_C', label: 'Temp (°C)', numeric: true },
  { key: 'Survival_percent', label: 'Survival (%)', numeric: true },
]

const PAGE_SIZE = 25

export default function DataTable({ rows }) {
  const [sortKey, setSortKey] = useState('date')
  const [sortDir, setSortDir] = useState('asc')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.site.toLowerCase().includes(q) ||
        r.treatment.toLowerCase().includes(q) ||
        r.yearLabel.toLowerCase().includes(q) ||
        r.monthName.toLowerCase().includes(q) ||
        r.quarter.toLowerCase().includes(q)
    )
  }, [rows, query])

  const sorted = useMemo(() => {
    const col = COLUMNS.find((c) => c.key === sortKey)
    const copy = [...filtered]
    copy.sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (col?.numeric) {
        av = Number(av)
        bv = Number(bv)
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return copy
  }, [filtered, sortKey, sortDir])

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const pageRows = sorted.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const onSort = (key) => {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(0)
  }

  return (
    <section className="chart-panel card">
      <div className="chart-header">
        <h2>Monitoring Records</h2>
        <input
          className="table-search"
          type="search"
          placeholder="Filter by site, treatment, year…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setPage(0)
          }}
          aria-label="Filter table"
        />
      </div>
      <p className="chart-caption">
        {sorted.length.toLocaleString()} record
        {sorted.length === 1 ? '' : 's'} match the current filters. Click a column
        header to sort.
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  onClick={() => onSort(col.key)}
                  className={`${col.numeric ? 'numeric' : ''} ${
                    sortKey === col.key ? 'sorted' : ''
                  }`}
                  aria-sort={
                    sortKey === col.key
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : 'none'
                  }
                >
                  {col.label}
                  {sortKey === col.key && (
                    <span className="sort-arrow">{sortDir === 'asc' ? ' ▲' : ' ▼'}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((r) => (
              <tr key={r.id}>
                <td>{r.date}</td>
                <td>{r.yearLabel}</td>
                <td>{r.monthName}</td>
                <td>{r.quarter}</td>
                <td>{r.site}</td>
                <td>{r.treatment}</td>
                <td className="numeric">{r.Growth_mm}</td>
                <td className="numeric">{r.Temperature_C}</td>
                <td className="numeric">{r.Survival_percent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <button onClick={() => setPage(safePage - 1)} disabled={safePage === 0}>
          ‹ Prev
        </button>
        <span>
          Page {safePage + 1} of {pageCount}
        </span>
        <button
          onClick={() => setPage(safePage + 1)}
          disabled={safePage >= pageCount - 1}
        >
          Next ›
        </button>
      </div>
    </section>
  )
}
