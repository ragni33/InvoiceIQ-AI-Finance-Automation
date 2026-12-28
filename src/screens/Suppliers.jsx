import StatusBadge from '../components/StatusBadge.jsx';
import StateMessage from '../components/StateMessage.jsx';

export default function Suppliers({ vm }) {
  return (
    <section className="scr" aria-label="Suppliers">
      <div className="hd">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <h1>Suppliers</h1>
          <span className="sub num">{vm.sum}</span>
        </div>
        <span className="est">Demonstration data</span>
      </div>
      <div className={vm.cls}>
        <div className="card ll" style={{ overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #E9ECF3' }}>
            <input
              className="inp"
              type="search"
              aria-label="Find a supplier"
              placeholder="Name, city or category"
              value={vm.text}
              onChange={vm.onText}
            />
          </div>
          {vm.rows.map((r, idx) => (
            <button
              key={r.id ?? idx}
              type="button"
              className={r.cls}
              style={{ gridTemplateColumns: '34px minmax(0,1fr) auto', alignItems: 'center' }}
              onClick={r.pick}
            >
              <span
                aria-hidden="true"
                style={{
                  gridRow: '1 / 3',
                  display: 'grid',
                  placeItems: 'center',
                  width: '34px',
                  height: '34px',
                  borderRadius: r.shape,
                  background: r.ink,
                  color: '#fff',
                  fontWeight: 600,
                }}
              >
                {r.mark}
              </span>
              <span className="md5 ell">{r.title}</span>
              <span className="num sm">{r.amt}</span>
              <span className="sub sm">{r.meta}</span>
            </button>
          ))}
          {vm.none && (
            <StateMessage
              title="No supplier found"
              body="Check the spelling or search by city."
              action="Clear search"
              onAction={vm.clear}
            />
          )}
        </div>
        <div className="dd">
          <button type="button" className="btn back" style={{ marginBottom: '14px' }} onClick={vm.back}>
            All suppliers
          </button>
          {vm.d && (
            <div className="card">
              <div className="pad" style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span
                  aria-hidden="true"
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    width: '48px',
                    height: '48px',
                    flex: 'none',
                    borderRadius: vm.d.shape,
                    background: vm.d.ink,
                    color: '#fff',
                    fontSize: '20px',
                    fontWeight: 600,
                  }}
                >
                  {vm.d.mark}
                </span>
                <div>
                  <h2 style={{ fontSize: '19px', fontWeight: 600, letterSpacing: '-.01em' }}>{vm.d.name}</h2>
                  <span className="sub">{vm.d.cat}</span>
                </div>
              </div>
              <dl
                className="kv pad num"
                style={{
                  margin: 0,
                  gridTemplateColumns: 'repeat(auto-fit,minmax(min(130px,100%),1fr))',
                  borderTop: '1px solid #E9ECF3',
                }}
              >
                {vm.d.stats.map((k, idx) => (
                  <div key={k.id ?? idx}>
                    <dt>{k.k}</dt>
                    <dd style={{ fontSize: '19px', fontWeight: 600, letterSpacing: '-.01em' }}>{k.v}</dd>
                  </div>
                ))}
              </dl>
              <dl className="kv pad num" style={{ margin: 0, borderTop: '1px solid #E9ECF3' }}>
                {vm.d.facts.map((k, idx) => (
                  <div key={k.id ?? idx}>
                    <dt>{k.k}</dt>
                    <dd>{k.v}</dd>
                  </div>
                ))}
              </dl>
              <div
                className="tabs"
                style={{
                  padding: '10px 14px',
                  borderTop: '1px solid #E9ECF3',
                  borderBottom: '1px solid #E9ECF3',
                }}
              >
                {vm.d.tabs.map((t, idx) => (
                  <button
                    key={t.id ?? idx}
                    type="button"
                    className={t.cls}
                    aria-pressed={t.on}
                    onClick={t.pick}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {vm.d.isH && (
                <>
                  {vm.d.hasR && (
                    <div className="scx">
                      <table className="t hov num" style={{ minWidth: '520px' }}>
                        <thead>
                          <tr>
                            <th scope="col" style={{ width: '30%' }}>
                              Invoice
                            </th>
                            <th scope="col" style={{ width: '22%' }}>
                              Due
                            </th>
                            <th scope="col" className="r" style={{ width: '20%' }}>
                              Amount
                            </th>
                            <th scope="col" style={{ width: '28%' }}>
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {vm.d.rows.map((v, idx) => (
                            <tr key={v.id ?? idx} onClick={v.open}>
                              <td>
                                <button type="button" className="lk" style={{ padding: 0 }} onClick={v.open}>
                                  {v.id}
                                </button>
                                <div className="sub sm">{v.number}</div>
                              </td>
                              <td>{v.due}</td>
                              <td className="r md5">{v.total}</td>
                              <td>
                                <StatusBadge status={v.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {vm.d.noR && <p className="sub pad">Nothing is outstanding with this supplier.</p>}
                </>
              )}
              {vm.d.isI && (
                <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {vm.d.hasRec && <span className="sub sm">Times found in 2026</span>}
                  {vm.d.rec.map((r, idx) => (
                    <div
                      key={r.id ?? idx}
                      style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '6px 12px' }}
                    >
                      <span>{r.t}</span>
                      <span className="num md5">{r.c}</span>
                      <div
                        style={{
                          gridColumn: '1 / -1',
                          height: '8px',
                          borderRadius: '2px',
                          background: '#EEF0F5',
                        }}
                      >
                        <div
                          style={{
                            width: `${r.w}%`,
                            height: '100%',
                            borderRadius: '2px',
                            background: '#4A4FD8',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  {vm.d.noRec && <p className="sub">No recurring discrepancies this year.</p>}
                  {vm.d.hasOpen && (
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        paddingTop: '14px',
                        borderTop: '1px solid #E9ECF3',
                      }}
                    >
                      <h3 className="b">Open now</h3>
                      {vm.d.openI.map((o, idx) => (
                        <div key={o.id ?? idx}>
                          <button type="button" className="lk" onClick={o.go}>
                            {o.id}
                          </button>{' '}
                          {o.t}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
