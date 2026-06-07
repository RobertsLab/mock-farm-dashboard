import { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts'
import { SITES } from '../data/mockShellfishData.js'
import { mean, round, groupBy, finalSurvival, colorScale } from '../utils.js'

const METRIC_OPTIONS = [
  { key: 'growth', label: 'Average growth', unit: 'mm', axis: 'Growth (mm)' },
  { key: 'survival', label: 'Final survival', unit: '%', axis: 'Survival (%)' },
  { key: 'temperature', label: 'Mean temperature', unit: '°C', axis: 'Temperature (°C)' },
]

function buildData(rows, metricKey) {
  const bySite = groupBy(rows, (r) => r.site)
  const data = []
  for (const site of SITES) {
    const g = bySite.get(site)
    if (!g) continue
    let value
    if (metricKey === 'survival') value = round(finalSurvival(g))
    else if (metricKey === 'temperature') value = round(mean(g.map((r) => r.Temperature_C)))
    else value = round(mean(g.map((r) => r.Growth_mm)))
    data.push({ site, value })
  }
  return data
}

export default function SiteComparisonChart({ rows }) {
  const [metricKey, setMetricKey] = useState('growth')
  const metric = METRIC_OPTIONS.find((m) => m.key === metricKey)
  const data = buildData(rows, metricKey)
  const colors = colorScale(SITES)

  return (
    <section className="chart-panel card">
      <div className="chart-header">
        <h2>Site Comparison</h2>
        <div className="toggle-group" role="group" aria-label="Site metric">
          {METRIC_OPTIONS.map((m) => (
            <button
              key={m.key}
              className={metricKey === m.key ? 'active' : ''}
              onClick={() => setMetricKey(m.key)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <p className="chart-caption">
        {metric.label} ({metric.unit}) across sites.
      </p>
      {data.length === 0 ? (
        <p className="empty-state">No data for the current filters.</p>
      ) : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={data} margin={{ top: 8, right: 24, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e6e8eb" />
            <XAxis dataKey="site" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              label={{
                value: metric.axis,
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 12, textAnchor: 'middle' },
              }}
            />
            <Tooltip formatter={(v) => `${v} ${metric.unit}`} />
            <Bar dataKey="value" radius={[2, 2, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.site} fill={colors[entry.site]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
