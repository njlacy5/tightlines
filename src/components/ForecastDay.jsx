import { useState } from 'react'
import { callClaude, parseJSON, buildForecastPrompt } from '../utils'

export default function ForecastDay({ day, inputs, isBestBass, isBestCat }) {
  const [open, setOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState(null)

  const toggle = async () => {
    if (open) { setOpen(false); return }
    setOpen(true)
    if (!detail && !err) {
      setLoading(true)
      try {
        const raw = await callClaude(buildForecastPrompt({ ...day, ...inputs }), 600)
        setDetail(parseJSON(raw))
      } catch (e) {
        setErr(e.message)
      }
      setLoading(false)
    }
  }

  const Tags = ({ baits }) => (
    <div className="tag-row" style={{ marginTop: 5 }}>
      {(baits || []).map((b, i) => (
        <span key={i} className={`tag${b.type === 'secondary' ? ' sec' : ''}`}>{b.name}</span>
      ))}
    </div>
  )

  return (
    <div className={`fday${open ? ' open' : ''}`} onClick={toggle}>
      <div className="fday-top">
        <div className="fday-left">
          <div className="fday-dow">{day.dow}</div>
          <div className="fday-date">{day.dl}</div>
          <div className="fday-badges">
            {isBestBass && <span className="best-badge">🏆 Best Bass</span>}
            {isBestCat && <span className="best-badge cat">🏆 Best Cats</span>}
          </div>
        </div>
        <div className="fday-scores">
          <div className="fscore" style={{ background: '#3a5a3c' }}>
            {day.bassScore}
            <span className="fscore-lbl">Bass</span>
          </div>
          <div className="fscore" style={{ background: '#2c6e7f' }}>
            {day.catScore}
            <span className="fscore-lbl">Cats</span>
          </div>
        </div>
      </div>

      <div className="bar">
        <div className="bar-fill" style={{ width: `${day.bassScore * 10}%`, background: '#3a5a3c' }} />
      </div>
      <div className="bar">
        <div className="bar-fill" style={{ width: `${day.catScore * 10}%`, background: '#2c6e7f' }} />
      </div>

      <div className="fday-chips">
        <span className="fchip">🌡 {day.airHigh}°/{day.airLow}°</span>
        <span className="fchip">💧~{day.wt}°F</span>
        <span className="fchip">💨{day.wind}mph {day.windD}</span>
        <span className="fchip">{day.precip > 0.1 ? `🌧 ${day.precip.toFixed(1)}"` : '☀ Dry'}</span>
        <span className="fchip">{day.moon.emoji} {day.moon.name}</span>
        <span className="fchip">P:{day.pt}</span>
      </div>

      <div className="fday-hint">tap for AI detail ▾</div>

      {open && (
        <div className="fday-detail">
          {loading && (
            <div className="det-loading">
              <div className="spinner-sm" />
              <span>Generating AI forecast...</span>
            </div>
          )}
          {err && <div style={{ color: '#9e3a1a', fontSize: '0.78rem' }}>⚠ {err}</div>}
          {detail && (
            <>
              <div className="det-section">
                <div className="det-label">Best Windows</div>
                <div className="det-text">{detail.windows}</div>
              </div>
              <div className="det-section">
                <div className="det-label">🐟 Bass — Where &amp; How</div>
                <div className="det-text">{detail.bassWhere}</div>
                <Tags baits={detail.bassBaits} />
              </div>
              <div className="det-section">
                <div className="det-label">🐈 Catfish — Where &amp; How</div>
                <div className="det-text">{detail.catWhere}</div>
                <Tags baits={detail.catBaits} />
              </div>
              <div className="det-section">
                <div className="det-label">Key Factor</div>
                <div className="det-text">{detail.keyFactor}</div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
