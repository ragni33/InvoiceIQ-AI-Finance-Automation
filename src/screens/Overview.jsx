import TrendChart from '../components/TrendChart.jsx';

export default function Overview({ vm, small }) {
  return (
    <section className="scr" aria-label="Overview">
      <div className="hd">
        <div>
          <h1>Overview</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="est">Demonstration data</span>
          <div className="segs">
            {vm.ranges.map((r, idx) => (
              <button key={r.id ?? idx} type="button" className={r.cls} aria-pressed={r.on} onClick={r.pick}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="card kpis">
        {vm.kpi.map((k, idx) => (
          <button key={k.id ?? idx} type="button" className="kpi" onClick={k.go}>
            <span className="sub sm">{k.k}</span>
            <span className="v">{k.v}</span>
            <span className="sub sm">{k.n}</span>
          </button>
        ))}
      </div>
      <div className="g2">
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div className="hd" style={{ alignItems: 'center' }}>
            <h2 className="ct2">Invoices processed per month</h2>
            <div className="sub sm" style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#1D2C5E' }} />
                Straight through
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: '#B4B8F2' }} />
                Reviewed by a person
              </span>
            </div>
          </div>
          <TrendChart kind="bars" compact={small} data={vm.bars} height={218} />
        </div>
        <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="hd">
            <h2 className="ct2">Current invoices by status</h2>
            <span className="sub sm num">{vm.count} invoices</span>
          </div>
          <div
            aria-hidden="true"
            style={{ display: 'flex', gap: '2px', height: '14px', borderRadius: '4px', overflow: 'hidden' }}
          >
            {vm.dist.map((d, idx) => (
              <span key={d.id ?? idx} style={{ flex: `${d.grow} 1 0`, background: d.color }} />
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', margin: '0 -8px' }}>
            {vm.dist.map((d, idx) => (
              <button
                key={d.id ?? idx}
                type="button"
                className="tab"
                style={{ width: '100%', gap: '10px', padding: '0 8px' }}
                onClick={d.pick}
              >
                <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: d.color }} />
                <span>{d.label}</span>
                <span className="num" style={{ marginLeft: 'auto', color: '#0F1A38' }}>
                  {d.c}
                </span>
                <span className="num" style={{ width: '34px', textAlign: 'right', fontWeight: 400 }}>
                  {d.pct}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="g2e">
        <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="pad hd" style={{ paddingBottom: '6px', alignItems: 'center' }}>
            <h2 className="ct2">Insights</h2>
            <span className="ai">Simulated AI</span>
          </div>
          {vm.ins.map((i, idx) => (
            <div
              key={i.id ?? idx}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
                padding: '14px 22px',
                borderBottom: '1px solid #EEF0F5',
              }}
            >
              <span className="md5">{i.t}</span>
              <span className="sub">{i.b}</span>
              <span>
                <button type="button" className="lk" onClick={i.go}>
                  {i.a}
                </button>
              </span>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="pad" style={{ paddingBottom: '6px' }}>
            <h2 className="ct2">Recent activity</h2>
          </div>
          {vm.act.map((a, idx) => (
            <div
              key={a.id ?? idx}
              style={{
                display: 'flex',
                gap: '12px',
                padding: '12px 22px',
                borderBottom: '1px solid #EEF0F5',
              }}
            >
              <span className={a.dot} />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div>
                  <button type="button" className="lk" style={{ padding: 0, minHeight: 0 }} onClick={a.open}>
                    {a.id}
                  </button>{' '}
                  {a.what}
                </div>
                <div className="sub sm">
                  {a.who}, {a.when}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
