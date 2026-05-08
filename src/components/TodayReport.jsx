export default function TodayReport({ report, condItems, weatherNote }) {
  if (!report) return null

  const Tags = ({ baits }) => (
    <div className="tag-row">
      {(baits || []).map((b, i) => (
        <span key={i} className={`tag${b.type === 'secondary' ? ' sec' : ''}`}>{b.name}</span>
      ))}
    </div>
  )

  const Chips = ({ times }) => (
    <div className="chip-row">
      {(times || []).map((t, i) => <span key={i} className="chip">{t}</span>)}
    </div>
  )

  return (
    <>
      <div className="card">
        <div className="card-title">🌤️ Live Conditions</div>
        <div className="warn-box">📡 {weatherNote}</div>
        <div className="cond-grid">
          {condItems.map((x, i) => (
            <div key={i} className="cond-cell">
              <div className="cond-val">{x.v}</div>
              <div className="cond-key">{x.k}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-title">🐟 Today's Fishing Report</div>

        <div className="score-row">
          <div className="score-badge" style={{ background: '#3a5a3c' }}>
            <div className="score-num">{report.bassScore}/10</div>
            <div className="score-lbl">Largemouth Bass</div>
            <div className="score-sub">{report.bassVerdict}</div>
          </div>
          <div className="score-badge" style={{ background: '#2c6e7f' }}>
            <div className="score-num">{report.catScore}/10</div>
            <div className="score-lbl">Channel Catfish</div>
            <div className="score-sub">{report.catVerdict}</div>
          </div>
        </div>

        <div className="fish-section">
          <div className="fish-name">Largemouth Bass <em>{report.bassActivity}</em></div>
          <div className="rec-block">
            <h4>Best Times</h4>
            <Chips times={report.bassTimes} />
          </div>
          <div className="rec-block">
            <h4>Where to Target</h4>
            <p>{report.bassWhere}</p>
          </div>
          <div className="rec-block">
            <h4>Top Baits</h4>
            <Tags baits={report.bassBaits} />
          </div>
          <div className="rec-block">
            <h4>Presentation Tips</h4>
            <p>{report.bassTips}</p>
          </div>
        </div>

        <div className="fish-section cat">
          <div className="fish-name">Channel Catfish <em>{report.catActivity}</em></div>
          <div className="rec-block">
            <h4>Best Times</h4>
            <Chips times={report.catTimes} />
          </div>
          <div className="rec-block">
            <h4>Where to Target</h4>
            <p>{report.catWhere}</p>
          </div>
          <div className="rec-block">
            <h4>Top Baits</h4>
            <Tags baits={report.catBaits} />
          </div>
          <div className="rec-block">
            <h4>Setup Tips</h4>
            <p>{report.catSetup}</p>
          </div>
        </div>

        <div className="divider" />
        <div className="analysis"><p>{report.summary}</p></div>
      </div>
    </>
  )
}
