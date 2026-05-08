// ── WEATHER HELPERS ──
export const windDir = d =>
  ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(d/22.5)%16]

export const wxDesc = c =>
  c===0?'Clear sky':c<=2?'Partly cloudy':c===3?'Overcast':
  c<=49?'Foggy':c<=67?'Rain':c<=77?'Snow':c<=82?'Rain showers':
  c<=99?'Thunderstorms':'Mixed'

export const getSeason = m =>
  m<=1||m===11?'winter':m<=4?'spring':m<=7?'summer':'fall'

export const estWaterTemp = (airF, month) => {
  const base = [42,44,50,58,66,74,78,79,75,65,54,44][month] || 65
  return Math.round(base * 0.7 + airF * 0.3)
}

export function moonPhase(date) {
  const p = (((date - new Date('2000-01-06')) / 86400000) % 29.53059 + 29.53059) % 29.53059
  if (p < 1.85)  return { name: 'New Moon',        emoji: '🌑', solunar: 'excellent' }
  if (p < 7.38)  return { name: 'Waxing Crescent',  emoji: '🌒', solunar: 'good'      }
  if (p < 9.22)  return { name: 'First Quarter',    emoji: '🌓', solunar: 'fair'      }
  if (p < 14.77) return { name: 'Waxing Gibbous',   emoji: '🌔', solunar: 'good'      }
  if (p < 16.61) return { name: 'Full Moon',        emoji: '🌕', solunar: 'excellent' }
  if (p < 22.15) return { name: 'Waning Gibbous',   emoji: '🌖', solunar: 'good'      }
  if (p < 23.99) return { name: 'Last Quarter',     emoji: '🌗', solunar: 'fair'      }
  return           { name: 'Waning Crescent',  emoji: '🌘', solunar: 'good'      }
}

export function pressureTrend(daily) {
  if (!daily || daily.surface_pressure_max.length < 2) return 'steady'
  const d = daily.surface_pressure_max[0] - daily.surface_pressure_max[1]
  return d > 1.5 ? 'rising' : d < -1.5 ? 'falling' : 'steady'
}

// ── SCORING ──
export function scoreBass({ wt, pt, wind, precip, moon, month }) {
  let s = 5
  if (wt >= 62 && wt <= 78) s += 2; else if (wt >= 52) s += 1; else if (wt < 44 || wt > 86) s -= 2
  if (pt === 'rising') s += 1; else if (pt === 'falling') s -= 1
  if (moon.solunar === 'excellent') s += 1; else if (moon.solunar === 'fair') s -= 0.5
  if (precip > 0.6) s -= 1
  if (wind < 10) s += 0.5; else if (wind > 22) s -= 1
  if (month >= 3 && month <= 5) s += 1
  return Math.max(1, Math.min(10, Math.round(s)))
}

export function scoreCat({ wt, pt, precip, moon, month }) {
  let s = 5
  if (wt >= 65 && wt <= 84) s += 2; else if (wt >= 55) s += 1; else if (wt < 45) s -= 2
  if (moon.solunar === 'excellent') s += 1.5; else if (moon.solunar === 'fair') s -= 0.5
  if (precip > 0.05 && precip < 1) s += 0.5
  if (month >= 5 && month <= 8) s += 0.5
  if (pt !== 'steady') s += 0.5
  return Math.max(1, Math.min(10, Math.round(s)))
}

// ── API ──
export async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,surface_pressure,weather_code,cloud_cover,precipitation` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant,surface_pressure_max,surface_pressure_min,weather_code` +
    `&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&forecast_days=10`
  const r = await fetch(url)
  if (!r.ok) throw new Error('Weather fetch failed (' + r.status + ')')
  return r.json()
}

export async function callClaude(prompt, maxTokens = 800) {
  const r = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }]
    })
  })
  if (!r.ok) {
    const e = await r.json().catch(() => ({}))
    throw new Error(e.error?.message || 'API error ' + r.status)
  }
  const data = await r.json()
  return data.content.filter(b => b.type === 'text').map(b => b.text).join('').trim()
}

export function parseJSON(raw) {
  return JSON.parse(raw.replace(/^```json?\n?/i,'').replace(/\n?```$/,'').trim())
}

// ── PROMPTS ──
export function buildTodayPrompt(d) {
  return `You are an expert bass and channel catfish fishing guide for small ponds in Northern Virginia / Mid-Atlantic.

CONDITIONS: ${new Date().toDateString()} (${d.season})
Air: ${d.airTemp}°F | Water: ${d.waterTemp}°F | Wind: ${d.windSpd} mph ${d.windD}
Pressure: ${d.pressInHg}" ${d.pt} | Cloud: ${d.cloud}% | Humidity: ${d.humidity}%
Precip: ${d.precip.toFixed(2)}" | Sky: ${d.wxD} | Moon: ${d.moon.name} ${d.moon.emoji} (solunar: ${d.moon.solunar})
Water body: ${d.waterType} | Clarity: ${d.clarity} | Cover: ${d.cover}

Return JSON ONLY (no markdown, no explanation):
{"bassScore":number,"bassVerdict":"string","bassActivity":"string","bassTimes":["string","string"],"bassWhere":"string","bassBaits":[{"name":"string","type":"primary or secondary"}],"bassTips":"string","catScore":number,"catVerdict":"string","catActivity":"string","catTimes":["string","string"],"catWhere":"string","catBaits":[{"name":"string","type":"primary or secondary"}],"catSetup":"string","summary":"string"}

Be very specific on WHERE: compass direction, depth, structure type. Factor wind for warmest/oxygenated shoreline. Keep all strings concise.`
}

export function buildForecastPrompt(d) {
  return `You are a bass/catfish fishing guide for a small pond in Northern Virginia.

Forecast: ${d.dow} (${d.daysOut === 0 ? 'today' : d.daysOut === 1 ? 'tomorrow' : d.daysOut + ' days out'})
Air: ${d.airHigh}°/${d.airLow}°F | Water est: ${d.wt}°F | Wind: ${d.wind} mph ${d.windD}
Pressure: ~${d.pHigh}" ${d.pt} | Precip: ${d.precip.toFixed(2)}" | ${d.wxD}
Moon: ${d.moon.name} ${d.moon.emoji} (solunar: ${d.moon.solunar}) | Season: ${d.season}
Water: ${d.waterType} | Clarity: ${d.clarity} | Cover: ${d.cover}
${d.daysOut > 5 ? 'Note: longer-range forecast — treat as general outlook.' : ''}

Return JSON ONLY (no markdown):
{"windows":"string","bassWhere":"string","bassBaits":[{"name":"string","type":"primary or secondary"}],"catWhere":"string","catBaits":[{"name":"string","type":"primary or secondary"}],"keyFactor":"string"}`
}
