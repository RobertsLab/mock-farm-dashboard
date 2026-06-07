// ---------------------------------------------------------------------------
// Mock shellfish farm outplant monitoring data
//
// ALL DATA ARE SIMULATED for demonstration purposes only. They are generated
// deterministically (seeded pseudo-random noise) so the dashboard renders the
// same values on every load, while still showing realistic biological and
// seasonal patterns.
//
// Design of the simulated patterns:
//   - Growth (shell height, mm) generally increases over time.
//   - Survival (%) generally declines over time.
//   - Temperature (deg C) follows a seasonal sine wave.
//   - Sites differ in baseline temperature, growth, and survival stability.
//   - Priming treatments shift survival and growth in biologically plausible
//     directions (e.g. heat priming improves warm-period survival).
// ---------------------------------------------------------------------------

export const SITES = ['Baywater', 'Sequim Bay', 'Goose Point', 'Westcott']

export const TREATMENTS = [
  'Control',
  'Heat primed',
  'Freshwater primed',
  'Immune primed',
  'Combined stress primed',
]

export const YEARS = [1, 2, 3, 4]

export const METRICS = [
  { key: 'Growth_mm', label: 'Growth', unit: 'mm', shortUnit: 'mm shell height' },
  { key: 'Temperature_C', label: 'Temperature', unit: '°C', shortUnit: '°C' },
  { key: 'Survival_percent', label: 'Survival', unit: '%', shortUnit: '%' },
]

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

// Deterministic pseudo-random generator (mulberry32) so the dataset is stable.
function makeRng(seed) {
  let a = seed
  return function rng() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Per-site characteristics (baseline temperature offset, seasonal amplitude,
// growth multiplier, and survival decline rate / variability).
const SITE_PROFILE = {
  Baywater: { tempBase: 13.5, tempAmp: 6.5, growthMult: 1.18, survivalDecline: 0.9, noise: 0.6 },
  'Sequim Bay': { tempBase: 11.5, tempAmp: 4.5, growthMult: 1.0, survivalDecline: 0.65, noise: 0.4 },
  'Goose Point': { tempBase: 12.5, tempAmp: 7.5, growthMult: 1.02, survivalDecline: 1.15, noise: 1.0 },
  Westcott: { tempBase: 10.0, tempAmp: 4.0, growthMult: 0.92, survivalDecline: 0.8, noise: 0.5 },
}

// Per-treatment effects, expressed as multiplicative / additive modifiers.
//   growthMult     - scales monthly growth increment
//   survivalBonus  - additive survival points retained vs. control over time
//   heatProtection - extra survival retained during warm months (temp > 16 C)
const TREATMENT_PROFILE = {
  Control: { growthMult: 1.0, survivalBonus: 0, heatProtection: 0 },
  'Heat primed': { growthMult: 0.99, survivalBonus: 3, heatProtection: 6 },
  'Freshwater primed': { growthMult: 1.0, survivalBonus: 4, heatProtection: 1 },
  'Immune primed': { growthMult: 0.93, survivalBonus: 7, heatProtection: 2 },
  'Combined stress primed': { growthMult: 0.9, survivalBonus: 9, heatProtection: 4 },
}

function round(value, decimals = 1) {
  const f = Math.pow(10, decimals)
  return Math.round(value * f) / f
}

// Generate one flat array of monthly records across every site, treatment,
// year, and month.
function generateRecords() {
  const records = []
  let id = 0

  SITES.forEach((site, siteIndex) => {
    const sp = SITE_PROFILE[site]

    TREATMENTS.forEach((treatment, treatmentIndex) => {
      const tp = TREATMENT_PROFILE[treatment]
      const rng = makeRng((siteIndex + 1) * 1000 + (treatmentIndex + 1) * 100)

      // Each cohort is outplanted at a small initial size and tracked monthly.
      let shellHeight = 12 + rng() * 3 // ~12-15 mm at outplant
      let survival = 100

      YEARS.forEach((year) => {
        for (let month = 0; month < 12; month++) {
          // Months elapsed since the start of monitoring (0..47).
          const monthsElapsed = (year - 1) * 12 + month

          // --- Temperature: seasonal sine wave (peak ~ Aug) + site profile ---
          const seasonal = Math.sin(((month - 3) / 12) * 2 * Math.PI)
          const temperature =
            sp.tempBase + sp.tempAmp * seasonal + (rng() - 0.5) * 2 * sp.noise

          // --- Growth: monthly increment, faster in warm months, slows as
          //     animals mature; scaled by site and treatment. ---
          const warmthFactor = 0.6 + 0.4 * Math.max(0, seasonal + 0.5)
          const maturityFactor = Math.max(0.35, 1 - monthsElapsed / 70)
          const increment =
            1.7 * sp.growthMult * tp.growthMult * warmthFactor * maturityFactor +
            (rng() - 0.5) * 0.4
          shellHeight += Math.max(0, increment)

          // --- Survival: gradual monthly decline, steeper during warm months,
          //     partially offset by priming treatments. ---
          const baseLoss = sp.survivalDecline * (0.35 + 0.25 * rng())
          const heatStress = temperature > 16 ? (temperature - 16) * 0.45 : 0
          const heatRelief = temperature > 16 ? tp.heatProtection * 0.18 : 0
          const treatmentRelief = tp.survivalBonus * 0.04
          const monthlyLoss = Math.max(
            0,
            baseLoss + heatStress - heatRelief - treatmentRelief
          )
          survival = Math.max(0, survival - monthlyLoss)

          const monthIndex = month + 1
          const quarter = Math.floor(month / 3) + 1
          // Anchor the mock timeline to calendar years 2021-2024.
          const calendarYear = 2020 + year
          const date = `${calendarYear}-${String(monthIndex).padStart(2, '0')}-15`

          records.push({
            id: id++,
            date,
            year,
            yearLabel: `Year ${year}`,
            month: monthIndex,
            monthName: MONTH_NAMES[month],
            quarter: `Q${quarter}`,
            site,
            treatment,
            Growth_mm: round(shellHeight, 1),
            Temperature_C: round(temperature, 1),
            Survival_percent: round(survival, 1),
          })
        }
      })
    })
  })

  return records
}

export const shellfishData = generateRecords()

export default shellfishData
