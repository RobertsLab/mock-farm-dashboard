import { mean, round, groupBy, finalSurvival } from '../utils.js'

function Card({ label, value, unit, sub }) {
  return (
    <div className="summary-card card">
      <div className="summary-label">{label}</div>
      <div className="summary-value">
        {value === null || value === undefined ? (
          <span className="summary-empty">—</span>
        ) : (
          <>
            {value}
            {unit && <span className="summary-unit"> {unit}</span>}
          </>
        )}
      </div>
      {sub && <div className="summary-sub">{sub}</div>}
    </div>
  )
}

export default function SummaryCards({ rows }) {
  const meanGrowth = round(mean(rows.map((r) => r.Growth_mm)))
  const meanTemp = round(mean(rows.map((r) => r.Temperature_C)))
  const finalSurv = round(finalSurvival(rows))

  // Best-performing treatment = highest final survival across the filtered rows.
  let bestTreatment = null
  let bestTreatmentValue = -Infinity
  for (const [treatment, group] of groupBy(rows, (r) => r.treatment)) {
    const fs = finalSurvival(group)
    if (fs !== null && fs > bestTreatmentValue) {
      bestTreatmentValue = fs
      bestTreatment = treatment
    }
  }

  // Highest-survival site across the filtered rows.
  let bestSite = null
  let bestSiteValue = -Infinity
  for (const [site, group] of groupBy(rows, (r) => r.site)) {
    const fs = finalSurvival(group)
    if (fs !== null && fs > bestSiteValue) {
      bestSiteValue = fs
      bestSite = site
    }
  }

  return (
    <section className="summary-grid" aria-label="Summary statistics">
      <Card label="Mean Growth" value={meanGrowth} unit="mm" />
      <Card label="Mean Temperature" value={meanTemp} unit="°C" />
      <Card label="Final Survival" value={finalSurv} unit="%" />
      <Card
        label="Best Treatment"
        value={bestTreatment}
        sub={
          bestTreatment ? `${round(bestTreatmentValue)}% final survival` : null
        }
      />
      <Card
        label="Highest-Survival Site"
        value={bestSite}
        sub={bestSite ? `${round(bestSiteValue)}% final survival` : null}
      />
    </section>
  )
}
