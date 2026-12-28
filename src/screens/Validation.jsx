import StatusBadge from '../components/StatusBadge.jsx';
import StateMessage from '../components/StateMessage.jsx';

export default function Validation({ vm }) {
  return (
    <section className="scr" aria-label="AI validation">
      <div className="hd">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h1>AI Validation</h1>
            <span className="ai">Simulated AI</span>
          </div>
          <span className="sub num">{vm.sum}</span>
        </div>
        <div className="segs">
          {vm.view.map((t, idx) => (
            <button key={t.id ?? idx} type="button" className={t.cls} aria-pressed={t.on} onClick={t.pick}>
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="tabs">
        {vm.types.map((t, idx) => (
          <button key={t.id ?? idx} type="button" className={t.cls} aria-pressed={t.on} onClick={t.pick}>
            {t.label}
            <span className="num" style={{ fontWeight: 400 }}>
              {t.c}
            </span>
          </button>
        ))}
      </div>
      {vm.none && (
        <div className="card">
          <StateMessage kind="done" title={vm.et} body={vm.eb} />
        </div>
      )}
      {vm.has && (
        <div className={vm.cls}>
          <div className="card ll" style={{ overflow: 'hidden' }}>
            {vm.rows.map((r, idx) => (
              <button key={r.id ?? idx} type="button" className={r.cls} onClick={r.pick}>
                <span className="md5" style={{ gridColumn: '1 / -1' }}>
                  {r.title}
                </span>
                <span className="sub sm ell">{r.meta}</span>
                <span className="sm num">{r.amt}</span>
                <span style={{ gridColumn: '1 / -1', marginTop: '4px' }}>
                  <StatusBadge status={r.risk} />
                </span>
              </button>
            ))}
          </div>
          <div className="dd">
            <button type="button" className="btn back" style={{ marginBottom: '14px' }} onClick={vm.back}>
              All issues
            </button>
            {vm.d && (
              <div className="card">
                <div
                  className="pad"
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px', paddingTop: '24px' }}
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', alignItems: 'center' }}>
                    <StatusBadge status={vm.d.risk} />
                    <span className="sub sm">{vm.d.type}</span>
                  </div>
                  <h2
                    style={{
                      fontSize: '19px',
                      lineHeight: 1.3,
                      fontWeight: 600,
                      letterSpacing: '-.01em',
                      textWrap: 'balance',
                    }}
                  >
                    {vm.d.title}
                  </h2>
                  <p style={{ maxWidth: '66ch', textWrap: 'pretty' }}>{vm.d.why}</p>
                </div>
                <div
                  className="scx"
                  style={{ borderTop: '1px solid #E9ECF3', borderBottom: '1px solid #E9ECF3' }}
                >
                  <table className="t num" style={{ minWidth: '420px' }}>
                    <thead>
                      <tr>
                        <th scope="col" style={{ width: '28%' }}>
                          Field
                        </th>
                        <th scope="col" style={{ width: '36%' }}>
                          {vm.d.h1}
                        </th>
                        <th scope="col" style={{ width: '36%' }}>
                          {vm.d.h2}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {vm.d.ev.map((e, idx) => (
                        <tr key={e.id ?? idx}>
                          <th scope="row" style={{ fontSize: '14px' }}>
                            {e.k}
                          </th>
                          <td className="md5">{e.a}</td>
                          <td className="md5">{e.b}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {vm.d.open && (
                  <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <h3 className="b">Recommended action</h3>
                      <p style={{ maxWidth: '66ch', textWrap: 'pretty' }}>{vm.d.rec}</p>
                    </div>
                    <div className="full" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                      <button type="button" className={vm.d.main} onClick={vm.d.go}>
                        {vm.d.al}
                      </button>
                      <button type="button" className="btn" onClick={vm.d.goAlt}>
                        {vm.d.alt}
                      </button>
                    </div>
                  </div>
                )}
                {vm.d.shut && (
                  <div className="pad" style={{ display: 'flex', gap: '12px' }}>
                    <span className="tk done" style={{ marginTop: '2px' }} />
                    <div>
                      <div className="md5">{vm.d.how}</div>
                      {vm.d.hasNote && <div className="sub">{vm.d.note}</div>}
                      <div className="sub sm">Resolved by Elena Marchetti</div>
                    </div>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px 20px',
                    padding: '14px 22px',
                    borderTop: '1px solid #E9ECF3',
                    background: '#FAFBFD',
                    borderRadius: '0 0 10px 10px',
                  }}
                >
                  <div className="num">
                    <div className="md5">
                      {vm.d.supplier}, {vm.d.total}
                    </div>
                    <div className="sub sm">
                      {vm.d.inv}, due date: {vm.d.due}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn" onClick={vm.d.peek}>
                      Preview
                    </button>
                    <button type="button" className="btn" onClick={vm.d.view}>
                      Open invoice
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
