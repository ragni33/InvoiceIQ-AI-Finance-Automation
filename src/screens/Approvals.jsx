import StatusBadge from '../components/StatusBadge.jsx';
import StateMessage from '../components/StateMessage.jsx';

export default function Approvals({ vm }) {
  return (
    <section className="scr" aria-label="Approval center">
      <div className="hd">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <h1>Approval Center</h1>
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
                <span className="md5 ell">{r.title}</span>
                <span className="num md5">{r.amt}</span>
                <span className="sub sm num">{r.meta}</span>
                <span style={{ textAlign: 'right' }}>
                  {r.late && (
                    <span className="sm" style={{ color: '#855000', fontWeight: 500 }}>
                      Due soon
                    </span>
                  )}
                </span>
                <span style={{ gridColumn: '1 / -1', marginTop: '4px' }}>
                  <StatusBadge status={r.status} />
                </span>
              </button>
            ))}
          </div>
          <div className="dd">
            <button type="button" className="btn back" style={{ marginBottom: '14px' }} onClick={vm.back}>
              All approvals
            </button>
            {vm.d && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="card">
                  <div className="pad hd" style={{ alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span className="sub num">
                        {vm.d.id}, {vm.d.number}
                      </span>
                      <h2 style={{ fontSize: '19px', fontWeight: 600, letterSpacing: '-.01em' }}>
                        {vm.d.supplier}
                      </h2>
                    </div>
                    <div className="num amt">
                      <div
                        style={{
                          fontSize: '22px',
                          lineHeight: 1.25,
                          fontWeight: 600,
                          letterSpacing: '-.01em',
                        }}
                      >
                        {vm.d.total}
                      </div>
                      <div className="sub sm">
                        {vm.d.net} net, {vm.d.tax} VAT
                      </div>
                    </div>
                  </div>
                  <div className="pad" style={{ borderTop: '1px solid #E9ECF3' }}>
                    <div className="steps">
                      {vm.d.steps.map((p, idx) => (
                        <div key={p.id ?? idx} className="step">
                          <span className={p.cls} />
                          <div>
                            <div className="md5" style={{ color: p.c }}>
                              {p.t}
                            </div>
                            <div className="sub sm">{p.w}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div
                    className="pad"
                    style={{
                      borderTop: '1px solid #E9ECF3',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit,minmax(min(270px,100%),1fr))',
                      gap: '20px 32px',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <h3 className="b">Checks</h3>
                      {vm.d.checks.map((c, idx) => (
                        <div key={c.id ?? idx} style={{ display: 'flex', gap: '10px' }}>
                          <span className={c.cls} style={{ marginTop: '2px' }} />
                          <span>{c.t}</span>
                        </div>
                      ))}
                    </div>
                    <dl
                      style={{
                        margin: 0,
                        display: 'grid',
                        gridTemplateColumns: 'auto minmax(0,1fr)',
                        gap: '9px 18px',
                        alignContent: 'start',
                      }}
                      className="num"
                    >
                      <dt className="sub">Due</dt>
                      <dd style={{ margin: 0 }} className="md5">
                        {vm.d.due}{' '}
                        <span className="sub" style={{ fontWeight: 400 }}>
                          {vm.d.dueN}
                        </span>
                      </dd>
                      <dt className="sub">PO number</dt>
                      <dd style={{ margin: 0 }} className="md5">
                        {vm.d.po}
                      </dd>
                      <dt className="sub">IBAN</dt>
                      <dd style={{ margin: 0, overflowWrap: 'anywhere' }} className="md5">
                        {vm.d.iban}
                      </dd>
                    </dl>
                  </div>
                  <div
                    style={{
                      padding: '16px 22px',
                      borderTop: '1px solid #E9ECF3',
                      background: '#FAFBFD',
                      borderRadius: '0 0 10px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    {vm.d.mine && (
                      <>
                        <div className="full" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                          <button type="button" className="btn pri" onClick={vm.d.approve}>
                            Approve
                          </button>
                          <button type="button" className="btn" onClick={vm.d.fix}>
                            Request correction
                          </button>
                          <button
                            type="button"
                            className="btn"
                            style={{ color: '#A32A1F' }}
                            onClick={vm.d.reject}
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            className="btn"
                            style={{ marginLeft: 'auto' }}
                            onClick={vm.d.peek}
                          >
                            Preview invoice
                          </button>
                        </div>
                        <p className="sub sm">
                          You decide. InvoiceIQ never approves or pays an invoice by itself.
                        </p>
                      </>
                    )}
                    {vm.d.second && (
                      <div className="hd" style={{ alignItems: 'center' }}>
                        <span>You approved this. Tomasz Reinholt (CFO) has to approve it next.</span>
                        <button type="button" className="btn" onClick={vm.d.remind}>
                          Remind Tomasz
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="g2e">
                  <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <h3 className="ct2">Comments</h3>
                    {vm.d.noCom && <p className="sub">No comments yet.</p>}
                    {vm.d.com.map((c, idx) => (
                      <div key={c.id ?? idx} style={{ display: 'flex', gap: '11px' }}>
                        <span
                          aria-hidden="true"
                          style={{
                            display: 'grid',
                            placeItems: 'center',
                            width: '30px',
                            height: '30px',
                            flex: 'none',
                            borderRadius: '50%',
                            background: '#E9EDF6',
                            color: '#24345F',
                            fontSize: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {c.in}
                        </span>
                        <div>
                          <div>
                            <span className="md5">{c.who}</span> <span className="sub sm">{c.when}</span>
                          </div>
                          <p style={{ textWrap: 'pretty' }}>{c.t}</p>
                        </div>
                      </div>
                    ))}
                    <textarea
                      className="ta"
                      aria-label="Add a comment"
                      placeholder="Add a comment"
                      value={vm.comment}
                      onChange={vm.onComment}
                    />
                    <div>
                      <button type="button" className="btn" disabled={vm.noSend} onClick={vm.send}>
                        Post comment
                      </button>
                    </div>
                  </div>
                  <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div className="hd" style={{ alignItems: 'center' }}>
                      <h3 className="ct2">Audit trail</h3>
                      <button type="button" className="lk" onClick={vm.d.view}>
                        Open invoice
                      </button>
                    </div>
                    {vm.d.log.map((l, idx) => (
                      <div key={l.id ?? idx} style={{ display: 'flex', gap: '12px' }}>
                        <span className={l.dot} />
                        <div>
                          <div style={{ textWrap: 'pretty' }}>{l.what}</div>
                          <div className="sub sm">
                            {l.who}, {l.when}
                          </div>
                        </div>
                      </div>
                    ))}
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
