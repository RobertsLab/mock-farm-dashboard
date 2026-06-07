import { useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { SITES, TREATMENTS } from '../data/mockShellfishData.js'
import { mean, round, groupBy, finalSurvival, colorScale } from '../utils.js'

// Grouped bar chart: one group per site, one bar per treatment.
function buildData(rows, metric) {
  const treatments = [...new Set(rows.map((r) => r.treatment))].sort(
    (a, b) => TREATMENTS.indexOf(a) - TREATMENTS.indexOf(b)
  )
  const bySite = groupBy(rows, (r) => r.site)
  const data = []
  for (const site of SITES) {
    const siteRows = bySite.get(site)
    if (!siteRows) continue
    const row = { site }
    const byTreatment = groupBy(siteRows, (r) => r.treatment)
    for (const t of treatments) {
      const g = byTreatment.get(t)
      if (!g) {
        row[t] = null
      } else if (metric === 'survival') {
        row[t] = round(finalSurvival(g))
      } else {
        row[t] = round(mean(g.map((r) => r.Growth_mm)))
      }
    }
    data.push(row)
  }
  return { data, treatments }
}

export default function TreatmentComparisonChart({ rows }) {
  const [metric, setMetric] = useState('survival') // 'survival' | 'growth'
  const { data, treatments } = buildData(rows, metric)
  const colors = colorScale(treatments)
  const unit = metric === 'survival' ? '%' : 'mm'
  const title =
    metric === 'survival'
      ? 'Final Survival by Treatment and Site'
      : 'Mean Growth by Treatment and Site'

  return (
    <section className="chart-panel card">
      <div className="chart-header">
        <h2>Treatment Comparison</h2>
        <div className="toggle-group" role="group" aria-label="Treatment metric">
          <button
            className={metric === 'survival' ? 'active' : ''}
            onClick={() => setMetric('survival')}
          >
            Final survival
          </button>
          <button
            className={metric === 'growth' ? 'active' : ''}
            onClick={() => setMetric('growth')}
          >
            Mean growth
          </button>
        </div>
      </div>
      <p className="chart-caption">{title}</p>
      {data.length === 0 ? (
        <p className="empty-state">No data for the current filters.</p>
      ) : (
        <ResponsiveContainer width="100%" height={340}>
          <BarChart data={data} margin={{ top: 8, right: 24, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e6e8eb" />
            <XAxis dataKey="site" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 11 }}
              label={{
                value: metric === 'survival' ? 'Survival (%)' : 'Growth (mm)',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 12, textAnchor: 'middle' },
              }}
            />
            <Tooltip formatter={(v) => (v === null ? '—' : `${v} ${unit}`)} />
            <Legend />
            {treatments.map((t) => (
              <Bar key={t} dataKey={t} fill={colors[t]} radius={[2, 2, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
