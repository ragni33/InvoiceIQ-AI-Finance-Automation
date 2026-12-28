import StatusBadge from '../components/StatusBadge.jsx';
import ConfidenceMeter from '../components/ConfidenceMeter.jsx';
import InvoiceDocument from '../components/InvoiceDocument.jsx';

export default function InvoiceDetail({ vm }) {
  return (
    <section className="scr" aria-label="Invoice detail">
      <div className="hd" style={{ alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span>
            <button type="button" className="lk" onClick={vm.back}>
              ← {vm.backL}
            </button>
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 12px' }}>
            <h1>{vm.supplier}</h1>
            <StatusBadge status={vm.status} />
          </div>
          <span className="sub num">
            {vm.id}, {vm.number}
          </span>
        </div>
        <div className="full" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            type="button"
            className="ic"
            aria-label="Previous invoice"
            disabled={vm.noPrev}
            onClick={vm.prev}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 4L6 9l5 5" />
            </svg>
          </button>
          <button
            type="button"
            className="ic"
            aria-label="Next invoice"
            disabled={vm.noNext}
            onClick={vm.next}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 4l5 5-5 5" />
            </svg>
          </button>
          <button type="button" className="btn pri" disabled={vm.busy} onClick={vm.go}>
            {vm.act}
          </button>
        </div>
      </div>
      {vm.err && (
        <p
          role="alert"
          style={{ padding: '12px 16px', borderRadius: '8px', background: '#FCEDEA', color: '#86211A' }}
        >
          {vm.err}
        </p>
      )}
      <div className="segs doctabs" style={{ alignSelf: 'flex-start' }}>
        {vm.tabs.map((t, idx) => (
          <button key={t.id ?? idx} type="button" className={t.cls} aria-pressed={t.on} onClick={t.pick}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="split">
        <div className={vm.paneD}>
          <div className="card" style={{ overflow: 'hidden' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '10px 14px 10px 22px',
              }}
            >
              <h2 className="ct2 ell" title={vm.file}>
                {vm.file}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button type="button" className="ic" aria-label="Zoom out" onClick={vm.zout}>
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  >
                    <path d="M3 8h10" />
                  </svg>
                </button>
                <span className="sub sm num" style={{ width: '40px', textAlign: 'center' }}>
                  {vm.zl}
                </span>
                <button type="button" className="ic" aria-label="Zoom in" onClick={vm.zin}>
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  >
                    <path d="M3 8h10M8 3v10" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="docbox">
              <div className="sheet">
                <InvoiceDocument doc={vm.doc} fs={vm.fs} focus={vm.focusDoc} />
              </div>
            </div>
          </div>
        </div>
        <div className={vm.paneF}>
          <div className="card">
            <div
              className="pad hd"
              style={{ alignItems: 'center', paddingBottom: '14px', borderBottom: '1px solid #E9ECF3' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h2 className="ct2">Extracted data</h2>
                  <span className="ai">Simulated AI</span>
                </div>
                <span className="sm" style={{ color: vm.needC }}>
                  {vm.need}
                </span>
              </div>
              {vm.canAll && (
                <button type="button" className="btn" onClick={vm.all}>
                  Confirm fields over 90%
                </button>
              )}
              {vm.ro && (
                <span className="sub sm" style={{ maxWidth: '240px' }}>
                  {vm.roT}
                </span>
              )}
            </div>
            {vm.hasIss && (
              <div style={{ padding: '12px 22px', background: '#FCEDEA' }}>
                {vm.iss.map((i, idx) => (
                  <div
                    key={i.id ?? idx}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '4px 12px',
                    }}
                  >
                    <span className="md5" style={{ color: '#86211A' }}>
                      {i.t}
                    </span>
                    <button type="button" className="lk" onClick={i.go}>
                      Review issue
                    </button>
                  </div>
                ))}
              </div>
            )}
            {vm.groups.map((g, idx) => (
              <div
                key={g.id ?? idx}
                className="pad"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                  borderBottom: '1px solid #E9ECF3',
                }}
              >
                <h3 className="b">{g.t}</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit,minmax(min(230px,100%),1fr))',
                    gap: '14px 18px',
                  }}
                >
                  {g.f.map((f, idx) => (
                    <div key={f.id ?? idx} className={f.cls}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          minHeight: '22px',
                        }}
                      >
                        <label htmlFor={f.id} className="sub sm">
                          {f.label}
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <ConfidenceMeter value={f.conf} confirmed={f.ok} />
                          {f.can && (
                            <button
                              type="button"
                              className="lk sm"
                              style={{ padding: 0, minHeight: 0 }}
                              onClick={f.yes}
                              aria-label={`Confirm ${f.label}`}
                            >
                              Confirm
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        className="inp num"
                        id={f.id}
                        type={f.type}
                        value={f.value}
                        disabled={f.ro}
                        onChange={f.change}
                        onFocus={f.focus}
                      />
                      {f.note && (
                        <span className="sm" style={{ color: '#855000' }}>
                          {f.note}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h3 className="b">Line items</h3>
              <div className="scx" style={{ margin: '0 -22px' }}>
                <table className="t num" style={{ minWidth: '480px' }}>
                  <thead>
                    <tr>
                      <th scope="col" style={{ width: '46%' }}>
                        Description
                      </th>
                      <th scope="col" style={{ width: '16%' }}>
                        Quantity
                      </th>
                      <th scope="col" style={{ width: '17%' }}>
                        Unit price
                      </th>
                      <th scope="col" className="r" style={{ width: '21%' }}>
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {vm.lines.map((l, idx) => (
                      <tr key={l.id ?? idx}>
                        <td>
                          <input
                            className="inp"
                            aria-label={`Description, line ${l.n}`}
                            value={l.desc}
                            disabled={l.ro}
                            onChange={l.cd}
                            onFocus={l.foc}
                          />
                        </td>
                        <td>
                          <input
                            className="inp"
                            aria-label={`Quantity, line ${l.n}`}
                            value={l.qty}
                            disabled={l.ro}
                            onChange={l.cq}
                            onFocus={l.foc}
                          />
                        </td>
                        <td>
                          <input
                            className="inp"
                            aria-label={`Unit price, line ${l.n}`}
                            value={l.unit}
                            disabled={l.ro}
                            onChange={l.cu}
                            onFocus={l.foc}
                          />
                        </td>
                        <td className="r md5 nw">{l.amt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '9px',
                  paddingTop: '12px',
                  borderTop: '1px solid #E9ECF3',
                }}
              >
                {vm.checks.map((c, idx) => (
                  <div
                    key={c.id ?? idx}
                    style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '4px 10px' }}
                  >
                    <span className={c.cls} />
                    <span>{c.k}</span>
                    <span className="sub sm num" style={{ marginLeft: 'auto' }}>
                      {c.d}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
