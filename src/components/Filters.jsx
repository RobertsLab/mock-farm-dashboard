import { SITES, TREATMENTS, YEARS, METRICS } from '../data/mockShellfishData.js'

// Reusable labelled <select> control.
function Select({ id, label, value, onChange, children }) {
  return (
    <div className="filter-control">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
    </div>
  )
}

export default function Filters({ filters, setFilters }) {
  const update = (key) => (value) =>
    setFilters((prev) => ({ ...prev, [key]: value }))

  return (
    <section className="filters card" aria-label="Dashboard filters">
      <Select id="site-filter" label="Site" value={filters.site} onChange={update('site')}>
        <option value="All">All Sites</option>
        {SITES.map((site) => (
          <option key={site} value={site}>
            {site}
          </option>
        ))}
      </Select>

      <Select
        id="treatment-filter"
        label="Treatment"
        value={filters.treatment}
        onChange={update('treatment')}
      >
        <option value="All">All Treatments</option>
        {TREATMENTS.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </Select>

      <Select
        id="metric-filter"
        label="Metric"
        value={filters.metric}
        onChange={update('metric')}
      >
        {METRICS.map((m) => (
          <option key={m.key} value={m.key}>
            {m.label} ({m.unit})
          </option>
        ))}
      </Select>

      <Select id="year-filter" label="Year" value={filters.year} onChange={update('year')}>
        <option value="All">All Years</option>
        {YEARS.map((y) => (
          <option key={y} value={String(y)}>
            Year {y}
          </option>
        ))}
      </Select>
    </section>
  )
}
