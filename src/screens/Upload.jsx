import InvoiceDocument from '../components/InvoiceDocument.jsx';

export default function Upload({ vm }) {
  return (
    <section className="scr" aria-label="Upload invoices">
      <div className="hd">
        <h1>Upload Invoices</h1>
        <span className="ai">Extraction is simulated</span>
      </div>
      <div className="g2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', minWidth: 0 }}>
          <label className={vm.over} onDragOver={vm.dragOver} onDragLeave={vm.leave} onDrop={vm.drop}>
            <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg" onChange={vm.pick} />
            <svg
              aria-hidden="true"
              width="40"
              height="40"
              viewBox="0 0 40 40"
              fill="none"
              stroke="#4A4FD8"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10 4h14l7 7v13M10 4v32h12M24 4v7h7M30 37V28M26 31.5l4-4 4 4" />
            </svg>
            <span style={{ fontSize: '16px', fontWeight: 600, marginTop: '6px' }}>
              Drop invoices here or browse
            </span>
            <span className="sub">PDF, PNG or JPG, up to 20 MB each</span>
          </label>
          {vm.err && (
            <p
              role="alert"
              style={{ padding: '12px 16px', borderRadius: '8px', background: '#FCEDEA', color: '#86211A' }}
            >
              {vm.err}
            </p>
          )}
          <div className="card">
            <div className="pad hd" style={{ paddingBottom: '12px', alignItems: 'center' }}>
              <h2 className="ct2">Upload queue</h2>
              <button type="button" className="btn" onClick={vm.samples}>
                Add sample invoices
              </button>
            </div>
            {vm.none && (
              <p className="sub" style={{ padding: '4px 22px 24px' }}>
                Nothing in the queue. Add your own files, or use the samples to see progress, extraction and a
                failed scan.
              </p>
            )}
            {vm.rows.map((u, idx) => (
              <div key={u.id ?? idx} className={u.cls}>
                <button
                  type="button"
                  aria-label="Preview file"
                  onClick={u.pick}
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    width: '44px',
                    height: '52px',
                    border: '1px solid #CDD4E3',
                    borderRadius: '6px',
                    background: '#fff',
                    padding: 0,
                  }}
                >
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#3A3FB8' }}>{u.ext}</span>
                </button>
                <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'space-between' }}>
                    <span className="md5 ell">{u.name}</span>
                    <span className="sub sm nw num">{u.sz}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label="Progress"
                    aria-valuenow={u.w}
                    style={{ height: '5px', borderRadius: '3px', background: '#E6E9F1', overflow: 'hidden' }}
                  >
                    <div
                      style={{
                        width: `${u.w}%`,
                        height: '100%',
                        borderRadius: '3px',
                        background: u.bar,
                        transition: 'width .16s linear',
                      }}
                    />
                  </div>
                  <span className="sm" style={{ color: u.bar }}>
                    {u.label}
                  </span>
                  {u.err && (
                    <span className="sm" role="alert" style={{ color: '#86211A' }}>
                      {u.err}
                    </span>
                  )}
                </div>
                <div>
                  {u.done && (
                    <button type="button" className="btn" onClick={u.open}>
                      Review
                    </button>
                  )}
                  {u.err && (
                    <button type="button" className="btn" onClick={u.retry}>
                      Try again
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="card" style={{ alignSelf: 'start', overflow: 'hidden' }}>
          {vm.hasSel && (
            <>
              <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <h2 className="ct2 ell">{vm.sel.name}</h2>
                <span className="sub sm">Preview and extraction</span>
              </div>
              <div
                style={{
                  background: '#E4E8F1',
                  padding: '18px',
                  minHeight: '340px',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {vm.sel.hasDoc && (
                  <div className="sheet">
                    <InvoiceDocument doc={vm.sel.doc} fs={6.5} />
                  </div>
                )}
                {vm.sel.hasImg && (
                  <img
                    src={vm.sel.img}
                    alt="Preview of the uploaded file"
                    style={{ maxWidth: '100%', maxHeight: '420px' }}
                  />
                )}
                {vm.sel.wait && <span className="sub">{vm.sel.waitT}</span>}
              </div>
              <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {vm.sel.steps.map((p, idx) => (
                  <div key={p.id ?? idx} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className={p.tick} />
                    <span>{p.t}</span>
                    <span className="sm" style={{ marginLeft: 'auto', color: p.c }}>
                      {p.st}
                    </span>
                  </div>
                ))}
                {vm.sel.inv && (
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      paddingTop: '14px',
                      borderTop: '1px solid #E9ECF3',
                    }}
                  >
                    {vm.sel.found.map((f, idx) => (
                      <div
                        key={f.id ?? idx}
                        style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}
                      >
                        <span className="sub">{f.k}</span>
                        <span className="md5 num" style={{ textAlign: 'right' }}>
                          {f.v}
                        </span>
                      </div>
                    ))}
                    {vm.sel.own && (
                      <p className="sub sm">This demo does not read your file. The values are sample data.</p>
                    )}
                    <button
                      type="button"
                      className="btn pri"
                      style={{ marginTop: '6px' }}
                      onClick={vm.sel.open}
                    >
                      Review extracted data
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
          {vm.none && (
            <>
              <div className="pad">
                <h2 className="ct2">Recently received</h2>
              </div>
              {vm.recent.map((v, idx) => (
                <button
                  key={v.id ?? idx}
                  type="button"
                  className="lrow"
                  style={{ padding: '12px 22px' }}
                  onClick={v.open}
                >
                  <span className="md5 ell">{v.file}</span>
                  <span className="num">{v.total}</span>
                  <span className="sub sm ell">{v.supplier}</span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
