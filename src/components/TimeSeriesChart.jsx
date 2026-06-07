import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { METRICS } from '../data/mockShellfishData.js'
import { mean, round, groupBy, colorScale } from '../utils.js'

// Builds one row per time point, with one column per series (site or treatment)
// depending on what the user has filtered to.
function buildSeries(rows, metricKey) {
  // Decide how to split the lines: if a single site is selected, compare
  // treatments; otherwise compare sites.
  const sites = [...new Set(rows.map((r) => r.site))]
  const splitByTreatment = sites.length === 1
  const seriesKeyFn = (r) => (splitByTreatment ? r.treatment : r.site)
  const seriesNames = [...new Set(rows.map(seriesKeyFn))].sort()

  // Group rows by date, then average the metric per series at that date.
  const byDate = groupBy(rows, (r) => r.date)
  const points = []
  for (const [date, group] of byDate) {
    const point = { date, label: group[0].monthName + ' Y' + group[0].year }
    const bySeries = groupBy(group, seriesKeyFn)
    for (const name of seriesNames) {
      const g = bySeries.get(name)
      point[name] = g ? round(mean(g.map((r) => r[metricKey]))) : null
    }
    points.push(point)
  }
  points.sort((a, b) => (a.date < b.date ? -1 : 1))
  return { points, seriesNames, splitByTreatment }
}

export default function TimeSeriesChart({ rows, metricKey }) {
  const metric = METRICS.find((m) => m.key === metricKey)
  const { points, seriesNames, splitByTreatment } = buildSeries(rows, metricKey)
  const colors = colorScale(seriesNames)

  return (
    <section className="chart-panel card">
      <h2>{metric.label} Over Time</h2>
      <p className="chart-caption">
        {metric.label} ({metric.shortUnit}) by{' '}
        {splitByTreatment ? 'treatment' : 'site'}, monthly time points.
      </p>
      {points.length === 0 ? (
        <p className="empty-state">No data for the current filters.</p>
      ) : (
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={points} margin={{ top: 8, right: 24, bottom: 8, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e6e8eb" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
              minTickGap={24}
            />
            <YAxis
              tick={{ fontSize: 11 }}
              label={{
                value: `${metric.label} (${metric.unit})`,
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 12, textAnchor: 'middle' },
              }}
            />
            <Tooltip formatter={(v) => (v === null ? '—' : `${v} ${metric.unit}`)} />
            <Legend />
            {seriesNames.map((name) => (
              <Line
                key={name}
                type="monotone"
                dataKey={name}
                stroke={colors[name]}
                strokeWidth={2}
                dot={false}
                connectNulls
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}
