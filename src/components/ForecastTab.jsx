import ForecastDay from './ForecastDay'
import {
  windDir, wxDesc, getSeason, estWaterTemp,
  moonPhase, scoreBass, scoreCat
} from '../utils'

export default function ForecastTab({ weather, inputs }) {
  const daily = weather.daily

  const days = daily.time.map((ds, i) => {
    const date = new Date(ds + 'T12:00:00')
    const month = date.getMonth()
    const airHigh = Math.round(daily.temperature_2m_max[i])
    const airLow = Math.round(daily.temperature_2m_min[i])
    const wt = (i === 0 && inputs.waterTempInput)
      ? parseInt(inputs.waterTempInput)
      : estWaterTemp((airHigh + airLow) / 2, month)
    const wind = Math.round(daily.wind_speed_10m_max[i])
    const windD = windDir(daily.wind_direction_10m_dominant[i])
    const precip = daily.precipitation_sum[i] || 0
    const prevP = i > 0 ? daily.surface_pressure_max[i - 1] : daily.surface_pressure_max[i]
    const pt = daily.surface_pressure_max[i] > prevP + 1.5 ? 'rising'
      : daily.surface_pressure_max[i] < prevP - 1.5 ? 'falling' : 'steady'
    const pHigh = (daily.surface_pressure_max[i] * 0.02953).toFixed(2)
    const moon = moonPhase(date)
    const season = getSeason(month)
    const bassScore = scoreBass({ wt, pt, wind, precip, moon, month })
    const catScore = scoreCat({ wt, pt, precip, moon, month })
    const dow = date.toLocaleDateString('en-US', { weekday: 'short' })
    const dl = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    const daysOut = i
    const wxD = wxDesc(daily.weather_code[i])
    const dobLong = date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    return { i, date, month, season, airHigh, airLow, wt, wind, windD, precip, pt, pHigh, moon, bassScore, catScore, dow, dl, daysOut, wxD, dobLong }
  })

  const bestBassIdx = days.reduce((b, d) => d.bassScore > days[b].bassScore ? d.i : b, 0)
  const bestCatIdx = days.reduce((b, d) => d.catScore > days[b].catScore ? d.i : b, 0)

  return (
    <div className="card">
      <div className="card-title">📅 10-Day Fishing Outlook</div>
      <p style={{ fontSize: '0.74rem', color: '#666', marginBottom: 14, fontFamily: "'IBM Plex Mono',monospace", lineHeight: 1.5 }}>
        Scores 1–10 based on weather, pressure &amp; moon. <strong style={{ color: '#3a5a3c' }}>Tap any day</strong> for AI detail.
      </p>
      <div className="forecast-list">
        {days.map(d => (
          <ForecastDay
            key={d.i}
            day={d}
            inputs={inputs}
            isBestBass={d.i === bestBassIdx}
            isBestCat={d.i === bestCatIdx}
          />
        ))}
      </div>
    </div>
  )
}
