import { useMemo, useState } from 'react'
import shellfishData from './data/mockShellfishData.js'
import { applyFilters } from './utils.js'
import Header from './components/Header.jsx'
import Filters from './components/Filters.jsx'
import SummaryCards from './components/SummaryCards.jsx'
import TimeSeriesChart from './components/TimeSeriesChart.jsx'
import TreatmentComparisonChart from './components/TreatmentComparisonChart.jsx'
import SiteComparisonChart from './components/SiteComparisonChart.jsx'
import DataTable from './components/DataTable.jsx'

const DEFAULT_FILTERS = {
  site: 'All',
  treatment: 'All',
  metric: 'Growth_mm',
  year: 'All',
}

export default function App() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  const filteredRows = useMemo(
    () => applyFilters(shellfishData, filters),
    [filters]
  )

  return (
    <div className="app">
      <Header />
      <main className="app-main">
        <Filters filters={filters} setFilters={setFilters} />
        <SummaryCards rows={filteredRows} />
        <TimeSeriesChart rows={filteredRows} metricKey={filters.metric} />
        <div className="chart-row">
          <TreatmentComparisonChart rows={filteredRows} />
          <SiteComparisonChart rows={filteredRows} />
        </div>
        <DataTable rows={filteredRows} />
      </main>
      <footer className="app-footer">
        <p>
          Shellfish Farm Outplant Dashboard · {shellfishData.length.toLocaleString()}{' '}
          simulated monthly records · Built with React, Vite &amp; Recharts.
        </p>
        <p className="footer-note">All data are simulated for demonstration only.</p>
      </footer>
    </div>
  )
}
