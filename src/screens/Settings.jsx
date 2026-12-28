export default function Settings({ vm }) {
  return (
    <section className="scr" style={{ maxWidth: '900px', margin: 0 }} aria-label="Settings">
      <div className="hd">
        <div>
          <h1>Settings</h1>
          <span className="sub">Changes apply right away and last until you reload.</span>
        </div>
      </div>
      <div className="card">
        <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h2 className="ct2">Approval policy</h2>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px 24px',
            }}
          >
            <div>
              <label htmlFor="s-sec" className="md5">
                Second approver for large invoices
              </label>
              <div className="sub sm">Tomasz Reinholt (CFO) also approves above the limit</div>
            </div>
            <span className="sw">
              <input type="checkbox" id="s-sec" checked={vm.b.second} onChange={vm.sec} />
              <i />
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px 24px',
            }}
          >
            <label htmlFor="s-th" className="md5">
              Limit in euros
            </label>
            <input
              className="inp num"
              id="s-th"
              value={vm.b.threshold}
              onChange={vm.th}
              style={{ width: '110px', flex: 'none', textAlign: 'right' }}
            />
          </div>
        </div>
      </div>
      <div className="card">
        <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <h2 className="ct2">Validation rules</h2>
            <span className="sub sm">Used when you validate an invoice from now on</span>
          </div>
          {vm.rules.map((r, idx) => (
            <div
              key={r.id ?? idx}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '24px' }}
            >
              <div>
                <label htmlFor={r.id} className="md5">
                  {r.t}
                </label>
                <div className="sub sm">{r.b}</div>
              </div>
              <span className="sw">
                <input type="checkbox" id={r.id} checked={r.on} onChange={r.ch} />
                <i />
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px 24px',
            }}
          >
            <label htmlFor="s-tol" className="md5">
              Rounding tolerance in euros
            </label>
            <input
              className="inp num"
              id="s-tol"
              value={vm.b.tol}
              onChange={vm.tol}
              style={{ width: '110px', flex: 'none', textAlign: 'right' }}
            />
          </div>
        </div>
      </div>
      <div className="card">
        <div className="pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div>
            <h2 className="ct2">Savings estimate</h2>
            <span className="sub sm">Feeds hours saved on Overview and Analytics</span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px 24px',
            }}
          >
            <label htmlFor="s-ba" className="md5">
              Minutes to process one invoice by hand
            </label>
            <input
              className="inp num"
              id="s-ba"
              value={vm.b.base}
              onChange={vm.base}
              style={{ width: '110px', flex: 'none', textAlign: 'right' }}
            />
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px 24px',
            }}
          >
            <label htmlFor="s-ra" className="md5">
              Hourly cost in euros
            </label>
            <input
              className="inp num"
              id="s-ra"
              value={vm.b.rate}
              onChange={vm.rate}
              style={{ width: '110px', flex: 'none', textAlign: 'right' }}
            />
          </div>
        </div>
      </div>
      <div className="card">
        <div className="pad" style={{ paddingBottom: '8px' }}>
          <h2 className="ct2">Integrations</h2>
          <span className="sub sm">Planned connection points. None is connected in this demo.</span>
        </div>
        {vm.ints.map((i, idx) => (
          <div
            key={i.id ?? idx}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px 24px',
              padding: '13px 22px',
              borderTop: '1px solid #EEF0F5',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div className="md5">{i.t}</div>
              <div className="sub sm">{i.b}</div>
            </div>
            <span className="sm sub">{i.c}</span>
          </div>
        ))}
      </div>
      <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <h2 className="ct2">Demonstration states</h2>
          <span className="sub sm">Show how the app behaves when it is new or when loading fails</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button type="button" className="btn" onClick={vm.empty}>
            Show empty workspace
          </button>
          <button type="button" className="btn" onClick={vm.error}>
            Show loading error
          </button>
          <button type="button" className="btn" onClick={vm.reset}>
            Restore demo data
          </button>
        </div>
      </div>
    </section>
  );
}
