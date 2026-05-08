import { useState, useCallback } from 'react'
import TodayReport from './components/TodayReport'
import ForecastTab from './components/ForecastTab'
import {
  fetchWeather, callClaude, parseJSON, buildTodayPrompt,
  windDir, wxDesc, getSeason, estWaterTemp, moonPhase, pressureTrend
} from './utils'

export default function App() {
  // Form state
  const [lat, setLat] = useState('')
  const [lon, setLon] = useState('')
  const [waterType, setWaterType] = useState('small pond (2-3 acres)')
  const [clarity, setClarity] = useState('slightly stained')
  const [waterTempInput, setWaterTempInput] = useState('')
  const [cover, setCover] = useState('mixed (docks, laydowns, vegetation)')

  // App state
  const [loading, setLoading] = useState(false)
  const [loadMsg, setLoadMsg] = useState('')
  const [error, setError] = useState('')
  const [locStatus, setLocStatus] = useState('')
  const [weather, setWeather] = useState(null)
  const [report, setReport] = useState(null)
  const [condItems, setCondItems] = useState([])
  const [weatherNote, setWeatherNote] = useState('')
  const [tab, setTab] = useState('today')

  const inputs = { waterType, clarity, waterTempInput, cover }

  const locateMe = () => {
    setLocStatus('Locating...')
    navigator.geolocation.getCurrentPosition(
      pos => {
        setLat(pos.coords.latitude.toFixed(4))
        setLon(pos.coords.longitude.toFixed(4))
        setLocStatus('✓ Location set')
        setTimeout(() => setLocStatus(''), 3000)
      },
      () => setLocStatus('Location unavailable — enter manually.')
    )
  }

  const analyze = useCallback(async () => {
    const latN = parseFloat(lat), lonN = parseFloat(lon)
    if (isNaN(latN) || isNaN(lonN)) {
      setError('Enter valid coordinates or tap Use My Location.')
      return
    }
    setError('')
    setLoading(true)
    setReport(null)
    setWeather(null)

    try {
      setLoadMsg('Fetching live weather...')
      const wx = await fetchWeather(latN, lonN)
      setWeather(wx)

      const c = wx.current, daily = wx.daily
      const now = new Date(), month = now.getMonth()
      const moon = moonPhase(now)
      const pt = pressureTrend(daily)
      const airTemp = Math.round(c.temperature_2m)
      const waterTemp = waterTempInput ? parseInt(waterTempInput) : estWaterTemp(airTemp, month)
      const windSpd = Math.round(c.wind_speed_10m)
      const windD = windDir(c.wind_direction_10m)
      const pressInHg = (c.surface_pressure * 0.02953).toFixed(2)
      const humidity = Math.round(c.relative_humidity_2m)
      const cloud = Math.round(c.cloud_cover)
      const precip = c.precipitation || 0
      const season = getSeason(month)
      const wxD = wxDesc(c.weather_code)

      setWeatherNote(`Live · Open-Meteo · ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · ${wxD}`)
      setCondItems([
        { k: 'Air',     v: airTemp + '°F' },
        { k: 'Water',   v: waterTemp + '°F' + (waterTempInput ? '' : '*') },
        { k: 'Wind',    v: windSpd + ' ' + windD },
        { k: 'Pressure',v: pressInHg + '"' },
        { k: 'Humidity',v: humidity + '%' },
        { k: 'Clouds',  v: cloud + '%' },
        { k: 'Precip',  v: precip.toFixed(2) + '"' },
        { k: 'Moon',    v: moon.emoji + ' ' + moon.name.split(' ').slice(-1)[0] },
      ])

      setLoadMsg('Running AI fishing analysis...')
      const raw = await callClaude(
        buildTodayPrompt({ airTemp, waterTemp, windSpd, windD, pressInHg, pt, humidity, cloud, precip, wxD, moon, season, waterType, clarity, waterTempInput, cover }),
        1000
      )
      const rpt = parseJSON(raw)
      setReport(rpt)
      setTab('today')
    } catch (e) {
      setError('Error: ' + e.message)
    }

    setLoading(false)
  }, [lat, lon, waterType, clarity, waterTempInput, cover])

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <div className="app-logo">Tight <span>Lines</span></div>
          <div className="app-tagline">AI Fishing Intelligence</div>
        </div>
        <div className="app-tagline">Bass &amp;<br />Channel Catfish</div>
      </header>

      <div className="app-body">

        {/* INPUT FORM */}
        <div className="card">
          <div className="card-title">⚙️ Location &amp; Conditions</div>

          <div className="field-row">
            <div className="field">
              <label className="field-label">Latitude</label>
              <input className="field-input" type="number" step="0.0001" placeholder="38.9072"
                value={lat} onChange={e => setLat(e.target.value)} inputMode="decimal" />
            </div>
            <div className="field">
              <label className="field-label">Longitude</label>
              <input className="field-input" type="number" step="0.0001" placeholder="-77.0369"
                value={lon} onChange={e => setLon(e.target.value)} inputMode="decimal" />
            </div>
          </div>

          <div className="field">
            <label className="field-label">Water Body</label>
            <select className="field-input" value={waterType} onChange={e => setWaterType(e.target.value)}>
              <option value="small pond (2-3 acres)">Small Pond (2–3 acres)</option>
              <option value="large pond (5-10 acres)">Large Pond (5–10 acres)</option>
              <option value="small lake">Small Lake</option>
              <option value="large lake or reservoir">Large Lake / Reservoir</option>
              <option value="river or creek">River / Creek</option>
            </select>
          </div>

          <div className="field-row">
            <div className="field">
              <label className="field-label">Water Clarity</label>
              <select className="field-input" value={clarity} onChange={e => setClarity(e.target.value)}>
                <option value="clear">Clear</option>
                <option value="slightly stained">Slightly Stained</option>
                <option value="stained / tannic">Stained / Tannic</option>
                <option value="muddy">Muddy</option>
              </select>
            </div>
            <div className="field">
              <label className="field-label">Water Temp °F</label>
              <input className="field-input" type="number" placeholder="Blank = estimate"
                value={waterTempInput} onChange={e => setWaterTempInput(e.target.value)}
                min="32" max="100" inputMode="numeric" />
            </div>
          </div>

          <div className="field">
            <label className="field-label">Cover / Structure</label>
            <select className="field-input" value={cover} onChange={e => setCover(e.target.value)}>
              <option value="mixed (docks, laydowns, vegetation)">Mixed (docks, laydowns, weeds)</option>
              <option value="heavy vegetation and lily pads">Heavy Vegetation / Lily Pads</option>
              <option value="rocky or hard bottom">Rocky / Hard Bottom</option>
              <option value="laydowns and brush piles">Laydowns &amp; Brush Piles</option>
              <option value="open water with minimal cover">Open Water / Minimal Cover</option>
            </select>
          </div>

          <button className="btn-primary" onClick={analyze} disabled={loading}>
            {loading ? <><div className="spinner-sm" />{loadMsg}</> : '🎣 Analyze Conditions'}
          </button>
          <button className="btn-secondary" onClick={locateMe}>
            📍 Use My Location
          </button>
          {locStatus && (
            <p style={{ fontFamily: "'IBM Plex Mono',monospace", fontSize: '0.64rem', color: '#666', marginTop: 8 }}>
              {locStatus}
            </p>
          )}
        </div>

        {error && <div className="error-box">⚠ {error}</div>}

        {loading && !report && (
          <div className="loading-wrap">
            <div className="spinner" />
            <p className="loading-msg">{loadMsg}</p>
          </div>
        )}

        {/* RESULTS */}
        {weather && report && !loading && (
          <>
            <div className="tab-nav">
              <button className={`tab-btn${tab === 'today' ? ' active' : ''}`} onClick={() => setTab('today')}>
                📋 Today
              </button>
              <button className={`tab-btn${tab === 'forecast' ? ' active' : ''}`} onClick={() => setTab('forecast')}>
                📅 10-Day Forecast
              </button>
            </div>

            {tab === 'today' && (
              <TodayReport report={report} condItems={condItems} weatherNote={weatherNote} />
            )}
            {tab === 'forecast' && (
              <ForecastTab weather={weather} inputs={inputs} />
            )}
          </>
        )}

        <footer>TIGHT LINES v2.0 · Weather: Open-Meteo · AI: Claude · Check local regs 🎣</footer>
      </div>
    </div>
  )
}
